/**
 * Google Apps Script Web App Backend
 * Kuesioner Kualitas Layanan WiFi Kampus (Shared Password / WPA2-WPA3 PSK)
 * Standar Data Riset SINTA 4
 *
 * Ketentuan Deployment:
 * 1. Execute as: Me (Akun pemilik spreadsheet)
 * 2. Who has access: Anyone (Agar mahasiswa dapat submit tanpa login Google)
 * 3. Setiap kali mengubah kode, wajib pilih: Deploy > New deployment
 */

var SHEET_NAME = 'Responden_WiFi';

var HEADERS = [
  'Timestamp',       // A
  'Nama_Inisial',    // B
  'Prodi_Semester',  // C
  'Area_Akses',      // D
  'Perangkat',       // E
  'Durasi',          // F
  'Q1',              // G
  'Q2',              // H
  'Q3',              // I
  'Q4',              // J
  'Q5',              // K
  'Q6',              // L
  'Q7',              // M
  'Q8',              // N
  'Q9',              // O
  'Q10',             // P
  'Q11',             // Q
  'Q12',             // R
  'Q13',             // S
  'Q14',             // T
  'Kendala_Terbuka', // U
  'Saran_Sistem',    // V
  'Email_Google',    // W
  'NIM'              // X
];

var VALID_AREA_AKSES = ['Ruang Kelas', 'Perpustakaan', 'Lab', 'Area Terbuka'];
var VALID_PERANGKAT = ['Laptop', 'Smartphone', 'Keduanya'];
var VALID_DURASI = ['< 1 jam', '1-3 jam', '3-5 jam', '> 5 jam'];

/**
 * Helper untuk mendapatkan atau membuat sheet target dan memastikan header Row 1 sesuai.
 */
function getOrInitSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    var headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#1e3a8a');
    headerRange.setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  } else if (sheet.getLastColumn() < HEADERS.length) {
    var startCol = sheet.getLastColumn() + 1;
    var missingHeaders = HEADERS.slice(sheet.getLastColumn());
    var extraRange = sheet.getRange(1, startCol, 1, missingHeaders.length);
    extraRange.setValues([missingHeaders]);
    extraRange.setFontWeight('bold');
    extraRange.setBackground('#1e3a8a');
    extraRange.setFontColor('#ffffff');
  }

  return sheet;
}

/**
 * Jalankan fungsi ini secara manual satu kali dari Editor Apps Script
 * jika ingin menginisialisasi header sebelum menerima responden.
 */
function setupHeaders() {
  var sheet = getOrInitSheet_();
  Logger.log('Sheet siap: ' + sheet.getName() + ' dengan ' + HEADERS.length + ' kolom.');
}

/**
 * Sanitasi teks opsional: jika kosong, kembalikan "-".
 */
function sanitizeOptionalText_(val) {
  if (val === null || val === undefined) return '-';
  var trimmed = String(val).trim();
  return trimmed.length > 0 ? trimmed : '-';
}

/**
 * Memverifikasi Google ID Token ke endpoint resmi Google tokeninfo
 * dan mengembalikan email terverifikasi agar tidak bisa dipalsukan dari klien.
 */
function verifyGoogleIdToken_(idToken) {
  var cleanToken = idToken ? String(idToken).trim() : '';
  if (!cleanToken) {
    throw new Error('Token login Google tidak ditemukan. Silakan login Akun Google terlebih dahulu.');
  }

  var url = 'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cleanToken);
  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) {
    throw new Error('Sesi login Google tidak valid atau kedaluwarsa. Silakan login ulang.');
  }

  var info = JSON.parse(res.getContentText());
  var verified = info.email_verified === true || info.email_verified === 'true';
  if (!info.email || !verified) {
    throw new Error('Email Akun Google belum terverifikasi.');
  }

  return String(info.email).trim();
}

/**
 * Validasi skor Likert 1-5 dan konversi eksplisit ke Number().
 */
