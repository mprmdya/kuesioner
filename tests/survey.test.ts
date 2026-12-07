import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

import {
  ALL_LIKERT_QUESTION_IDS,
  SECTION_2_QUESTION_IDS,
  SECTION_3_QUESTION_IDS,
} from '../src/data/questions';
import {
  buildSurveyPayload,
  formatProdiSemester,
  validateAllForSubmit,
  validateConsent,
  validateSection1,
  validateSection2,
  validateSection3,
} from '../src/utils/validation';
import type {
  GoogleAuthUser,
  LikertQuestionId,
  LikertScore,
  SurveyFormState,
} from '../src/types/survey';

const MOCK_GOOGLE_USER: GoogleAuthUser = {
  email: 'budi.santoso@gmail.com',
  name: 'Budi Santoso',
  idToken: 'mock-valid-google-id-token',
};

function createCompleteForm(overrides: Partial<SurveyFormState> = {}): SurveyFormState {
  const answers: Partial<Record<LikertQuestionId, LikertScore>> = {};
  ALL_LIKERT_QUESTION_IDS.forEach((id, idx) => {
    answers[id] = ((idx % 5) + 1) as LikertScore;
  });

  return {
    Nama_Inisial: 'Budi Santoso',
    NIM: '2201020045',
    prodi: 'Informatika',
    semester: '5',
    Area_Akses: 'Ruang Kelas',
    Perangkat: 'Laptop',
    Durasi: '1-3 jam',
    answers,
    Kendala_Terbuka: '',
    Saran_Sistem: '',
    ...overrides,
  };
}

test('validateConsent mewajibkan login Google dan ketiga persetujuan kriteria inklusi', () => {
  const errNoGoogle = validateConsent(
    {
      isActiveStudent: true,
      usedWifiLastMonth: true,
      agreesToParticipate: true,
    },
    null
  );
  assert.ok(errNoGoogle.googleAuth);

  const errPartial = validateConsent(
    {
      isActiveStudent: true,
      usedWifiLastMonth: false,
      agreesToParticipate: true,
    },
    MOCK_GOOGLE_USER
  );
  assert.ok(errPartial.usedWifiLastMonth);
  assert.equal(Object.keys(errPartial).length, 1);

  const errValid = validateConsent(
    {
      isActiveStudent: true,
      usedWifiLastMonth: true,
      agreesToParticipate: true,
    },
    MOCK_GOOGLE_USER
  );
  assert.equal(Object.keys(errValid).length, 0);
});

test('validateSection1 mewajibkan Nama_Inisial, NIM, dan demografi lainnya', () => {
  const incomplete = createCompleteForm({
    Nama_Inisial: '   ',
    NIM: '',
    prodi: '  ',
    Area_Akses: '',
  });
  const errors = validateSection1(incomplete);
  assert.ok(errors.Nama_Inisial);
  assert.ok(errors.NIM);
  assert.ok(errors.prodi);
  assert.ok(errors.Area_Akses);

  const valid = createCompleteForm({ Nama_Inisial: 'Budi', NIM: 'A11.2022.14001' });
  assert.equal(Object.keys(validateSection1(valid)).length, 0);
});

test('formatProdiSemester menghasilkan format "Prodi - Sem X"', () => {
  assert.equal(formatProdiSemester('  Informatika ', '5'), 'Informatika - Sem 5');
});

test('validateSection2 & validateSection3 mewajibkan seluruh butir Q1-Q14', () => {
  const form = createCompleteForm();
  delete form.answers.Q4;
  delete form.answers.Q12;

  const sec2Errors = validateSection2(form);
  assert.equal(Object.keys(sec2Errors).length, 1);
  assert.ok(sec2Errors.Q4);

  const sec3Errors = validateSection3(form);
  assert.equal(Object.keys(sec3Errors).length, 1);
  assert.ok(sec3Errors.Q12);

  assert.equal(SECTION_2_QUESTION_IDS.length, 7);
  assert.equal(SECTION_3_QUESTION_IDS.length, 7);
});

test('buildSurveyPayload menetapkan default "-" untuk kolom terbuka opsional dan integer untuk Q1-Q14', () => {
  const form = createCompleteForm({
    Nama_Inisial: '  Budi Santoso  ',
    NIM: ' 2201020045 ',
    Kendala_Terbuka: '',
    Saran_Sistem: '  Tambah AP di lantai 3  ',
  });

  const payload = buildSurveyPayload(form, MOCK_GOOGLE_USER);
  assert.equal(payload.Nama_Inisial, 'Budi Santoso');
  assert.equal(payload.NIM, '2201020045');
  assert.equal(payload.Email_Google, 'budi.santoso@gmail.com');
  assert.equal(payload.Google_Id_Token, 'mock-valid-google-id-token');
  assert.equal(payload.Prodi_Semester, 'Informatika - Sem 5');
  assert.equal(payload.Kendala_Terbuka, '-');
  assert.equal(payload.Saran_Sistem, 'Tambah AP di lantai 3');

  for (const id of ALL_LIKERT_QUESTION_IDS) {
    assert.equal(typeof payload[id], 'number');
    assert.ok(payload[id] >= 1 && payload[id] <= 5);
  }
});

