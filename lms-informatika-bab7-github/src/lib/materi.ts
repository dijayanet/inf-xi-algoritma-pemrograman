export type FlowNode = {
  type: "terminator" | "process" | "decision" | "io";
  text: string;
  desc: string;
  branch?: string;
};

export type Block =
  | { t: "p"; v: string }
  | { t: "h"; v: string }
  | { t: "ul"; v: string[] }
  | { t: "ol"; v: string[] }
  | { t: "note"; v: string }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "flow"; judul: string; nodes: FlowNode[] }
  | { t: "code"; lang: "c" | "python" | "text"; judul: string; v: string; runnable?: boolean; stdin?: string };

export interface Materi {
  id: string;
  bagian: string;
  judul: string;
  halaman: string;
  blocks: Block[];
}

export const MATERI: Materi[] = [
  {
    id: "A",
    bagian: "A",
    judul: "Algoritma",
    halaman: "Hal. 137–148",
    blocks: [
      {
        t: "p",
        v: "Algoritma adalah deskripsi langkah demi langkah yang tersusun secara logis dan sistematis untuk menyelesaikan sebuah masalah. Kata algoritma berasal dari nama ilmuwan Muslim Abu Ja'far Muhammad ibn Musa Al-Khwarizmi. Dalam Informatika, algoritma menjadi jembatan antara masalah di dunia nyata dan program yang dijalankan komputer: komputer hanya bisa bekerja otomatis jika kita memberi perintah yang runtut, jelas, dan tidak bermakna ganda.",
      },
      { t: "h", v: "1. Ciri-Ciri Algoritma yang Baik" },
      {
        t: "ul",
        v: [
          "Finiteness (Keterbatasan): algoritma harus berhenti setelah sejumlah langkah tertentu, tidak boleh berjalan selamanya.",
          "Definiteness (Kepastian): setiap langkah harus jelas dan tidak ambigu. 'Masak sampai enak' bukan langkah yang pasti.",
          "Input (Masukan): memiliki nol atau lebih masukan yang diberikan di awal atau selama proses.",
          "Output (Keluaran): memiliki minimal satu keluaran sebagai hasil penyelesaian masalah.",
          "Effectiveness (Efektivitas): setiap langkah sederhana, dapat dikerjakan, dan efisien (tidak ada langkah sia-sia).",
        ],
      },
      { t: "h", v: "2. Notasi Penulisan Algoritma" },
      {
        t: "p",
        v: "Terdapat tiga cara umum menuliskan algoritma: (a) Deskriptif dengan kalimat sehari-hari, (b) Pseudocode yang mirip kode program namun bebas sintaks, dan (c) Flowchart berupa bagan alir bersimbol.",
      },
      {
        t: "code",
        lang: "text",
        judul: "a) Notasi Deskriptif — Menghitung Luas Persegi Panjang",
        v: `1. Mulai\n2. Baca nilai panjang (p)\n3. Baca nilai lebar (l)\n4. Hitung luas = p x l\n5. Tampilkan luas\n6. Selesai`,
      },
      {
        t: "code",
        lang: "text",
        judul: "b) Notasi Pseudocode — Menghitung Luas Persegi Panjang",
        v: `ALGORITMA LuasPersegiPanjang\nDEKLARASI\n    p, l, luas : integer\nDESKRIPSI\n    read(p)\n    read(l)\n    luas <- p * l\n    write(luas)`,
      },
      {
        t: "table",
        head: ["Simbol", "Nama", "Fungsi"],
        rows: [
          ["Oval", "Terminator", "Menyatakan Mulai (Start) dan Selesai (End) sebuah algoritma"],
          ["Jajar genjang", "Input / Output", "Membaca data masukan atau menampilkan hasil"],
          ["Persegi panjang", "Proses", "Melakukan perhitungan atau pemberian nilai (assignment)"],
          ["Belah ketupat", "Decision", "Percabangan: menguji kondisi, keluar dua cabang Ya / Tidak"],
          ["Panah", "Flow line", "Menunjukkan arah/urutan aliran proses"],
          ["Lingkaran kecil", "Connector", "Penghubung bagian flowchart yang terputus"],
        ],
      },
      { t: "h", v: "3. Struktur Dasar Algoritma" },
      {
        t: "p",
        v: "Semua algoritma — sekompleks apa pun — dibangun dari tiga struktur dasar: runtutan (sequence), percabangan (selection), dan perulangan (iteration).",
      },
      {
        t: "flow",
        judul: "Flowchart 1 — Sequence: Luas Persegi Panjang",
        nodes: [
          { type: "terminator", text: "Mulai", desc: "Titik awal algoritma. Semua flowchart wajib punya satu terminator Mulai." },
          { type: "io", text: "Baca p, l", desc: "Membaca masukan panjang dan lebar dari pengguna (di C memakai scanf)." },
          { type: "process", text: "luas ← p × l", desc: "Proses perhitungan; hasil disimpan pada variabel luas." },
          { type: "io", text: "Tampilkan luas", desc: "Menampilkan keluaran ke layar (di C memakai printf)." },
          { type: "terminator", text: "Selesai", desc: "Algoritma berhenti — memenuhi ciri finiteness." },
        ],
      },
      {
        t: "flow",
        judul: "Flowchart 2 — Selection: Bilangan Ganjil / Genap",
        nodes: [
          { type: "terminator", text: "Mulai", desc: "Awal algoritma." },
          { type: "io", text: "Baca n", desc: "Bilangan bulat yang akan diperiksa." },
          { type: "decision", text: "n mod 2 = 0 ?", desc: "Menguji sisa bagi n dengan 2. Operator modulus di C ditulis %.", branch: "Ya / Tidak" },
          { type: "process", text: "Ya → tulis 'Genap'", desc: "Cabang Ya dijalankan bila sisa bagi bernilai 0." },
          { type: "process", text: "Tidak → tulis 'Ganjil'", desc: "Cabang Tidak dijalankan bila sisa bagi bukan 0." },
          { type: "terminator", text: "Selesai", desc: "Kedua cabang bertemu kembali lalu algoritma berhenti." },
        ],
      },
      {
        t: "flow",
        judul: "Flowchart 3 — Iteration: Mencetak Bilangan 1 sampai 10",
        nodes: [
          { type: "terminator", text: "Mulai", desc: "Awal algoritma." },
          { type: "process", text: "i ← 1", desc: "Inisialisasi pencacah (counter) perulangan." },
          { type: "decision", text: "i ≤ 10 ?", desc: "Kondisi perulangan diuji setiap putaran. Bila salah, perulangan berhenti.", branch: "Ya / Tidak" },
          { type: "io", text: "Tampilkan i", desc: "Menampilkan nilai pencacah saat ini." },
          { type: "process", text: "i ← i + 1", desc: "Menaikkan pencacah agar perulangan suatu saat berhenti (mencegah infinite loop)." },
          { type: "terminator", text: "Selesai", desc: "Dicapai ketika i = 11 sehingga kondisi bernilai salah." },
        ],
      },
      { t: "h", v: "4. Contoh Algoritma Menentukan Kelulusan" },
      {
        t: "code",
        lang: "text",
        judul: "Pseudocode Kelulusan",
        v: `ALGORITMA Kelulusan\nDEKLARASI\n    nilai : integer\nDESKRIPSI\n    read(nilai)\n    if nilai >= 75 then\n        write("LULUS")\n    else\n        write("REMEDIAL")\n    endif`,
      },
      {
        t: "note",
        v: "Aktivitas Mandiri: Buatlah flowchart aktivitas harianmu dari bangun tidur sampai berangkat sekolah. Sertakan minimal satu decision, misalnya 'Sudah sarapan?' atau 'Hujan?' (Ya → bawa payung, Tidak → langsung berangkat). Gunakan simbol terminator, proses, input/output, dan decision dengan benar.",
      },
    ],
  },
  {
    id: "B",
    bagian: "B",
    judul: "Bahasa Pemrograman Prosedural",
    halaman: "Hal. 148–149",
    blocks: [
      {
        t: "p",
        v: "Paradigma pemrograman prosedural memandang program sebagai kumpulan prosedur/fungsi yang dieksekusi secara berurutan. Program dipecah menjadi bagian-bagian kecil (subprogram) yang masing-masing menyelesaikan satu tugas, lalu dipanggil dari program utama. Bahasa C, Pascal, dan Fortran adalah contoh bahasa prosedural.",
      },
      { t: "h", v: "1. Tahapan Pemrograman" },
      {
        t: "ol",
        v: [
          "Analisis Masalah — menentukan input, proses, dan output yang diinginkan.",
          "Desain Algoritma — menyusun langkah penyelesaian dalam pseudocode atau flowchart.",
          "Coding — menerjemahkan algoritma ke bahasa pemrograman (misalnya C).",
          "Testing — menguji program dengan berbagai data uji, termasuk data ekstrem.",
          "Debugging — menemukan dan memperbaiki kesalahan (syntax error, runtime error, logic error).",
          "Dokumentasi — menulis komentar dan panduan agar program mudah dipelihara orang lain.",
        ],
      },
      { t: "h", v: "2. Bahasa Tingkat Tinggi vs Tingkat Rendah" },
      {
        t: "table",
        head: ["Aspek", "Tingkat Rendah", "Tingkat Tinggi"],
        rows: [
          ["Contoh", "Bahasa mesin, Assembly", "C, C++, Java, Python"],
          ["Kedekatan", "Dekat dengan perangkat keras", "Dekat dengan bahasa manusia"],
          ["Kemudahan", "Sulit dipelajari & ditulis", "Mudah dibaca dan dipelajari"],
          ["Portabilitas", "Tergantung jenis prosesor", "Dapat dijalankan di banyak mesin"],
        ],
      },
      { t: "h", v: "3. Compiler vs Interpreter" },
      {
        t: "table",
        head: ["Aspek", "Compiler", "Interpreter"],
        rows: [
          ["Cara kerja", "Menerjemahkan seluruh kode sekaligus", "Menerjemahkan & menjalankan baris per baris"],
          ["Hasil", "File executable (.exe)", "Tidak menghasilkan file executable"],
          ["Kecepatan eksekusi", "Lebih cepat", "Lebih lambat"],
          ["Deteksi kesalahan", "Semua kesalahan dilaporkan saat kompilasi", "Berhenti pada baris pertama yang salah"],
          ["Contoh bahasa", "C, C++, Pascal", "Python, JavaScript, PHP"],
        ],
      },
    ],
  },
  {
    id: "C",
    bagian: "C",
    judul: "Bahasa Pemrograman C",
    halaman: "Hal. 149–192",
    blocks: [
      { t: "h", v: "1. Struktur Dasar Program C" },
      {
        t: "p",
        v: "Setiap program C minimal terdiri atas praprosesor #include untuk memanggil pustaka, fungsi main() sebagai titik awal eksekusi, badan program di dalam kurung kurawal, dan return 0 yang menandakan program berakhir normal. printf() dipakai untuk menampilkan keluaran dan scanf() untuk membaca masukan; keduanya berada di pustaka stdio.h (standard input output).",
      },
      {
        t: "code",
        lang: "c",
        judul: "a) Program Hello World",
        runnable: true,
        v: `#include <stdio.h>\n\nint main() {\n    printf("Hello World!\\n");\n    printf("Saya belajar bahasa C.\\n");\n    return 0;\n}`,
      },
      { t: "h", v: "2. Variabel dan Tipe Data" },
      {
        t: "table",
        head: ["Tipe Data", "Ukuran", "Contoh Nilai", "Format printf"],
        rows: [
          ["int", "2 / 4 byte", "10, -25, 0", "%d"],
          ["float", "4 byte", "3.14, 2.5", "%f atau %.2f"],
          ["double", "8 byte", "3.141592653", "%lf"],
          ["char", "1 byte", "'A', 'z'", "%c"],
          ["char[]  (string)", "n byte", '"Informatika"', "%s"],
        ],
      },
      {
        t: "p",
        v: "Deklarasi adalah pemberitahuan nama dan tipe variabel (int umur;), sedangkan inisialisasi adalah pengisian nilai awal (int umur = 16;). Nama variabel tidak boleh diawali angka, tidak mengandung spasi, dan tidak boleh memakai kata kunci C.",
      },
      {
        t: "code",
        lang: "c",
        judul: "b) Program Luas Persegi Panjang (input panjang & lebar)",
        runnable: true,
        stdin: "12\n5",
        v: `#include <stdio.h>\n\nint main() {\n    int panjang, lebar, luas;\n\n    printf("Masukkan panjang: ");\n    scanf("%d", &panjang);\n    printf("Masukkan lebar: ");\n    scanf("%d", &lebar);\n\n    luas = panjang * lebar;\n    printf("\\nLuas persegi panjang = %d\\n", luas);\n    return 0;\n}`,
      },
      { t: "h", v: "3. Operator" },
      {
        t: "table",
        head: ["Kelompok", "Operator", "Keterangan"],
        rows: [
          ["Aritmatika", "+  -  *  /  %", "Tambah, kurang, kali, bagi, sisa bagi (modulus)"],
          ["Relasi", "==  !=  >  <  >=  <=", "Membandingkan dua nilai, hasilnya benar (1) atau salah (0)"],
          ["Logika", "&&  ||  !", "DAN, ATAU, NEGASI"],
          ["Penugasan", "=  +=  -=  *=  /=", "Memberi/memperbarui nilai variabel"],
          ["Increment/Decrement", "++  --", "Menambah atau mengurangi nilai sebanyak 1"],
        ],
      },
      { t: "h", v: "4. Percabangan (Selection)" },
      {
        t: "p",
        v: "Percabangan membuat program memilih jalur eksekusi berdasarkan kondisi: if untuk satu kondisi, if-else untuk dua kemungkinan, if-else if untuk banyak kemungkinan bertingkat, dan switch-case untuk pilihan berdasarkan nilai tunggal (misalnya menu).",
      },
      {
        t: "code",
        lang: "c",
        judul: "c) Program Cek Ganjil Genap",
        runnable: true,
        stdin: "7",
        v: `#include <stdio.h>\n\nint main() {\n    int n;\n    printf("Masukkan bilangan: ");\n    scanf("%d", &n);\n\n    if (n % 2 == 0) {\n        printf("%d adalah bilangan GENAP\\n", n);\n    } else {\n        printf("%d adalah bilangan GANJIL\\n", n);\n    }\n    return 0;\n}`,
      },
      {
        t: "code",
        lang: "c",
        judul: "d) Program Menentukan Nilai Huruf (A, B, C, D, E)",
        runnable: true,
        stdin: "85",
        v: `#include <stdio.h>\n\nint main() {\n    int nilai;\n    char huruf;\n\n    printf("Masukkan nilai (0-100): ");\n    scanf("%d", &nilai);\n\n    if (nilai >= 90) {\n        huruf = 'A';\n    } else if (nilai >= 80) {\n        huruf = 'B';\n    } else if (nilai >= 70) {\n        huruf = 'C';\n    } else if (nilai >= 60) {\n        huruf = 'D';\n    } else {\n        huruf = 'E';\n    }\n\n    printf("Nilai %d mendapat huruf %c\\n", nilai, huruf);\n\n    if (nilai >= 75) {\n        printf("Keterangan: LULUS\\n");\n    } else {\n        printf("Keterangan: REMEDIAL\\n");\n    }\n    return 0;\n}`,
      },
      {
        t: "code",
        lang: "c",
        judul: "Menu Kalkulator dengan switch-case",
        runnable: true,
        stdin: "1\n8\n4",
        v: `#include <stdio.h>\n\nint main() {\n    int pilih;\n    float a, b;\n\n    printf("MENU KALKULATOR\\n1. Tambah\\n2. Kurang\\n3. Kali\\n4. Bagi\\nPilihan: ");\n    scanf("%d", &pilih);\n    printf("Bilangan pertama: ");\n    scanf("%f", &a);\n    printf("Bilangan kedua: ");\n    scanf("%f", &b);\n\n    switch (pilih) {\n        case 1: printf("\\nHasil = %.2f\\n", a + b); break;\n        case 2: printf("\\nHasil = %.2f\\n", a - b); break;\n        case 3: printf("\\nHasil = %.2f\\n", a * b); break;\n        case 4: printf("\\nHasil = %.2f\\n", a / b); break;\n        default: printf("\\nPilihan tidak tersedia\\n");\n    }\n    return 0;\n}`,
      },
      { t: "h", v: "5. Perulangan (Iteration)" },
      {
        t: "p",
        v: "for dipakai bila jumlah perulangan sudah diketahui, while bila jumlahnya bergantung kondisi, dan do-while bila badan perulangan harus dijalankan minimal satu kali. Setiap perulangan wajib memiliki bagian yang mengubah kondisi agar tidak menjadi infinite loop.",
      },
      {
        t: "code",
        lang: "c",
        judul: "e) Program Perulangan For — Mencetak Bintang",
        runnable: true,
        v: `#include <stdio.h>\n\nint main() {\n    int i, j;\n\n    for (i = 1; i <= 5; i++) {\n        for (j = 1; j <= i; j++) {\n            printf("* ");\n        }\n        printf("\\n");\n    }\n    return 0;\n}`,
      },
      {
        t: "code",
        lang: "c",
        judul: "Perulangan While & Do-While — Cetak 1 s.d. 10 dan Faktorial",
        runnable: true,
        stdin: "5",
        v: `#include <stdio.h>\n\nint main() {\n    int i = 1, n, faktorial = 1, jumlah = 0;\n\n    while (i <= 10) {\n        printf("%d ", i);\n        jumlah = jumlah + i;\n        i++;\n    }\n    printf("\\nJumlah deret 1..10 = %d\\n", jumlah);\n\n    printf("Masukkan n untuk faktorial: ");\n    scanf("%d", &n);\n\n    i = 1;\n    do {\n        faktorial = faktorial * i;\n        i++;\n    } while (i <= n);\n\n    printf("%d! = %d\\n", n, faktorial);\n    return 0;\n}`,
      },
      { t: "h", v: "6. Array" },
      {
        t: "p",
        v: "Array adalah kumpulan variabel bertipe sama yang disimpan berurutan dan diakses melalui indeks. Deklarasi: int nilai[5]; Inisialisasi: int nilai[5] = {80, 90, 75, 85, 70}; Indeks selalu dimulai dari 0 sampai n-1.",
      },
      {
        t: "code",
        lang: "c",
        judul: "f) Program Array — Rata-rata Nilai Siswa",
        runnable: true,
        v: `#include <stdio.h>\n\nint main() {\n    int nilai[5] = {80, 90, 75, 85, 70};\n    int i, total = 0;\n    float rata;\n\n    for (i = 0; i < 5; i++) {\n        printf("Nilai siswa ke-%d = %d\\n", i + 1, nilai[i]);\n        total = total + nilai[i];\n    }\n\n    rata = total / 5.0;\n    printf("\\nTotal    = %d\\n", total);\n    printf("Rata-rata = %.2f\\n", rata);\n    return 0;\n}`,
      },
      { t: "h", v: "7. Fungsi" },
      {
        t: "p",
        v: "Fungsi adalah blok kode bernama yang dapat dipanggil berulang kali. Bentuk umumnya: tipe_kembalian nama_fungsi(parameter) { ... return nilai; }. Fungsi membuat program modular, mudah diuji, dan menghindari penulisan kode yang sama berkali-kali.",
      },
      {
        t: "code",
        lang: "c",
        judul: "Fungsi dengan Parameter dan Return Value",
        runnable: true,
        stdin: "6\n4",
        v: `#include <stdio.h>\n\nint luasPersegiPanjang(int p, int l) {\n    return p * l;\n}\n\nint pangkat(int a, int n) {\n    int hasil = 1, i;\n    for (i = 1; i <= n; i++) {\n        hasil = hasil * a;\n    }\n    return hasil;\n}\n\nint main() {\n    int p, l;\n    printf("Panjang: ");\n    scanf("%d", &p);\n    printf("Lebar: ");\n    scanf("%d", &l);\n\n    printf("\\nLuas = %d\\n", luasPersegiPanjang(p, l));\n    printf("2 pangkat 8 = %d\\n", pangkat(2, 8));\n    return 0;\n}`,
      },
      { t: "h", v: "8. Tabel Pelacakan Variabel (Tracing)" },
      {
        t: "p",
        v: "Tracing adalah teknik menelusuri nilai setiap variabel pada tiap langkah program. Teknik ini sangat membantu saat debugging. Contoh tracing perulangan faktorial 4:",
      },
      {
        t: "table",
        head: ["Iterasi", "i", "Kondisi i <= 4", "faktorial = faktorial * i", "Nilai faktorial"],
        rows: [
          ["Awal", "1", "-", "-", "1"],
          ["1", "1", "Benar", "1 * 1", "1"],
          ["2", "2", "Benar", "1 * 2", "2"],
          ["3", "3", "Benar", "2 * 3", "6"],
          ["4", "4", "Benar", "6 * 4", "24"],
          ["5", "5", "Salah → berhenti", "-", "24"],
        ],
      },
      {
        t: "code",
        lang: "text",
        judul: "Ilustrasi Keluaran Program di Terminal",
        v: `$ gcc luas.c -o luas\n$ ./luas\nMasukkan panjang: 12\nMasukkan lebar: 5\n\nLuas persegi panjang = 60\n\n[Process exited with code 0]`,
      },
      {
        t: "note",
        v: "Latihan mandiri kompetisi pemrograman dapat dilakukan di Toki Learning Center: https://tlx.toki.id — berisi ribuan soal algoritma dengan penilaian otomatis.",
      },
    ],
  },
  {
    id: "D",
    bagian: "D",
    judul: "Pengayaan: Python & Project Mini",
    halaman: "Hal. 192–195",
    blocks: [
      {
        t: "p",
        v: "Python adalah bahasa tingkat tinggi yang bersifat interpreted dan bertipe dinamis. Sintaksnya lebih sederhana: tidak perlu #include, tidak perlu deklarasi tipe data, tidak memakai titik koma, dan blok kode ditandai dengan indentasi (menjorok ke dalam), bukan kurung kurawal.",
      },
      {
        t: "code",
        lang: "python",
        judul: "Dasar Python: print, input, if, for",
        runnable: true,
        stdin: "Rina\n17",
        v: `nama = input("Siapa namamu? ")\numur = int(input("Berapa umurmu? "))\n\nprint("Halo", nama)\n\nif umur >= 17:\n    print("Kamu sudah boleh membuat KTP")\nelse:\n    print("Tunggu", 17 - umur, "tahun lagi")\n\nfor i in range(1, 6):\n    print("Perulangan ke-", i)`,
      },
      {
        t: "table",
        head: ["Aspek", "Bahasa C", "Python"],
        rows: [
          ["Deklarasi tipe", "Wajib (int, float, char)", "Otomatis / dinamis"],
          ["Penanda blok", "Kurung kurawal { }", "Indentasi"],
          ["Akhir pernyataan", "Titik koma ;", "Ganti baris"],
          ["Penerjemah", "Compiler (gcc)", "Interpreter"],
          ["Menampilkan teks", 'printf("Halo");', 'print("Halo")'],
          ["Kecocokan pemula", "Melatih disiplin & konsep memori", "Cepat dipahami, kode ringkas"],
        ],
      },
      { t: "h", v: "Project Mini 1 — Kalkulator Sederhana (Python)" },
      {
        t: "code",
        lang: "python",
        judul: "Kalkulator Sederhana",
        runnable: true,
        stdin: "12\n4\n*",
        v: `a = float(input("Bilangan pertama: "))\nb = float(input("Bilangan kedua: "))\nop = input("Operator (+ - * /): ")\n\nif op == "+":\n    print("Hasil =", a + b)\nelif op == "-":\n    print("Hasil =", a - b)\nelif op == "*":\n    print("Hasil =", a * b)\nelif op == "/":\n    print("Hasil =", a / b)\nelse:\n    print("Operator tidak dikenal")`,
      },
      { t: "h", v: "Project Mini 2 — Tebak Angka (Python)" },
      {
        t: "code",
        lang: "python",
        judul: "Tebak Angka (rahasia = 7)",
        runnable: true,
        stdin: "3\n9\n7",
        v: `rahasia = 7\ntebakan = 0\npercobaan = 0\n\nwhile tebakan != rahasia:\n    tebakan = int(input("Tebak angka 1-10: "))\n    percobaan = percobaan + 1\n    if tebakan < rahasia:\n        print("Terlalu kecil!")\n    elif tebakan > rahasia:\n        print("Terlalu besar!")\n    else:\n        print("Benar! Kamu menebak dalam", percobaan, "percobaan")`,
      },
      {
        t: "note",
        v: "Tantangan pengayaan: ubahlah Project Mini 1 menjadi versi bahasa C menggunakan switch-case, lalu bandingkan jumlah baris kodenya dengan versi Python.",
      },
    ],
  },
];

