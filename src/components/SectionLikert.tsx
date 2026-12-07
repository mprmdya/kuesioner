import React from 'react';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { LIKERT_SCALE } from '../data/questions';
import type {
  DimensionGroup,
  LikertQuestionId,
  LikertScore,
  ValidationErrors,
} from '../types/survey';
import { LikertQuestionCard } from './LikertQuestionCard';

interface SectionLikertProps {
  title: string;
  description: string;
  dimensions: ReadonlyArray<DimensionGroup>;
  questionIds: ReadonlyArray<LikertQuestionId>;
  answers: Partial<Record<LikertQuestionId, LikertScore>>;
  errors: ValidationErrors;
  nextLabel: string;
  onSelectAnswer: (id: LikertQuestionId, score: LikertScore) => void;
  onBack: () => void;
  onNext: () => void;
}

export const SectionLikert: React.FC<SectionLikertProps> = ({
  title,
  description,
  dimensions,
  questionIds,
  answers,
  errors,
  nextLabel,
  onSelectAnswer,
  onBack,
  onNext,
}) => {
  const answeredCount = questionIds.filter((id) => answers[id] !== undefined).length;
  const totalCount = questionIds.length;

  return (
    <div className="space-y-5">
      {/* Panduan Skala Eksplisit 1-5 */}
      <div
        data-aos="fade-up"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>
          </div>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
              answeredCount === totalCount
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            Terjawab: {answeredCount} / {totalCount}
          </span>
        </div>

        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Keterangan Skala Penilaian (1–5):</span>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-blue-950 sm:grid-cols-5">
            {LIKERT_SCALE.map((scale) => (
              <div
                key={scale.value}
                className="rounded-lg bg-white/80 px-2.5 py-1.5 font-medium shadow-2xs"
              >
                <span className="font-bold text-blue-800">{scale.value}</span> ={' '}
                {scale.fullLabel} ({scale.shortLabel})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Kelompok Dimensi */}
      {dimensions.map((dimension, idx) => (
        <div
          key={dimension.title}
          data-aos="fade-up"
          data-aos-delay={idx === 0 ? 100 : undefined}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="mb-4 border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 sm:text-base">
              {dimension.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">{dimension.subtitle}</p>
          </div>

          <div className="space-y-4">
            {dimension.questions.map((question) => (
              <LikertQuestionCard
                key={question.id}
                question={question}
                value={answers[question.id]}
                error={errors[question.id]}
                onChange={(score) => onSelectAnswer(question.id, score)}
              />
            ))}
          </div>
        </div>
      ))}

      {/* Navigasi */}
      <div className="flex flex-col-reverse gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:justify-between sm:p-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali</span>
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
        >
          <span>{nextLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