function parseLikertScore_(val, fieldName) {
  var num = Number(val);
  if (isNaN(num) || !isFinite(num) || Math.floor(num) !== num || num < 1 || num > 5) {
    throw new Error('Nilai ' + fieldName + ' tidak valid. Harus berupa bilangan bulat 1 sampai 5.');
  }
  return num;
}

/**
 * Membuat respons JSON standar.
 */
function createJsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Endpoint GET untuk pengecekan status Web App di browser.
 */
function doGet() {
  return createJsonResponse_({
    status: 'ok',
    service: 'API Kuesioner Kualitas Layanan WiFi Kampus',
    sheetName: SHEET_NAME,
    expectedColumns: HEADERS.length
  });
}

/**
 * Endpoint POST untuk menerima payload JSON dari website kuesioner.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();

  try {
    // Tunggu antrean lock maksimal 10 detik untuk mencegah race condition saat submit bersamaan
    lock.waitLock(10000);

    if (!e || !e.postData || !e.postData.contents) {
      return createJsonResponse_({
        status: 'error',
        message: 'Payload kosong atau tidak valid.'
      });
    }

    var data = JSON.parse(e.postData.contents);

    // Verifikasi login Akun Google dari ID Token
    var verifiedEmail = verifyGoogleIdToken_(data.Google_Id_Token);

    // Validasi identitas & demografi wajib
    var namaInisial = data.Nama_Inisial ? String(data.Nama_Inisial).trim() : '';
    if (!namaInisial) {
      throw new Error('Nama panggilan atau nama lengkap wajib diisi.');
    }

    var nim = data.NIM ? String(data.NIM).trim() : '';
    if (!nim) {
      throw new Error('NIM wajib diisi.');
    }

    var prodiSemester = data.Prodi_Semester ? String(data.Prodi_Semester).trim() : '';
    if (!prodiSemester) {
      throw new Error('Prodi_Semester wajib diisi.');
    }

    var areaAkses = data.Area_Akses ? String(data.Area_Akses).trim() : '';
    if (VALID_AREA_AKSES.indexOf(areaAkses) === -1) {
      throw new Error('Area_Akses tidak valid.');
    }

    var perangkat = data.Perangkat ? String(data.Perangkat).trim() : '';
    if (VALID_PERANGKAT.indexOf(perangkat) === -1) {
      throw new Error('Perangkat tidak valid.');
    }

    var durasi = data.Durasi ? String(data.Durasi).trim() : '';
    if (VALID_DURASI.indexOf(durasi) === -1) {
      throw new Error('Durasi tidak valid.');
    }

    // Konversi eksplisit Q1-Q14 menggunakan Number() agar terbaca sebagai angka murni di Excel/SPSS
    var qValues = [];
    for (var i = 1; i <= 14; i++) {
      var key = 'Q' + i;
      qValues.push(parseLikertScore_(data[key], key));
    }

    var serverTimestamp = new Date();
    var kendalaTerbuka = sanitizeOptionalText_(data.Kendala_Terbuka);
    var saranSistem = sanitizeOptionalText_(data.Saran_Sistem);

    // Susun baris tepat sesuai urutan kolom A - X
    var row = [
      serverTimestamp, // A: Timestamp
      namaInisial,     // B: Nama_Inisial
      prodiSemester,   // C: Prodi_Semester
      areaAkses,       // D: Area_Akses
      perangkat,       // E: Perangkat
      durasi           // F: Durasi
    ]
      .concat(qValues)   // G - T: Q1 s.d. Q14 (Number)
      .concat([
        kendalaTerbuka,  // U: Kendala_Terbuka
        saranSistem,     // V: Saran_Sistem
        verifiedEmail,   // W: Email_Google
        nim              // X: NIM
      ]);

    var sheet = getOrInitSheet_();
    sheet.appendRow(row);

    return createJsonResponse_({
      status: 'success',
      message: 'Data kuesioner berhasil direkam secara permanen.',
      timestamp: serverTimestamp.toISOString()
    });
  } catch (err) {
    return createJsonResponse_({
      status: 'error',
      message: err && err.message ? err.message : 'Terjadi kesalahan saat menyimpan data.'
    });
  } finally {
    lock.releaseLock();
  }
}
