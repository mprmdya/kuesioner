import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Send,
} from 'lucide-react';
import { SECTION_2_QUESTION_IDS, SECTION_3_QUESTION_IDS } from '../data/questions';
import type { GoogleAuthUser, SurveyFormState } from '../types/survey';
import { formatProdiSemester, validateAllForSubmit } from '../utils/validation';

interface Section4OpenEndedProps {
  form: SurveyFormState;
  googleUser: GoogleAuthUser | null;
  isSubmitting: boolean;
  submitError: string | null;
  hasEndpointConfigured: boolean;
  hasGoogleClientId: boolean;
  onUpdateField: <K extends keyof SurveyFormState>(
    field: K,
    value: SurveyFormState[K]
  ) => void;
  onBack: () => void;
  onSubmit: (useDemoMode?: boolean) => void;
}

export const Section4OpenEnded: React.FC<Section4OpenEndedProps> = ({
  form,
  googleUser,
  isSubmitting,
  submitError,
  hasEndpointConfigured,
  hasGoogleClientId,
  onUpdateField,
  onBack,
  onSubmit,
}) => {
  const missingErrors = validateAllForSubmit(form, googleUser);
  const missingCount = Object.keys(missingErrors).length;
  const q1To7Done = SECTION_2_QUESTION_IDS.filter(
    (id) => form.answers[id] !== undefined
  ).length;
  const q8To14Done = SECTION_3_QUESTION_IDS.filter(
    (id) => form.answers[id] !== undefined
  ).length;

  return (
    <div className="space-y-5">
      <div
        data-aos="fade-up"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <h2 className="text-lg font-bold text-slate-900">
          Bagian 4: Pertanyaan Terbuka (Kendala & Saran)
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Bagian ini bersifat <strong>opsional</strong>. Masukan kualitatif Anda sangat
          membantu proses triangulasi dan analisis rekomendasi perbaikan jaringan.
        </p>

        <div className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="kendala-terbuka"
              className="block text-sm font-medium text-slate-800"
            >
              Kendala yang Paling Sering Dialami{' '}
              <span className="text-xs font-normal text-slate-500">(Opsional)</span>
            </label>
            <textarea
              id="kendala-terbuka"
              rows={3}
              maxLength={600}
              disabled={isSubmitting}
              value={form.Kendala_Terbuka}
              onChange={(e) => onUpdateField('Kendala_Terbuka', e.target.value)}
              placeholder='Misal: Sinyal sering putus di ruang kelas lantai 3 pada jam 10.00–13.00, atau kosongkan (otomatis "-")'
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="saran-sistem"
              className="block text-sm font-medium text-slate-800"
            >
              Saran Perbaikan Kualitas Jaringan / Sistem Akses{' '}
              <span className="text-xs font-normal text-slate-500">(Opsional)</span>
            </label>
            <textarea
              id="saran-sistem"
              rows={3}
              maxLength={600}
              disabled={isSubmitting}
              value={form.Saran_Sistem}
              onChange={(e) => onUpdateField('Saran_Sistem', e.target.value)}
              placeholder='Misal: Penambahan access point di area perpustakaan atau pembatasan bandwidth per perangkat, atau kosongkan (otomatis "-")'
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* Ringkasan Kelengkapan Data */}
      <div
        data-aos="fade-up"
        data-aos-delay="100"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h3 className="text-sm font-bold text-slate-900">
          Verifikasi Kelengkapan Data Sebelum Kirim
        </h3>
        <div className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
            <CheckCircle2
              className={`h-4 w-4 shrink-0 ${googleUser ? 'text-emerald-600' : 'text-amber-500'
                }`}
            />
            <span className="truncate font-medium text-slate-700">
              Google: {googleUser ? googleUser.email : 'Belum login'}
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
            <CheckCircle2
              className={`h-4 w-4 shrink-0 ${form.Nama_Inisial.trim() &&
                form.NIM.trim() &&
                form.prodi &&
                form.semester &&
                form.Area_Akses &&
                form.Perangkat &&
                form.Durasi
                ? 'text-emerald-600'
                : 'text-amber-500'
                }`}
            />
            <span className="truncate font-medium text-slate-700">
              Identitas: {form.Nama_Inisial.trim() || '-'} ({form.NIM.trim() || '-'}) •{' '}
              {formatProdiSemester(form.prodi, form.semester) || 'Belum lengkap'}
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
            <CheckCircle2
              className={`h-4 w-4 shrink-0 ${q1To7Done === 7 ? 'text-emerald-600' : 'text-amber-500'
                }`}
            />
            <span className="font-medium text-slate-700">
              Teknis : {q1To7Done}/7 terisi
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
            <CheckCircle2
              className={`h-4 w-4 shrink-0 ${q8To14Done === 7 ? 'text-emerald-600' : 'text-amber-500'
                }`}
            />
            <span className="font-medium text-slate-700">
              Akses & Kepuasan : {q8To14Done}/7 terisi
            </span>
          </div>
        </div>

        {!hasGoogleClientId && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">
                Google OAuth Client ID belum dikonfigurasi
              </p>
              <p className="mt-0.5 leading-relaxed">
                Atur{' '}
                <code className="rounded bg-amber-100 px-1">
                  VITE_GOOGLE_CLIENT_ID
                </code>{' '}
                di file <code className="rounded bg-amber-100 px-1">.env</code> agar
                login Akun Google aktif di mode produksi.
              </p>
            </div>
          </div>
        )}

        {!hasEndpointConfigured && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">
                Endpoint Google Apps Script belum dikonfigurasi
              </p>
              <p className="mt-0.5 leading-relaxed">
                Atur <code className="rounded bg-amber-100 px-1">VITE_GAS_WEBAPP_URL</code>{' '}
                di file <code className="rounded bg-amber-100 px-1">.env</code> dengan
                URL deployment <code className="rounded bg-amber-100 px-1">/exec</code>{' '}
                Google Apps Script agar data tersimpan ke Google Sheets.
              </p>
            </div>
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-3.5 text-xs text-red-800"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">Pengiriman Gagal</p>
              <p className="mt-0.5 leading-relaxed">{submitError}</p>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onBack}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali</span>
          </button>

          <div className="flex flex-col gap-2 sm:flex-row">
            {import.meta.env.DEV && (!hasEndpointConfigured || !hasGoogleClientId) && (
              <button
                type="button"
                disabled={isSubmitting || missingCount > 0}
                onClick={() => onSubmit(true)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-300 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>Simulasi Submit (Mode Dev)</span>
              </button>
            )}

            <button
              type="button"
              disabled={isSubmitting || missingCount > 0}
              onClick={() => onSubmit(false)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Mengirim data...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Submit Jawaban</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
