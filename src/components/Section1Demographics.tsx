import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  AREA_AKSES_OPTIONS,
  DURASI_OPTIONS,
  PERANGKAT_OPTIONS,
  SEMESTER_OPTIONS,
} from '../data/questions';
import type {
  AreaAksesOption,
  DurasiOption,
  GoogleAuthUser,
  PerangkatOption,
  SurveyFormState,
  ValidationErrors,
} from '../types/survey';

interface Section1DemographicsProps {
  form: SurveyFormState;
  errors: ValidationErrors;
  googleUser: GoogleAuthUser | null;
  onUpdateField: <K extends keyof SurveyFormState>(
    field: K,
    value: SurveyFormState[K]
  ) => void;
  onBack: () => void;
  onNext: () => void;
}

export const Section1Demographics: React.FC<Section1DemographicsProps> = ({
  form,
  errors,
  googleUser,
  onUpdateField,
  onBack,
  onNext,
}) => {
  return (
    <div className="space-y-5">
      <div
        data-aos="fade-up"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Bagian 1: Identitas & Pola Penggunaan
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Kolom bertanda <span className="font-semibold text-red-600">*</span> wajib
              diisi. Data identitas hanya digunakan untuk validasi responden riset.
            </p>
          </div>
          {googleUser && (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-800">
              Login: {googleUser.email}
            </span>
          )}
        </div>

        <div className="mt-5 space-y-5">
          {/* Nama (Panggilan / Nama Lengkap) & NIM (Wajib) */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div id="field-Nama_Inisial">
              <label
                htmlFor="nama-inisial"
                className="block text-sm font-medium text-slate-800"
              >
                Nama (Panggilan / Nama Lengkap) <span className="text-red-600">*</span>
              </label>
              <input
                id="nama-inisial"
                type="text"
                required
                maxLength={100}
                value={form.Nama_Inisial}
                onChange={(e) => onUpdateField('Nama_Inisial', e.target.value)}
                placeholder="Masukkan Nama "
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${errors.Nama_Inisial
                  ? 'border-red-500 bg-red-50/30 focus:border-red-600 focus:ring-red-500/20'
                  : 'border-slate-300 bg-white focus:border-blue-600 focus:ring-blue-600/20'
                  }`}
              />
              {errors.Nama_Inisial && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.Nama_Inisial}
                </p>
              )}
            </div>

            <div id="field-NIM">
              <label
                htmlFor="nim-input"
                className="block text-sm font-medium text-slate-800"
              >
                NIM <span className="text-red-600">*</span>
              </label>
              <input
                id="nim-input"
                type="text"
                required
                maxLength={30}
                value={form.NIM}
                onChange={(e) => onUpdateField('NIM', e.target.value)}
                placeholder="Contoh: 026A00112233"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${errors.NIM
                  ? 'border-red-500 bg-red-50/30 focus:border-red-600 focus:ring-red-500/20'
                  : 'border-slate-300 bg-white focus:border-blue-600 focus:ring-blue-600/20'
                  }`}
              />
              {errors.NIM && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.NIM}</p>
              )}
            </div>
          </div>

          {/* Prodi & Semester (Wajib) */}
          <div id="field-prodi" className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="prodi-input"
                className="block text-sm font-medium text-slate-800"
              >
                Program Studi <span className="text-red-600">*</span>
              </label>
              <input
                id="prodi-input"
                type="text"
                required
                maxLength={60}
                value={form.prodi}
                onChange={(e) => onUpdateField('prodi', e.target.value)}
                placeholder="Contoh: S1-Informatika / D3 - DKV"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${errors.prodi
                  ? 'border-red-500 bg-red-50/30 focus:border-red-600 focus:ring-red-500/20'
                  : 'border-slate-300 bg-white focus:border-blue-600 focus:ring-blue-600/20'
                  }`}
              />
              {errors.prodi && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.prodi}</p>
              )}
            </div>

            <div id="field-semester">
              <label
                htmlFor="semester-select"
                className="block text-sm font-medium text-slate-800"
              >
                Semester <span className="text-red-600">*</span>
              </label>
              <select
                id="semester-select"
                required
                value={form.semester}
                onChange={(e) => onUpdateField('semester', e.target.value)}
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${errors.semester
                  ? 'border-red-500 bg-red-50/30 focus:border-red-600 focus:ring-red-500/20'
                  : 'border-slate-300 bg-white focus:border-blue-600 focus:ring-blue-600/20'
                  }`}
              >
                <option value="">Pilih Semester</option>
                {SEMESTER_OPTIONS.map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
              {errors.semester && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.semester}
                </p>
              )}
            </div>
          </div>

          {/* Area Akses (Wajib) */}
          <fieldset id="field-Area_Akses">
            <legend className="text-sm font-medium text-slate-800">
              Area Kampus yang Paling Sering Digunakan untuk Akses WiFi{' '}
              <span className="text-red-600">*</span>
            </legend>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {AREA_AKSES_OPTIONS.map((option: AreaAksesOption) => {
                const selected = form.Area_Akses === option;
                return (
                  <label
                    key={option}
                    className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-all ${selected
                      ? 'border-blue-700 bg-blue-50/70 font-semibold text-blue-900 ring-1 ring-blue-700'
                      : errors.Area_Akses
                        ? 'border-red-300 bg-white text-slate-700 hover:border-red-400'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                  >
                    <input
                      type="radio"
                      name="Area_Akses"
                      value={option}
                      checked={selected}
                      onChange={() => onUpdateField('Area_Akses', option)}
                      className="h-4 w-4 shrink-0 border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
            {errors.Area_Akses && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.Area_Akses}
              </p>
            )}
          </fieldset>

          {/* Perangkat (Wajib) */}
          <fieldset id="field-Perangkat">
            <legend className="text-sm font-medium text-slate-800">
              Perangkat Utama yang Digunakan <span className="text-red-600">*</span>
            </legend>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {PERANGKAT_OPTIONS.map((option: PerangkatOption) => {
                const selected = form.Perangkat === option;
                return (
                  <label
                    key={option}
                    className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-all ${selected
                      ? 'border-blue-700 bg-blue-50/70 font-semibold text-blue-900 ring-1 ring-blue-700'
                      : errors.Perangkat
                        ? 'border-red-300 bg-white text-slate-700 hover:border-red-400'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                  >
                    <input
                      type="radio"
                      name="Perangkat"
                      value={option}
                      checked={selected}
                      onChange={() => onUpdateField('Perangkat', option)}
                      className="h-4 w-4 shrink-0 border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
            {errors.Perangkat && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.Perangkat}
              </p>
            )}
          </fieldset>

          {/* Durasi (Wajib) */}
          <fieldset id="field-Durasi">
            <legend className="text-sm font-medium text-slate-800">
              Rata-rata Durasi Penggunaan WiFi Kampus per Hari{' '}
              <span className="text-red-600">*</span>
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {DURASI_OPTIONS.map((option: DurasiOption) => {
                const selected = form.Durasi === option;
                return (
                  <label
                    key={option}
                    className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm transition-all ${selected
                      ? 'border-blue-700 bg-blue-50/70 font-semibold text-blue-900 ring-1 ring-blue-700'
                      : errors.Durasi
                        ? 'border-red-300 bg-white text-slate-700 hover:border-red-400'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                  >
                    <input
                      type="radio"
                      name="Durasi"
                      value={option}
                      checked={selected}
                      onChange={() => onUpdateField('Durasi', option)}
                      className="h-4 w-4 shrink-0 border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
            {errors.Durasi && (
              <p className="mt-1.5 text-xs font-medium text-red-600">{errors.Durasi}</p>
            )}
          </fieldset>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-between">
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
            <span>Lanjut ke Bagian 2</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
