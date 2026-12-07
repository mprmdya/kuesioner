import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  LogOut,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import type { ConsentState, GoogleAuthUser, ValidationErrors } from '../types/survey';
import {
  loadGoogleIdentityScript,
  parseGoogleIdToken,
} from '../utils/googleAuth';

interface ConsentStepProps {
  consent: ConsentState;
  errors: ValidationErrors;
  googleUser: GoogleAuthUser | null;
  googleClientId: string;
  onGoogleLogin: (user: GoogleAuthUser) => void;
  onGoogleLogout: () => void;
  onChange: (field: keyof ConsentState, value: boolean) => void;
  onStart: () => void;
}

export const ConsentStep: React.FC<ConsentStepProps> = ({
  consent,
  errors,
  googleUser,
  googleClientId,
  onGoogleLogin,
  onGoogleLogout,
  onChange,
  onStart,
}) => {
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const [authLoadError, setAuthLoadError] = useState<string | null>(null);
  const hasGoogleClientId = googleClientId.length > 0;

  useEffect(() => {
    if (!hasGoogleClientId || googleUser) return;

    let cancelled = false;
    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled || !googleBtnRef.current || !window.google?.accounts?.id) return;
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (response) => {
            try {
              const user = parseGoogleIdToken(response.credential);
              setAuthLoadError(null);
              onGoogleLogin(user);
            } catch (err) {
              setAuthLoadError(
                err instanceof Error ? err.message : 'Gagal membaca profil Akun Google.'
              );
            }
          },
          auto_select: false,
        });
        googleBtnRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'rectangular',
          width: 280,
          locale: 'id',
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setAuthLoadError(
            err instanceof Error ? err.message : 'Gagal memuat tombol Login Google.'
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [googleClientId, googleUser, hasGoogleClientId, onGoogleLogin]);

  const allChecked =
    Boolean(googleUser) &&
    consent.isActiveStudent &&
    consent.usedWifiLastMonth &&
    consent.agreesToParticipate;

  return (
    <section className="space-y-5" aria-labelledby="consent-heading">
      <div
        data-aos="fade-up"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
          <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Penelitian Akademik • Kualitas Layanan WiFi Kampus</span>
        </div>

        <h1
          id="consent-heading"
          className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
        >
          Kuesioner Evaluasi Kualitas Jaringan WiFi Kampus
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Yth. Rekan Mahasiswa, Anda diundang untuk berpartisipasi dalam survei penelitian
          ilmiah mengenai kualitas layanan jaringan WiFi kampus (sistem akses{' '}
          <span className="font-medium text-slate-800">
            Shared Password / WPA2-WPA3 PSK
          </span>{' '}
          tanpa Captive Portal).
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-800">
              <ShieldCheck className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>Tujuan & Manfaat Riset</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Mengukur persepsi kecepatan, kestabilan sinyal, kemudahan akses password,
              dan kepuasan mahasiswa sebagai bahan publikasi jurnal ilmiah serta
              rekomendasi perbaikan layanan IT kampus.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-800">
              <Lock className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Kerahasiaan & Privasi Data</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Responden wajib login menggunakan <strong>Akun Google</strong> serta
              mengisi Nama dan NIM untuk validasi keaslian responden. Seluruh jawaban
              dijaga kerahasiaannya dan hanya digunakan untuk analisis statistik
              akademik.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs text-blue-900">
          <span className="font-semibold">Informasi Pengisian:</span> Kuesioner terdiri
          atas 4 bagian singkat (Demografi, 14 pernyataan skala 1–5, dan Saran terbuka)
          dengan estimasi waktu pengisian <strong>3–5 menit</strong>.
        </div>
      </div>

      <div
        data-aos="fade-up"
        data-aos-delay="80"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <h2 className="text-base font-semibold text-slate-900">
          1. Verifikasi Akun Google Responden <span className="text-red-600">*</span>
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Silakan login menggunakan Akun Google Anda agar email terverifikasi tercatat
          bersama hasil kuesioner.
        </p>

        <div className="mt-4">
          {googleUser ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                {googleUser.picture ? (
                  <img
                    src={googleUser.picture}
                    alt={googleUser.name || googleUser.email}
                    className="h-9 w-9 shrink-0 rounded-full border border-emerald-200 object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                    {(googleUser.name || googleUser.email).slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {googleUser.name || 'Akun Google Terhubung'}
                  </p>
                  <p className="truncate text-xs text-emerald-800">
                    {googleUser.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onGoogleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ganti Akun</span>
              </button>
            </div>
          ) : hasGoogleClientId ? (
            <div className="space-y-2.5">
              <div ref={googleBtnRef} className="min-h-[44px]" />
              {authLoadError && (
                <p className="text-xs font-medium text-red-600">{authLoadError}</p>
              )}
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-semibold">
                    Google OAuth Client ID belum dikonfigurasi
                  </p>
                  <p className="mt-0.5 leading-relaxed">
                    Tambahkan{' '}
                    <code className="rounded bg-amber-100 px-1">
                      VITE_GOOGLE_CLIENT_ID
                    </code>{' '}
                    di file <code className="rounded bg-amber-100 px-1">.env</code> agar
                    tombol Login Akun Google aktif.
                  </p>
                </div>
              </div>
              {import.meta.env.DEV && (
                <button
                  type="button"
                  onClick={() =>
                    onGoogleLogin({
                      email: 'mahasiswa.demo@gmail.com',
                      name: 'Mahasiswa Demo',
                      idToken: 'dev-demo-token',
                    })
                  }
                  className="inline-flex items-center justify-center rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                >
                  Simulasi Login Google (Mode Dev)
                </button>
              )}
            </div>
          )}

          {errors.googleAuth && (
            <p className="mt-2 text-xs font-medium text-red-600">{errors.googleAuth}</p>
          )}
        </div>
      </div>

      <div
        data-aos="fade-up"
        data-aos-delay="140"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <h2 className="text-base font-semibold text-slate-900">
          2. Persetujuan & Kriteria Inklusi Responden
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Centang seluruh pernyataan berikut sebelum memulai pengisian kuesioner:
        </p>

        <div className="mt-4 space-y-3">
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
              consent.isActiveStudent
                ? 'border-blue-600 bg-blue-50/40'
                : errors.isActiveStudent
                  ? 'border-red-400 bg-red-50/40'
                  : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <input
              type="checkbox"
              checked={consent.isActiveStudent}
              onChange={(e) => onChange('isActiveStudent', e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span className="text-sm leading-snug text-slate-700">
              Saya adalah <strong>mahasiswa aktif</strong> di lingkungan kampus tempat
              penelitian ini berlangsung.
            </span>
          </label>
          {errors.isActiveStudent && (
            <p className="text-xs font-medium text-red-600">{errors.isActiveStudent}</p>
          )}

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
              consent.usedWifiLastMonth
                ? 'border-blue-600 bg-blue-50/40'
                : errors.usedWifiLastMonth
                  ? 'border-red-400 bg-red-50/40'
                  : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <input
              type="checkbox"
              checked={consent.usedWifiLastMonth}
              onChange={(e) => onChange('usedWifiLastMonth', e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span className="text-sm leading-snug text-slate-700">
              Saya <strong>pernah atau rutin menggunakan jaringan WiFi kampus</strong>{' '}
              minimal dalam <strong>1 bulan terakhir</strong>.
            </span>
          </label>
          {errors.usedWifiLastMonth && (
            <p className="text-xs font-medium text-red-600">
              {errors.usedWifiLastMonth}
            </p>
          )}

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
              consent.agreesToParticipate
                ? 'border-blue-600 bg-blue-50/40'
                : errors.agreesToParticipate
                  ? 'border-red-400 bg-red-50/40'
                  : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <input
              type="checkbox"
              checked={consent.agreesToParticipate}
              onChange={(e) => onChange('agreesToParticipate', e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span className="text-sm leading-snug text-slate-700">
              Saya memahami tujuan penelitian ini dan bersedia berpartisipasi secara{' '}
              <strong>sukarela & objektif</strong> (<em>Informed Consent</em>).
            </span>
          </label>
          {errors.agreesToParticipate && (
            <p className="text-xs font-medium text-red-600">
              {errors.agreesToParticipate}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onStart}
          className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
            allChecked
              ? 'bg-blue-700 text-white shadow-sm hover:bg-blue-800 active:scale-[0.99]'
              : 'bg-slate-800 text-white hover:bg-slate-900'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>Mulai Mengisi Kuesioner</span>
        </button>
      </div>
    </section>
  );
};