export const CP_TP_ATP = {
  cp: "Pada akhir fase E, peserta didik mampu menerapkan strategi algoritmik standar untuk menghasilkan beberapa solusi persoalan dengan data diskrit bervolume kecil, serta mengembangkan program prosedural sederhana dalam bahasa C untuk menyelesaikan persoalan sehari-hari.",
  tp: [
    "Peserta didik mampu menjelaskan konsep algoritma dan ciri-cirinya secara tepat.",
    "Peserta didik mampu menyajikan algoritma dalam notasi deskriptif, pseudocode, dan flowchart.",
    "Peserta didik mampu menerapkan struktur runtutan, percabangan, dan perulangan dalam bahasa C.",
    "Peserta didik mampu menggunakan variabel, tipe data, operator, array, dan fungsi dalam program C.",
    "Peserta didik mampu membuat program sederhana (kalkulator, tebak angka) dan melakukan debugging.",
  ],
  atp: [
    { pekan: "Pertemuan 1", isi: "Konsep algoritma, ciri, notasi deskriptif & pseudocode. Aktivitas: flowchart kegiatan harian." },
    { pekan: "Pertemuan 2", isi: "Flowchart: sequence, selection, iteration. Latihan membaca dan membuat flowchart." },
    { pekan: "Pertemuan 3", isi: "Paradigma prosedural, tahapan pemrograman, compiler vs interpreter, struktur dasar C." },
    { pekan: "Pertemuan 4", isi: "Variabel, tipe data, operator, program Hello World & Luas Persegi Panjang." },
    { pekan: "Pertemuan 5", isi: "Percabangan if, if-else, if-else if, switch-case. Program ganjil-genap & nilai huruf." },
    { pekan: "Pertemuan 6", isi: "Perulangan for, while, do-while. Program bintang, deret, dan faktorial." },
    { pekan: "Pertemuan 7", isi: "Array dan fungsi. Program rata-rata nilai siswa." },
    { pekan: "Pertemuan 8", isi: "Pengayaan Python, project mini, asesmen teori & praktik koding." },
  ],
  deepLearning: [
    { nama: "Berkesadaran (Mindful)", isi: "Siswa sadar tujuan belajarnya, mengecek logika kodenya sendiri sebelum menjalankan, dan menjaga fokus saat debugging." },
    { nama: "Bermakna (Meaningful)", isi: "Setiap program dikaitkan dengan masalah nyata: menghitung luas lahan, menentukan kelulusan, merata-rata nilai kelas." },
    { nama: "Menggembirakan (Joyful)", isi: "Belajar melalui tantangan koding bergamifikasi, XP, lencana, dan leaderboard sehingga proses ngoding terasa menyenangkan." },
  ],
  pancawaluya: [
    { nama: "Cageur (Sehat)", isi: "Menjaga postur duduk, jarak pandang layar, dan waktu istirahat mata saat ngoding." },
    { nama: "Bageur (Baik)", isi: "Tidak menyalin kode tanpa memahami, menghargai karya teman, dan membantu teman yang kesulitan debugging." },
    { nama: "Bener (Benar)", isi: "Menulis kode yang jujur sesuai logika sendiri dan mencantumkan sumber bila mengutip." },
    { nama: "Pinter (Pandai)", isi: "Menyusun algoritma yang efisien, tidak berbelit, dan tepat sasaran." },
    { nama: "Singer (Terampil)", isi: "Sigap menemukan bug, cepat menguji ulang, dan terampil memakai editor kode." },
  ],
};
