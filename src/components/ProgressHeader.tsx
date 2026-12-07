import React from 'react';

interface ProgressHeaderProps {
  currentStep: 1 | 2 | 3 | 4;
}

const STEP_META: Record<1 | 2 | 3 | 4, { title: string; subtitle: string }> = {
  1: {
    title: 'Bagian 1 dari 4: Data Demografi & Pola Penggunaan',
    subtitle: 'Informasi umum profil penggunaan WiFi kampus',
  },
  2: {
    title: 'Bagian 2 dari 4: Penilaian Teknis Jaringan ',
    subtitle: 'Dimensi Kecepatan, Performa, Kestabilan & Cakupan Sinyal',
  },
  3: {
    title: 'Bagian 3 dari 4: Sistem Password & Kepuasan ',
    subtitle: 'Dimensi Aksesibilitas Shared Password & Kepuasan Layanan',
  },
  4: {
    title: 'Bagian 4 dari 4: Pertanyaan Terbuka & Kirim Jawaban',
    subtitle: 'Kendala lapangan, saran perbaikan, dan pengiriman akhir',
  },
};

export const ProgressHeader: React.FC<ProgressHeaderProps> = ({ currentStep }) => {
  const percentage = (currentStep / 4) * 100;
  const meta = STEP_META[currentStep];

  return (
    <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            {meta.title}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500">{meta.subtitle}</p>
        </div>
        <span className="shrink-0 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800">
          {percentage}%
        </span>
      </div>

      <div
        className="mt-3 grid grid-cols-4 gap-1.5"
        role="progressbar"
        aria-valuenow={currentStep}
        aria-valuemin={1}
        aria-valuemax={4}
        aria-label={`Progres kuesioner bagian ${currentStep} dari 4`}
      >
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-2 rounded-full transition-colors duration-300 ${step <= currentStep ? 'bg-blue-700' : 'bg-slate-200'
              }`}
          />
        ))}
      </div>
    </div>
  );
};
