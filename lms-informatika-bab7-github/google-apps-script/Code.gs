/**
 * Google Apps Script — LMS Informatika BAB 7 Algoritma & Pemrograman
 * SMA Unggulan Al-Mizan Jatiwangi — Guru: Ramdan Ahmad Dijaya, S.Pd.
 *
 * CARA PASANG:
 * 1. Buat Google Spreadsheet baru.
 * 2. Menu Ekstensi > Apps Script. Hapus isi Code.gs, tempel seluruh skrip ini, Simpan.
 * 3. Jalankan fungsi "setup" sekali (izinkan akses) — tab & judul kolom dibuat otomatis.
 * 4. Terapkan > Deployment baru > Jenis: Aplikasi web.
 *    - Jalankan sebagai: Saya
 *    - Yang memiliki akses: Siapa saja
 * 5. Salin URL Aplikasi web (berakhiran /exec), tempel di Dashboard Guru > Pengaturan Spreadsheet.
 */

var SHEETS = {
  Absensi_Bab7: ["Waktu Server", "Nama", "Kelas", "NIS", "Status", "Jam"],
  Skor_Bab7: ["Waktu Server", "Nama", "Kelas", "NIS", "Skor Teori", "Skor Praktik", "Rata-rata", "Predikat", "Materi"],
  Kode_Bab7: ["Waktu Server", "Nama", "Kelas", "NIS", "Soal", "Bahasa", "Hasil", "Kode", "Output", "Jam"],
};

var FIELDS = {
  Absensi_Bab7: ["nama", "kelas", "nis", "status", "jam"],
  Skor_Bab7: ["nama", "kelas", "nis", "skor_teori", "skor_praktik", "rata2", "predikat", "materi"],
  Kode_Bab7: ["nama", "kelas", "nis", "soal", "bahasa", "benar", "kode", "output", "jam"],
};

function setup() {
  Object.keys(SHEETS).forEach(getSheet_);
}

function getSheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(SHEETS[name]);
    sh.getRange(1, 1, 1, SHEETS[name].length)
      .setFontWeight("bold").setBackground("#0f3d2e").setFontColor("#ffffff");
    sh.setFrozenRows(1);
  }
  return sh;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var data = JSON.parse(e.postData.contents || "{}");
    var name = data.sheet;
    if (!SHEETS[name]) return json_({ ok: false, error: "Sheet tidak dikenal: " + name });
    var sh = getSheet_(name);
    var row = [new Date()].concat(FIELDS[name].map(function (k) {
      var v = data[k] == null ? "" : data[k];
      return typeof v === "string" && v.length > 45000 ? v.slice(0, 45000) : v;
    }));

    // Skor: perbarui baris siswa yang sama (berdasarkan NIS), bukan menambah baru
    if (name === "Skor_Bab7" && sh.getLastRow() > 1) {
      var nisCol = sh.getRange(2, 4, sh.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < nisCol.length; i++) {
        if (String(nisCol[i][0]) === String(data.nis)) {
          sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
          return json_({ ok: true, updated: true });
        }
      }
    }
    sh.appendRow(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, app: "LMS BAB 7 Al-Mizan", sheets: Object.keys(SHEETS) });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
