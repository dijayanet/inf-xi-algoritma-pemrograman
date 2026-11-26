# LMS Informatika Kelas X — Bab 7

Aplikasi pembelajaran untuk **Algoritma dan Pemrograman** kelas X di SMA Unggulan Al-Mizan Jatiwangi, Majalengka. Siswa dapat mempelajari materi, mengerjakan kuis, mencoba kode C/Python, dan melihat kemajuan belajar. Guru dapat memantau absensi, nilai, dan pengumpulan kode.

## Fitur

- Materi Bab 7, algoritma, dan flowchart interaktif.
- Editor kode C dan Python dengan terminal keluaran dan pemeriksaan latihan.
- Kuis teori, latihan praktik, progres belajar, XP, lencana, dan sertifikat.
- Absensi siswa otomatis saat masuk.
- Dashboard guru untuk rekap siswa, nilai, dan pengumpulan kode.
- Ekspor data rekap ke Excel.
- Pengiriman absensi, nilai, dan jawaban kode ke Google Spreadsheet (opsional).

## Akun bawaan

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Guru | `admin@mizan.sch.id` | `admin123` |

Siswa masuk menggunakan nama, kelas, dan NIS. Akun guru bawaan ditujukan untuk demo/penggunaan awal. Kredensial serta data aplikasi disimpan di browser; sistem ini belum menyediakan autentikasi terpusat atau pembatasan akses tingkat produksi. Jangan gunakan kata sandi penting atau memublikasikan data siswa tanpa pengamanan tambahan.

## Menjalankan secara lokal

Prasyarat: Bun atau Node.js dan Git.

```bash
git clone <URL-repositori>
cd <folder-repositori>
bun install
bun run dev
```

Buka alamat lokal yang ditampilkan di terminal. Alternatif menggunakan npm:

```bash
npm install
npm run dev
```

Perintah proyek yang tersedia:

```bash
bun run build       # membuat versi produksi
bun run preview     # melihat versi produksi secara lokal
bun run lint        # memeriksa kode
```

## Menghubungkan Google Spreadsheet

Integrasi ini opsional. Aplikasi menyertakan skrip Google Apps Script pada `google-apps-script/Code.gs`.

1. Buat Google Spreadsheet, lalu buka **Ekstensi → Apps Script**.
2. Tempel isi `google-apps-script/Code.gs`, simpan, lalu jalankan fungsi `setup` satu kali dan izinkan akses yang diminta.
3. Pilih **Deploy → New deployment → Web app**. Atur **Execute as** menjadi akun Anda dan tentukan siapa yang boleh mengaksesnya sesuai kebijakan sekolah.
4. Salin URL Web App yang berakhiran `/exec`.
5. Masuk sebagai guru, buka pengaturan Spreadsheet di dashboard, tempel URL tersebut, tekan **Tes Koneksi**, lalu **Simpan Pengaturan**.

> Skrip membuat tiga tab: `Absensi_Bab7`, `Skor_Bab7`, dan `Kode_Bab7`. Absensi dikirim saat siswa pertama kali masuk pada hari tersebut, nilai diperbarui berdasarkan NIS, dan jawaban kode ditambahkan sebagai baris baru. Pastikan izin akses Spreadsheet dan Web App sesuai kebijakan privasi sekolah.

## Penyimpanan data

Data kerja aplikasi seperti profil, absensi, nilai, soal, dan progres disimpan di penyimpanan browser pada perangkat yang digunakan. Menghapus data situs atau berpindah browser dapat membuat data lokal tidak tersedia di perangkat baru. Google Spreadsheet dapat digunakan sebagai salinan data absensi, nilai, dan jawaban kode.

## Teknologi

- React 19, TypeScript, dan TanStack Start
- Vite dan Tailwind CSS
- Monaco Editor untuk editor kode
- Google Apps Script untuk integrasi Spreadsheet
