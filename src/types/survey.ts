export type LikertScore = 1 | 2 | 3 | 4 | 5;

export type LikertQuestionId =
  | 'Q1'
  | 'Q2'
  | 'Q3'
  | 'Q4'
  | 'Q5'
  | 'Q6'
  | 'Q7'
  | 'Q8'
  | 'Q9'
  | 'Q10'
  | 'Q11'
  | 'Q12'
  | 'Q13'
  | 'Q14';

export type AreaAksesOption =
  | 'Ruang Kelas'
  | 'Perpustakaan'
  | 'Lab'
  | 'Area Terbuka';

export type PerangkatOption = 'Laptop' | 'Smartphone' | 'Keduanya';

export type DurasiOption = '< 1 jam' | '1-3 jam' | '3-5 jam' | '> 5 jam';

export interface ConsentState {
  isActiveStudent: boolean;
  usedWifiLastMonth: boolean;
  agreesToParticipate: boolean;
}

export interface GoogleAuthUser {
  email: string;
  name: string;
  picture?: string;
  idToken: string;
}

export interface SurveyFormState {
  Nama_Inisial: string;
  NIM: string;
  prodi: string;
  semester: string;
  Area_Akses: AreaAksesOption | '';
  Perangkat: PerangkatOption | '';
  Durasi: DurasiOption | '';
  answers: Partial<Record<LikertQuestionId, LikertScore>>;
  Kendala_Terbuka: string;
  Saran_Sistem: string;
}

/**
 * Struktur JSON payload yang dikirim via HTTP POST ke Google Apps Script.
 * Nama properti wajib selaras dengan header kolom A-X di Google Sheets.
 */
export interface SurveyPayload {
  Nama_Inisial: string;
  Prodi_Semester: string;
  Area_Akses: AreaAksesOption;
  Perangkat: PerangkatOption;
  Durasi: DurasiOption;
  Q1: LikertScore;
  Q2: LikertScore;
  Q3: LikertScore;
  Q4: LikertScore;
  Q5: LikertScore;
  Q6: LikertScore;
  Q7: LikertScore;
  Q8: LikertScore;
  Q9: LikertScore;
  Q10: LikertScore;
  Q11: LikertScore;
  Q12: LikertScore;
  Q13: LikertScore;
  Q14: LikertScore;
  Kendala_Terbuka: string;
  Saran_Sistem: string;
  Email_Google: string;
  NIM: string;
  Google_Id_Token: string;
}

export interface LikertQuestion {
  id: LikertQuestionId;
  text: string;
  dimension: string;
}

export interface DimensionGroup {
  title: string;
  subtitle: string;
  questions: LikertQuestion[];
}

export type ValidationErrors = Record<string, string>;

export interface SubmissionRecord {
  submittedAt: string;
  referenceId: string;
  mode: 'live' | 'demo';
}
