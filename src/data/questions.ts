import type {
  AreaAksesOption,
  DimensionGroup,
  DurasiOption,
  LikertQuestionId,
  LikertScore,
  PerangkatOption,
} from '../types/survey';

export const LIKERT_SCALE: ReadonlyArray<{
  value: LikertScore;
  shortLabel: string;
  fullLabel: string;
}> = [
    { value: 1, shortLabel: 'STS', fullLabel: 'Sangat Tidak Setuju' },
    { value: 2, shortLabel: 'TS', fullLabel: 'Tidak Setuju' },
    { value: 3, shortLabel: 'N', fullLabel: 'Netral' },
    { value: 4, shortLabel: 'S', fullLabel: 'Setuju' },
    { value: 5, shortLabel: 'SS', fullLabel: 'Sangat Setuju' },
  ];

export const AREA_AKSES_OPTIONS: ReadonlyArray<AreaAksesOption> = [
  'Ruang Kelas',
  'Perpustakaan',
  'Lab',
  'Area Terbuka',
];

export const PERANGKAT_OPTIONS: ReadonlyArray<PerangkatOption> = [
  'Laptop',
  'Smartphone',
  'Keduanya',
];

export const DURASI_OPTIONS: ReadonlyArray<DurasiOption> = [
  '< 1 jam',
  '1-3 jam',
  '3-5 jam',
  '> 5 jam',
];

export const SEMESTER_OPTIONS: ReadonlyArray<string> = Array.from(
  { length: 14 },
  (_, i) => String(i + 1)
);

export const SECTION_2_DIMENSIONS: ReadonlyArray<DimensionGroup> = [
  {
    title: 'Dimensi 1: Kecepatan & Performa (Throughput & Latency)',
    subtitle: 'Menilai kecukupan bandwidth dan responsivitas jaringan saat mengakses layanan akademik.',
    questions: [
      {
        id: 'Q1',
        dimension: 'Kecepatan & Performa',
        text: 'Kecepatan unduh (download) dan unggah (upload) WiFi kampus memadai untuk mengakses materi perkuliahan dan jurnal ilmiah.',
      },
      {
        id: 'Q2',
        dimension: 'Kecepatan & Performa',
        text: 'Koneksi WiFi kampus mampu memutar video pembelajaran atau perkuliahan daring (video conference) tanpa buffering yang mengganggu.',
      },
      {
        id: 'Q3',
        dimension: 'Kecepatan & Performa',
        text: 'Waktu respon (latency) jaringan WiFi kampus terasa cepat saat membuka halaman web akademik (SIAKAD, e-learning, atau LMS).',
      },
      {
        id: 'Q4',
        dimension: 'Kecepatan & Performa',
        text: 'Performa kecepatan WiFi kampus tetap memadai meskipun digunakan secara bersamaan oleh banyak mahasiswa di area yang sama.',
      },
    ],
  },
  {
    title: 'Dimensi 2: Kestabilan & Cakupan Sinyal (Reliability)',
    subtitle: 'Menilai keandalan koneksi agar tidak sering terputus serta meratanya kekuatan sinyal di area kampus.',
    questions: [
      {
        id: 'Q5',
        dimension: 'Kestabilan & Cakupan Sinyal',
        text: 'Koneksi WiFi kampus stabil dan jarang mengalami putus sambung (disconnect) secara tiba-tiba saat digunakan.',
      },
      {
        id: 'Q6',
        dimension: 'Kestabilan & Cakupan Sinyal',
        text: 'Sinyal WiFi kampus memiliki cakupan yang kuat dan merata di area kampus tempat saya biasa beraktivitas.',
      },
      {
        id: 'Q7',
        dimension: 'Kestabilan & Cakupan Sinyal',
        text: 'Perpindahan titik akses (roaming antar ruangan/lantai) berjalan lancar tanpa perlu menyambungkan ulang perangkat secara manual.',
      },
    ],
  },
];

export const SECTION_3_DIMENSIONS: ReadonlyArray<DimensionGroup> = [
  {
    title: 'Dimensi 3: Sistem Login Password & Beban Jaringan (Accessibility)',
    subtitle: 'Menilai kemudahan koneksi dengan sistem Shared Password (WPA2/WPA3-PSK tanpa Captive Portal) dan ketahanan terhadap kepadatan pengguna.',
    questions: [
      {
        id: 'Q8',
        dimension: 'Sistem Login Password & Beban Jaringan',
        text: 'Penggunaan sistem autentikasi Shared Password (WPA2/WPA3-PSK tanpa halaman Captive Portal) memudahkan saya terhubung ke WiFi kampus dengan cepat.',
      },
      {
        id: 'Q9',
        dimension: 'Sistem Login Password & Beban Jaringan',
        text: 'Perangkat saya dapat tersambung kembali (auto-reconnect) ke WiFi kampus secara otomatis tanpa harus login ulang setiap kali membuka perangkat.',
      },
      {
        id: 'Q10',
        dimension: 'Sistem Login Password & Beban Jaringan',
        text: 'Informasi mengenai nama jaringan (SSID) dan kata sandi (password) WiFi kampus mudah diperoleh oleh mahasiswa aktif yang berhak mengaksesnya.',
      },
      {
        id: 'Q11',
        dimension: 'Sistem Login Password & Beban Jaringan',
        text: 'Sistem akses tanpa pembatasan login individual (Shared Password) tidak menyebabkan jaringan melambat secara berlebihan pada jam sibuk perkuliahan.',
      },
    ],
  },
  {
    title: 'Dimensi 4: Kepuasan & Dukungan IT (User Satisfaction)',
    subtitle: 'Menilai responsivitas dukungan teknis IT serta kepuasan menyeluruh terhadap layanan WiFi kampus.',
    questions: [
      {
        id: 'Q12',
        dimension: 'Kepuasan & Dukungan IT',
        text: 'Penanganan gangguan teknis atau keluhan terkait jaringan WiFi oleh tim IT kampus dilakukan dengan responsif dan efektif.',
      },
      {
        id: 'Q13',
        dimension: 'Kepuasan & Dukungan IT',
        text: 'Secara keseluruhan, kualitas layanan WiFi kampus mendukung kelancaran aktivitas akademik dan penyelesaian tugas kuliah saya.',
      },
      {
        id: 'Q14',
        dimension: 'Kepuasan & Dukungan IT',
        text: 'Saya merasa puas terhadap kualitas layanan WiFi kampus yang tersedia saat ini.',
      },
    ],
  },
];

export const SECTION_2_QUESTION_IDS: ReadonlyArray<LikertQuestionId> = [
  'Q1',
  'Q2',
  'Q3',
  'Q4',
  'Q5',
  'Q6',
  'Q7',
];

export const SECTION_3_QUESTION_IDS: ReadonlyArray<LikertQuestionId> = [
  'Q8',
  'Q9',
  'Q10',
  'Q11',
  'Q12',
  'Q13',
  'Q14',
];

export const ALL_LIKERT_QUESTION_IDS: ReadonlyArray<LikertQuestionId> = [
  ...SECTION_2_QUESTION_IDS,
  ...SECTION_3_QUESTION_IDS,
];
