import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import type { ProfilGuru, Siswa } from "./store";

interface CertData extends Siswa {
  skorTeori: number;
  skorPraktik: number;
  rata2: number;
  predikat: string;
  pancawaluya: string[];
  profil: ProfilGuru;
}

export async function downloadSertifikat(d: CertData) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const W = 297;
  const tanggal = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, W, 210, "F");
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(8, 8, W - 16, 194, 4, 4, "F");
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(1.2);
  doc.roundedRect(13, 13, W - 26, 184, 3, 3, "S");
  doc.setFillColor(22, 163, 74);
  doc.rect(13, 13, W - 26, 4, "F");

  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(d.profil.sekolah.toUpperCase(), W / 2, 30, { align: "center" });
  doc.setFontSize(28);
  doc.setTextColor(22, 163, 74);
  doc.text("SERTIFIKAT JUNIOR CODER", W / 2, 46, { align: "center" });
  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.text("BAB 7 — ALGORITMA DAN PEMROGRAMAN", W / 2, 56, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Diberikan kepada:", W / 2, 72, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text(d.nama, W / 2, 85, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`Kelas ${d.kelas}  •  NIS ${d.nis}`, W / 2, 94, { align: "center" });

  doc.setFontSize(10);
  doc.text(
    "atas ketuntasan pembelajaran Informatika Bab 7 Algoritma dan Pemrograman (bahasa C & Python)",
    W / 2,
    104,
    { align: "center" },
  );

  const boxY = 112;
  const items: [string, string][] = [
    ["Skor Teori", String(d.skorTeori)],
    ["Skor Praktik", String(d.skorPraktik)],
    ["Nilai Akhir", String(d.rata2)],
    ["Predikat", d.predikat],
  ];
  items.forEach(([label, val], i) => {
    const x = 40 + i * 55;
    doc.setDrawColor(212, 175, 55);
    doc.roundedRect(x, boxY, 48, 20, 2, 2, "S");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(label, x + 24, boxY + 7, { align: "center" });
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text(val, x + 24, boxY + 15, { align: "center" });
    doc.setFont("helvetica", "normal");
  });

  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text(`Lencana Pancawaluya: ${d.pancawaluya.join(" • ") || "-"}`, W / 2, 142, { align: "center" });

  const qr = await QRCode.toDataURL(
    `Sertifikat BAB 7 | ${d.nama} | ${d.kelas} | NIS ${d.nis} | Nilai ${d.rata2} (${d.predikat}) | ${d.profil.sekolah} | ${tanggal}`,
    { margin: 1, width: 200 },
  );
  doc.addImage(qr, "PNG", 30, 148, 28, 28);
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text("Pindai untuk verifikasi", 44, 180, { align: "center" });

  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text(`Majalengka, ${tanggal}`, 230, 152, { align: "center" });
  doc.text("Guru Mata Pelajaran Informatika", 230, 158, { align: "center" });
  doc.setFont("courier", "italic");
  doc.setFontSize(13);
  doc.setTextColor(22, 163, 74);
  doc.text(d.profil.nama, 230, 172, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text(d.profil.nama, 230, 180, { align: "center" });
  doc.setLineWidth(0.3);
  doc.line(200, 176, 260, 176);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text("Ditandatangani secara digital melalui LMS Informatika", 230, 185, { align: "center" });

  doc.save(`Sertifikat-Bab7-${d.nama.replace(/\s+/g, "_")}.pdf`);
}
