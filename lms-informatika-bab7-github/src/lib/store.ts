/** Penyimpanan lokal & integrasi Google Spreadsheet untuk LMS BAB 7 */

export const KEYS = {
  absensi: "absensi_bab7",
  skor: "skor_bab7",
  soal: "soal_bab7",
  submission: "submission_kode_bab7",
  profil: "profil_guru",
  sheet: "sheet_config_bab7",
  siswa: "siswa_aktif_bab7",
  guru: "guru_aktif_bab7",
  progress: "progress_bab7",
} as const;

export interface Siswa {
  nama: string;
  kelas: string;
  nis: string;
}

export interface Absensi extends Siswa {
  status: string;
  jam: string;
  ts: number;
}

export interface Skor extends Siswa {
  skor_teori: number;
  skor_praktik: number;
  rata2: number;
  predikat: string;
  materi: string;
  jam: string;
}

export interface SoalTeori {
  id: string;
  tipe: "teori";
  pertanyaan: string;
  opsi: string[];
  jawaban: number;
  pembahasan: string;
}

export interface SoalPraktik {
  id: string;
  tipe: "praktik";
  judul: string;
  deskripsi: string;
  bahasa: "c" | "python";
  input: string;
  expected: string;
  template: string;
  solusi: string;
}

export type Soal = SoalTeori | SoalPraktik;

export interface Submission extends Siswa {
  id: string;
  soalId: string;
  judul: string;
  bahasa: string;
  kode: string;
  output: string;
  benar: boolean;
  waktu: string;
  feedback: string;
}

export interface ProfilGuru {
  nama: string;
  mapel: string;
  sekolah: string;
  email: string;
  password: string;
  logo: string;
}

export const PROFIL_DEFAULT: ProfilGuru = {
  nama: "Ramdan Ahmad Dijaya, S.Pd.",
  mapel: "Informatika",
  sekolah: "SMA UNGGULAN AL-MIZAN JATIWANGI Majalengka",
  email: "admin@mizan.sch.id",
  password: "admin123",
  logo: "",
};

/* ----------------------------- localStorage ----------------------------- */

export function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("lms-store", { detail: key }));
}

/* --------------------------- Google Spreadsheet -------------------------- */

export function sendToSheet(sheetName: string, payload: Record<string, unknown>) {
  const cfg = read<{ url?: string }>(KEYS.sheet, {});
  const url = cfg.url;
  if (!url) return;
  fetch(url, {
    method: "POST",
    mode: "no-cors",
    body: JSON.stringify({ ...payload, sheet: sheetName }),
  }).catch(() => undefined);
}

/* --------------------------------- Nilai -------------------------------- */

export function predikatOf(n: number): string {
  if (n >= 90) return "Sangat Baik (A)";
  if (n >= 80) return "Baik (B)";
  if (n >= 70) return "Cukup (C)";
  if (n >= 60) return "Perlu Bimbingan (D)";
  return "Belum Tuntas (E)";
}

export function levelOf(xp: number) {
  const level = Math.max(1, Math.floor(xp / 100) + 1);
  return { level, next: level * 100, progress: Math.min(100, ((xp % 100) / 100) * 100) };
}

export function badgesOf(skorTeori: number, skorPraktik: number) {
  return [
    { key: "cageur", nama: "Cageur", desc: "Postur & waktu ngoding sehat", unlocked: skorTeori > 0 || skorPraktik > 0 },
    { key: "bageur", nama: "Bageur", desc: "Tidak copy-paste tanpa paham", unlocked: skorPraktik >= 60 },
    { key: "bener", nama: "Bener", desc: "Kode jujur sesuai logika", unlocked: skorTeori >= 70 },
    { key: "pinter", nama: "Pinter — Jago Logic", desc: "Algoritma efisien & benar", unlocked: skorTeori >= 80 },
    { key: "singer", nama: "Singer — Cepat Ngoding", desc: "Sigap debugging", unlocked: skorPraktik >= 80 },
  ];
}
