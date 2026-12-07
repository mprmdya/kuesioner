import React from 'react';
import { LIKERT_SCALE } from '../data/questions';
import type { LikertQuestion, LikertScore } from '../types/survey';

interface LikertQuestionCardProps {
  question: LikertQuestion;
  value: LikertScore | undefined;
  error?: string;
  onChange: (score: LikertScore) => void;
}

export const LikertQuestionCard: React.FC<LikertQuestionCardProps> = ({
  question,
  value,
  error,
  onChange,
}) => {
  return (
    <div
      id={`question-${question.id}`}
      className={`rounded-xl border p-4 transition-colors sm:p-5 ${
        error
          ? 'border-red-400 bg-red-50/40'
          : value !== undefined
            ? 'border-blue-200 bg-white'
            : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 inline-flex shrink-0 items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
          {question.id}
        </span>
        <p className="text-sm font-medium leading-relaxed text-slate-900">
          {question.text} <span className="text-red-600">*</span>
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label={`Skala penilaian untuk ${question.id}`}
        className="mt-3.5"
      >
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
          {LIKERT_SCALE.map((item) => {
            const isSelected = value === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${item.value} - ${item.fullLabel}`}
                onClick={() => onChange(item.value)}
                className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-1 py-2 transition-all focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 ${
                  isSelected
                    ? 'border-blue-700 bg-blue-700 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-blue-400 hover:bg-blue-50/60'
                }`}
              >
                <span className="text-base font-bold leading-none">{item.value}</span>
                <span
                  className={`mt-1 text-[10px] font-semibold tracking-tight sm:text-xs ${
                    isSelected ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Label eksplisit ujung kiri dan kanan sesuai ketentuan UI/UX */}
        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500 sm:text-xs">
          <span>1 = Sangat Tidak Setuju (STS)</span>
          <span className="text-right">5 = Sangat Setuju (SS)</span>
        </div>
      </div>

      {error && <p className="mt-2 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
};
