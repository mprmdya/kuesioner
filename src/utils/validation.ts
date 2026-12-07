import {
  ALL_LIKERT_QUESTION_IDS,
  AREA_AKSES_OPTIONS,
  DURASI_OPTIONS,
  PERANGKAT_OPTIONS,
  SECTION_2_QUESTION_IDS,
  SECTION_3_QUESTION_IDS,
} from '../data/questions';
import type {
  AreaAksesOption,
  ConsentState,
  DurasiOption,
  GoogleAuthUser,
  LikertQuestionId,
  LikertScore,
  PerangkatOption,
  SurveyFormState,
  SurveyPayload,
  ValidationErrors,
} from '../types/survey';

export function formatProdiSemester(prodi: string, semester: string): string {
  const cleanProdi = prodi.trim();
  const cleanSem = semester.trim();
  if (!cleanProdi || !cleanSem) return '';
  return `${cleanProdi} - Sem ${cleanSem}`;
}

export function sanitizeOptionalText(value: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : '-';
}

export function isValidLikertScore(score: unknown): score is LikertScore {
  return (
    typeof score === 'number' &&
    Number.isInteger(score) &&
    score >= 1 &&
    score <= 5
  );
}

export function validateConsent(
  consent: ConsentState,
  googleUser?: GoogleAuthUser | null
): ValidationErrors {
  const errors: ValidationErrors = {};
  if (googleUser === null) {
    errors.googleAuth = 'Silakan login dengan Akun Google terlebih dahulu sebelum memulai.';
  }
  if (!consent.isActiveStudent) {
    errors.isActiveStudent = 'Anda harus mengonfirmasi status sebagai mahasiswa aktif.';
  }
  if (!consent.usedWifiLastMonth) {
    errors.usedWifiLastMonth =
      'Kriteria inklusi mewajibkan pengalaman menggunakan WiFi kampus minimal dalam 1 bulan terakhir.';
  }
  if (!consent.agreesToParticipate) {
    errors.agreesToParticipate =
      'Silakan setujui pernyataan kesediaan berpartisipasi untuk melanjutkan.';
  }
  return errors;
}

export function validateSection1(form: SurveyFormState): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!form.Nama_Inisial.trim()) {
    errors.Nama_Inisial = 'Nama panggilan atau nama lengkap wajib diisi.';
  }
  const cleanNim = form.NIM.trim();
  if (!cleanNim) {
    errors.NIM = 'NIM wajib diisi.';
  } else if (cleanNim.length < 3 || !/^[A-Za-z0-9.\-/\s]+$/.test(cleanNim)) {
    errors.NIM = 'Masukkan NIM yang valid (minimal 3 karakter, huruf/angka).';
  }
  if (!form.prodi.trim()) {
    errors.prodi = 'Program Studi wajib diisi (contoh: Informatika).';
  }
  if (!form.semester.trim()) {
    errors.semester = 'Semester saat ini wajib dipilih.';
  }
  if (!AREA_AKSES_OPTIONS.includes(form.Area_Akses as AreaAksesOption)) {
    errors.Area_Akses = 'Pilih area kampus tempat Anda paling sering mengakses WiFi.';
  }
  if (!PERANGKAT_OPTIONS.includes(form.Perangkat as PerangkatOption)) {
    errors.Perangkat = 'Pilih perangkat utama yang digunakan.';
  }
  if (!DURASI_OPTIONS.includes(form.Durasi as DurasiOption)) {
    errors.Durasi = 'Pilih rata-rata durasi penggunaan WiFi kampus per hari.';
  }

  return errors;
}

export function validateLikertSection(
  form: SurveyFormState,
  questionIds: ReadonlyArray<LikertQuestionId>
): ValidationErrors {
  const errors: ValidationErrors = {};
  for (const id of questionIds) {
    if (!isValidLikertScore(form.answers[id])) {
      errors[id] = `Pertanyaan ${id} wajib diisi (skala 1–5).`;
    }
  }
  return errors;
}

export function validateSection2(form: SurveyFormState): ValidationErrors {
  return validateLikertSection(form, SECTION_2_QUESTION_IDS);
}

export function validateSection3(form: SurveyFormState): ValidationErrors {
  return validateLikertSection(form, SECTION_3_QUESTION_IDS);
}

export function validateAllForSubmit(
  form: SurveyFormState,
  googleUser?: GoogleAuthUser | null
): ValidationErrors {
  const authErrors: ValidationErrors =
    googleUser === null
      ? {
          googleAuth:
            'Sesi login Google belum tersedia. Silakan login Akun Google terlebih dahulu.',
        }
      : {};

  return {
    ...authErrors,
    ...validateSection1(form),
    ...validateSection2(form),
    ...validateSection3(form),
  };
}

export function buildSurveyPayload(
  form: SurveyFormState,
  googleUser: GoogleAuthUser
): SurveyPayload {
  const errors = validateAllForSubmit(form, googleUser);
  if (Object.keys(errors).length > 0) {
    throw new Error('Data kuesioner belum lengkap. Periksa kembali seluruh kolom wajib.');
  }

  if (!googleUser.email.trim() || !googleUser.idToken.trim()) {
    throw new Error('Autentikasi Akun Google tidak valid. Silakan login ulang.');
  }

  const likertMap = {} as Record<LikertQuestionId, LikertScore>;
  for (const id of ALL_LIKERT_QUESTION_IDS) {
    const score = form.answers[id];
    if (!isValidLikertScore(score)) {
      throw new Error(`Nilai ${id} tidak valid.`);
    }
    likertMap[id] = score;
  }

  return {
    Nama_Inisial: form.Nama_Inisial.trim(),
    Prodi_Semester: formatProdiSemester(form.prodi, form.semester),
    Area_Akses: form.Area_Akses as AreaAksesOption,
    Perangkat: form.Perangkat as PerangkatOption,
    Durasi: form.Durasi as DurasiOption,
    ...likertMap,
    Kendala_Terbuka: sanitizeOptionalText(form.Kendala_Terbuka),
    Saran_Sistem: sanitizeOptionalText(form.Saran_Sistem),
    Email_Google: googleUser.email.trim(),
    NIM: form.NIM.trim(),
    Google_Id_Token: googleUser.idToken.trim(),
  };
}
