import React from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import type { SubmissionRecord } from '../types/survey';

interface ThankYouStateProps {
  record: SubmissionRecord;
  isReturningVisitor: boolean;
}

export const ThankYouState: React.FC<ThankYouStateProps> = ({
  record,
  isReturningVisitor,
}) => {
  const formattedTime = new Date(record.submittedAt).toLocaleString('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  return (
    <section
      data-aos="fade-up"
      className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-9"
      aria-labelledby="thank-you-title"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
      </div>

      <h1
        id="thank-you-title"
        className="mt-4 text-xl font-bold text-slate-900 sm:text-2xl"
      >
        {isReturningVisitor
          ? 'Anda Sudah Mengisi Kuesioner Ini'
          : 'Terima Kasih! Jawaban Anda Telah Terekam'}
      </h1>

      <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-slate-600">
        {isReturningVisitor
          ? 'Sistem mendeteksi bahwa perangkat/browser ini telah mengirimkan tanggapan sebelumnya. Untuk menjaga integritas data penelitian (anti-duplikasi), setiap responden hanya dapat mengisi satu kali.'
          : 'Jawaban Anda telah terekam ke dalam basis data penelitian kualitas layanan WiFi kampus. Partisipasi Anda sangat berarti bagi analisis akademik dan peningkatan fasilitas jaringan kampus.'}
      </p>

      <div className="mx-auto mt-6 max-w-md divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
        <div className="flex items-baseline justify-between gap-4 pb-2.5">
          <span className="shrink-0 text-left text-slate-500">Status Penyimpanan</span>
          <span className="text-right font-semibold text-emerald-700">
            {record.mode === 'demo' ? 'Simulasi Lokal (Dev)' : 'Terekam'}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <span className="shrink-0 text-left text-slate-500">Waktu Pengiriman</span>
          <span className="text-right font-medium text-slate-900">
            {formattedTime}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-4 pt-2.5">
          <span className="shrink-0 text-left text-slate-500">ID Referensi</span>
          <span className="text-right font-mono font-semibold text-slate-900">
            {record.referenceId}
          </span>
        </div>
      </div>

      <div className="mt-5 inline-flex items-center gap-1.5 text-xs text-slate-500">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Data dijaga kerahasiaannya dan hanya digunakan untuk penelitian akademik.</span>
      </div>
    </section>
  );
};