test('buildSurveyPayload menolak form jika nama atau NIM kosong', () => {
  const emptyName = createCompleteForm({ Nama_Inisial: '  ' });
  assert.ok(validateAllForSubmit(emptyName, MOCK_GOOGLE_USER).Nama_Inisial);
  assert.throws(() => buildSurveyPayload(emptyName, MOCK_GOOGLE_USER));

  const emptyNim = createCompleteForm({ NIM: ' ' });
  assert.ok(validateAllForSubmit(emptyNim, MOCK_GOOGLE_USER).NIM);
  assert.throws(() => buildSurveyPayload(emptyNim, MOCK_GOOGLE_USER));
});

test('buildSurveyPayload menolak form jika ada butir Q1-Q14 yang kosong', () => {
  const form = createCompleteForm();
  delete form.answers.Q14;
  assert.ok(validateAllForSubmit(form, MOCK_GOOGLE_USER).Q14);
  assert.throws(() => buildSurveyPayload(form, MOCK_GOOGLE_USER));
});

test('Google Apps Script Code.gs memetakan kolom A-X, verifikasi token Google, dan mengonversi Q1-Q14 ke Number()', () => {
  const codePath = path.resolve(process.cwd(), 'google-apps-script/Code.gs');
  const code = fs.readFileSync(codePath, 'utf8');

  const rows: unknown[][] = [];
  const mockSheet = {
    getName: () => 'Responden_WiFi',
    getLastRow: () => rows.length,
    getLastColumn: () => (rows.length > 0 ? rows[0].length : 0),
    appendRow: (row: unknown[]) => rows.push(row),
    getRange: () => ({
      setValues: () => mockSheet,
      setFontWeight: () => mockSheet,
      setBackground: () => mockSheet,
      setFontColor: () => mockSheet,
    }),
    setFrozenRows: () => {},
  };

  const sandbox: Record<string, unknown> = {
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: () => mockSheet,
        insertSheet: () => mockSheet,
      }),
    },
    UrlFetchApp: {
      fetch: (url: string) => {
        const valid = url.includes(encodeURIComponent('mock-valid-google-id-token'));
        return {
          getResponseCode: () => (valid ? 200 : 400),
          getContentText: () =>
            JSON.stringify(
              valid
                ? { email: 'budi.santoso@gmail.com', email_verified: 'true' }
                : { error_description: 'Invalid Value' }
            ),
        };
      },
    },
    LockService: {
      getScriptLock: () => ({
        waitLock: () => {},
        releaseLock: () => {},
      }),
    },
    ContentService: {
      MimeType: { JSON: 'JSON' },
      createTextOutput: (txt: string) => ({
        setMimeType: () => txt,
      }),
    },
    Logger: { log: () => {} },
    Date,
    Number,
    Math,
    String,
    JSON,
    Error,
    isNaN,
    isFinite,
    encodeURIComponent,
  };

  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);

  const doPost = sandbox.doPost as (e: { postData: { contents: string } }) => string;
  const payload = buildSurveyPayload(createCompleteForm(), MOCK_GOOGLE_USER);
  // Simulasikan Q1-Q14 dikirim sebagai string untuk memverifikasi Number() di GAS
  const rawJson = JSON.stringify({
    ...payload,
    Q1: '5',
    Q14: '4',
  });

  const responseText = doPost({ postData: { contents: rawJson } });
  const response = JSON.parse(responseText) as { status: string };
  assert.equal(response.status, 'success');

  // Row 0 = Header A-X (24 kolom), Row 1 = Data responden
  assert.equal(rows.length, 2);
  const headers = Array.from(rows[0] as unknown[]);
  assert.deepEqual(headers, [
    'Timestamp',
    'Nama_Inisial',
    'Prodi_Semester',
    'Area_Akses',
    'Perangkat',
    'Durasi',
    'Q1',
    'Q2',
    'Q3',
    'Q4',
    'Q5',
    'Q6',
    'Q7',
    'Q8',
    'Q9',
    'Q10',
    'Q11',
    'Q12',
    'Q13',
    'Q14',
    'Kendala_Terbuka',
    'Saran_Sistem',
    'Email_Google',
    'NIM',
  ]);

  const dataRow = rows[1];
  assert.equal(dataRow.length, 24);
  assert.ok(dataRow[0] instanceof Date);
  assert.equal(dataRow[1], 'Budi Santoso');
  assert.equal(dataRow[2], 'Informatika - Sem 5');
  assert.equal(dataRow[3], 'Ruang Kelas');
  assert.equal(dataRow[4], 'Laptop');
  assert.equal(dataRow[5], '1-3 jam');
  // Q1 (index 6) hingga Q14 (index 19) harus murni number
  for (let idx = 6; idx <= 19; idx++) {
    assert.equal(typeof dataRow[idx], 'number');
  }
  assert.equal(dataRow[6], 5);
  assert.equal(dataRow[19], 4);
  assert.equal(dataRow[20], '-');
  assert.equal(dataRow[21], '-');
  assert.equal(dataRow[22], 'budi.santoso@gmail.com');
  assert.equal(dataRow[23], '2201020045');

  // Uji penolakan token Google palsu
  const invalidTokenJson = JSON.stringify({
    ...payload,
    Google_Id_Token: 'fake-token',
  });
  const invalidTokenRes = JSON.parse(
    doPost({ postData: { contents: invalidTokenJson } })
  ) as { status: string };
  assert.equal(invalidTokenRes.status, 'error');

  // Uji penolakan skor di luar 1-5
  const invalidJson = JSON.stringify({ ...payload, Q10: 6 });
  const invalidRes = JSON.parse(
    doPost({ postData: { contents: invalidJson } })
  ) as { status: string; message: string };
  assert.equal(invalidRes.status, 'error');
});
