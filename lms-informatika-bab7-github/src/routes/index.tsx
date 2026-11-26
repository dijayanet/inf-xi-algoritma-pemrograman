import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Terminal, Braces, Code2, Bug, GraduationCap, ShieldCheck, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KEYS, PROFIL_DEFAULT, read, sendToSheet, write, type Absensi, type ProfilGuru } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Masuk Kelas — LMS Informatika Bab 7 Algoritma & Pemrograman" },
      {
        name: "description",
        content:
          "Login siswa dan guru kelas Informatika X SMA Unggulan Al-Mizan Jatiwangi untuk Bab 7 Algoritma dan Pemrograman.",
      },
      { property: "og:title", content: "Masuk Kelas — LMS Informatika Bab 7" },
      {
        property: "og:description",
        content: "Absensi otomatis, materi lengkap, code editor C & Python, dan sertifikat Junior Coder.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<"siswa" | "guru">("siswa");
  const [nama, setNama] = useState("");
  const [kelas, setKelas] = useState("X-1");
  const [nis, setNis] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  function loginSiswa(e: React.FormEvent) {
    e.preventDefault();
    if (!nama.trim() || !nis.trim()) {
      toast.error("Nama dan NIS wajib diisi");
      return;
    }
    const siswa = { nama: nama.trim(), kelas, nis: nis.trim() };
    const jam = new Date().toLocaleString("id-ID");
    const list = read<Absensi[]>(KEYS.absensi, []);
    const sudah = list.some((a) => a.nis === siswa.nis && new Date(a.ts).toDateString() === new Date().toDateString());
    if (!sudah) {
      write(KEYS.absensi, [...list, { ...siswa, status: "Hadir", jam, ts: Date.now() }]);
      sendToSheet("Absensi_Bab7", { ...siswa, status: "Hadir", jam });
    }
    write(KEYS.siswa, siswa);
    toast.success(`Selamat datang, ${siswa.nama}! Absensi tercatat ${jam}`);
    navigate({ to: "/siswa" });
  }

  function loginGuru(e: React.FormEvent) {
    e.preventDefault();
    const profil = read<ProfilGuru>(KEYS.profil, PROFIL_DEFAULT);
    if (email.trim().toLowerCase() === profil.email.toLowerCase() && pass === profil.password) {
      write(KEYS.guru, { email: profil.email, ts: Date.now() });
      toast.success("Login guru berhasil");
      navigate({ to: "/guru" });
    } else {
      toast.error("Email atau password salah");
    }
  }

  return (
    <main className="min-h-screen bg-grad-terminal px-4 py-8">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2 lg:items-center">
        <section className="text-white">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-mono text-[11px]">
            <Terminal className="size-3.5" /> informatika@al-mizan:~$ bab7
          </span>
          <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
            BAB 7 <span className="text-success">Algoritma</span> &amp; <span className="text-gold">Pemrograman</span>
          </h1>
          <p className="mt-3 max-w-md text-sm text-white/75">
            Kelas X — Informatika. Belajar algoritma, flowchart, bahasa C dan Python langsung dari browser: baca materi,
            tulis kode, tekan Run, lihat hasilnya di terminal.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { i: Code2, t: "Code Editor" },
              { i: Braces, t: "10 Tantangan" },
              { i: Bug, t: "Auto Debug" },
              { i: GraduationCap, t: "Sertifikat" },
            ].map(({ i: I, t }) => (
              <div key={t} className="rounded-2xl bg-white/10 p-3 text-center">
                <I className="mx-auto size-5 text-success" />
                <p className="mt-1 text-[11px] font-semibold">{t}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 font-mono text-[11px] text-white/50">
            Guru: Ramdan Ahmad Dijaya, S.Pd. • SMA Unggulan Al-Mizan Jatiwangi, Majalengka
          </p>
        </section>

        <section className="card-mission bg-card p-6 text-card-foreground">
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1">
            <button
              onClick={() => setTab("siswa")}
              className={`rounded-xl py-2 text-sm font-semibold transition ${tab === "siswa" ? "bg-grad-success text-white" : "text-muted-foreground"}`}
            >
              Siswa
            </button>
            <button
              onClick={() => setTab("guru")}
              className={`rounded-xl py-2 text-sm font-semibold transition ${tab === "guru" ? "bg-grad-terminal text-white" : "text-muted-foreground"}`}
            >
              Guru
            </button>
          </div>

          {tab === "siswa" ? (
            <form onSubmit={loginSiswa} className="space-y-3">
              <div>
                <Label htmlFor="nama">Nama Lengkap</Label>
                <Input id="nama" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama lengkapmu" className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label htmlFor="kelas">Kelas</Label>
                <select
                  id="kelas"
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border bg-background px-3 text-sm"
                >
                  {["X-1", "X-2", "X-3", "X-4", "X-5", "X-6"].map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="nis">NIS</Label>
                <Input id="nis" value={nis} onChange={(e) => setNis(e.target.value)} placeholder="Nomor Induk Siswa" className="mt-1 rounded-xl" />
              </div>
              <Button type="submit" className="w-full rounded-xl bg-grad-success py-6 text-base">
                <LogIn className="mr-2 size-4" /> Masuk &amp; Absen Otomatis
              </Button>
              <p className="text-center text-[11px] text-muted-foreground">
                Absensi tersimpan lokal dan dikirim otomatis ke Google Spreadsheet guru.
              </p>
            </form>
          ) : (
            <form onSubmit={loginGuru} className="space-y-3">
              <div>
                <Label htmlFor="email">Email Guru</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@mizan.sch.id" className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label htmlFor="pass">Password</Label>
                <Input id="pass" type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••••" className="mt-1 rounded-xl" />
              </div>
              <Button type="submit" className="w-full rounded-xl bg-grad-terminal py-6 text-base">
                <ShieldCheck className="mr-2 size-4" /> Masuk Dashboard Guru
              </Button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
