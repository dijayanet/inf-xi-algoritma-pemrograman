import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  Braces,
  Bug,
  Code2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Medal,
  Star,
  Target,
  Terminal,
  Trophy,
  Sparkles,
  Award,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { MateriView } from "@/components/MateriView";
import { CodePlayground } from "@/components/CodePlayground";
import { CP_TP_ATP, MATERI } from "@/lib/materi";
import { SOAL_DEFAULT } from "@/lib/soal";
import { downloadSertifikat } from "@/lib/certificate";
import {
  KEYS,
  PROFIL_DEFAULT,
  badgesOf,
  levelOf,
  predikatOf,
  read,
  sendToSheet,
  write,
  type ProfilGuru,
  type Siswa,
  type Skor,
  type Soal,
  type SoalPraktik,
  type SoalTeori,
  type Submission,
} from "@/lib/store";

export const Route = createFileRoute("/siswa")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Ruang Belajar Siswa — Bab 7 Algoritma dan Pemrograman" },
      {
        name: "description",
        content:
          "Dashboard siswa: materi Bab 7, flowchart interaktif, lab koding C & Python, tantangan LKPD digital, kuis teori, dan sertifikat Junior Coder.",
      },
      { property: "og:title", content: "Ruang Belajar Siswa — Bab 7 Algoritma dan Pemrograman" },
      { property: "og:description", content: "Belajar algoritma dan menulis program C/Python langsung di browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SiswaPage,
});

interface Progres {
  materi: string[];
  praktikBenar: string[];
  skorTeori: number;
  skorPraktik: number;
  xp: number;
}

const PROGRES_KOSONG: Progres = { materi: [], praktikBenar: [], skorTeori: 0, skorPraktik: 0, xp: 0 };

async function pestaKonfeti() {
  const confetti = (await import("canvas-confetti")).default;
  confetti({ particleCount: 120, spread: 75, origin: { y: 0.7 } });
}

type Menu = "dashboard" | "materi" | "lab" | "tantangan" | "kuis" | "cp" | "peringkat" | "sertifikat";

const MENUS: { id: Menu; label: string; icon: typeof Code2 }[] = [
  { id: "dashboard", label: "Misi", icon: LayoutDashboard },
  { id: "materi", label: "Modul", icon: BookOpen },
  { id: "lab", label: "Lab Kode", icon: Terminal },
  { id: "tantangan", label: "Tantangan", icon: Braces },
  { id: "kuis", label: "Kuis Teori", icon: Target },
  { id: "peringkat", label: "Peringkat", icon: Trophy },
  { id: "cp", label: "CP-TP-ATP", icon: Sparkles },
  { id: "sertifikat", label: "Sertifikat", icon: GraduationCap },
];

function SiswaPage() {
  const navigate = useNavigate();
  const [siswa, setSiswa] = useState<Siswa | null>(null);
  const [menu, setMenu] = useState<Menu>("dashboard");
  const [progres, setProgres] = useState<Progres>(PROGRES_KOSONG);
  const [soal, setSoal] = useState<Soal[]>(SOAL_DEFAULT);
  const [labCode, setLabCode] = useState<{ code: string; lang: "c" | "python"; stdin: string }>({
    code: `#include <stdio.h>\n\nint main() {\n    printf("Hello World!\\n");\n    return 0;\n}`,
    lang: "c",
    stdin: "",
  });
  const [labKey, setLabKey] = useState(0);
  const profil = useRef<ProfilGuru>(PROFIL_DEFAULT);

  useEffect(() => {
    const s = read<Siswa | null>(KEYS.siswa, null);
    if (!s) {
      navigate({ to: "/" });
      return;
    }
    setSiswa(s);
    profil.current = read<ProfilGuru>(KEYS.profil, PROFIL_DEFAULT);
    setSoal(read<Soal[]>(KEYS.soal, SOAL_DEFAULT));
    setProgres(read<Record<string, Progres>>(KEYS.progress, {})[s.nis] ?? PROGRES_KOSONG);
  }, [navigate]);

  function simpanProgres(p: Progres) {
    if (!siswa) return;
    setProgres(p);
    const all = read<Record<string, Progres>>(KEYS.progress, {});
    all[siswa.nis] = p;
    write(KEYS.progress, all);
  }

  const teori = useMemo(() => soal.filter((s): s is SoalTeori => s.tipe === "teori"), [soal]);
  const praktik = useMemo(() => soal.filter((s): s is SoalPraktik => s.tipe === "praktik"), [soal]);

  function simpanSkor(skorTeori: number, skorPraktik: number) {
    if (!siswa) return;
    const rata2 = Math.round((skorTeori + skorPraktik) / 2);
    const predikat = predikatOf(rata2);
    const rec: Skor = {
      ...siswa,
      skor_teori: skorTeori,
      skor_praktik: skorPraktik,
      rata2,
      predikat,
      materi: "BAB 7 Algoritma & Pemrograman",
      jam: new Date().toLocaleString("id-ID"),
    };
    const list = read<Skor[]>(KEYS.skor, []).filter((s) => s.nis !== siswa.nis);
    write(KEYS.skor, [...list, rec]);
    sendToSheet("Skor_Bab7", {
      nama: rec.nama,
      kelas: rec.kelas,
      nis: rec.nis,
      skor_teori: skorTeori,
      skor_praktik: skorPraktik,
      rata2,
      predikat,
      materi: "BAB 7 Algoritma & Pemrograman",
    });
  }

  function bukaLab(code: string, lang: "c" | "python", stdin: string) {
    setLabCode({ code, lang, stdin });
    setLabKey((k) => k + 1);
    setMenu("lab");
    toast.success("Kode dimuat ke Lab Kode. Tekan Run untuk menjalankan.");
  }

  if (!siswa) return null;

  const { level, progress } = levelOf(progres.xp);
  const badges = badgesOf(progres.skorTeori, progres.skorPraktik);

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-30 bg-grad-terminal px-4 py-3 text-white shadow-lg">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-white/10">
            <Code2 className="size-5 text-success" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base leading-tight">{siswa.nama}</p>
            <p className="font-mono text-[11px] text-white/60">
              {siswa.kelas} • NIS {siswa.nis} • Level {level}
            </p>
          </div>
          <button
            onClick={() => {
              write(KEYS.siswa, null);
              navigate({ to: "/" });
            }}
            className="rounded-xl bg-white/10 p-2 hover:bg-white/20"
            aria-label="Keluar"
          >
            <LogOut className="size-4" />
          </button>
        </div>
        <div className="mx-auto mt-2 flex max-w-5xl items-center gap-2">
          <Progress value={progress} className="h-2 bg-white/15" />
          <span className="font-mono text-[10px] text-white/70">{progres.xp} XP</span>
        </div>
      </header>

      <nav className="sticky top-[74px] z-20 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-3 py-2">
          {MENUS.map((m) => (
            <button
              key={m.id}
              onClick={() => setMenu(m.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                menu === m.id ? "bg-grad-success text-white" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <m.icon className="size-4" /> {m.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-5">
        {menu === "dashboard" && (
          <Dashboard
            progres={progres}
            teoriTotal={teori.length}
            praktikTotal={praktik.length}
            badges={badges}
            onGo={setMenu}
          />
        )}

        {menu === "materi" && (
          <div className="space-y-8">
            {MATERI.map((m) => (
              <div key={m.id} className="space-y-4">
                <MateriView m={m} onTry={bukaLab} />
                <Button
                  variant="outline"
                  className="w-full rounded-xl"
                  onClick={() => {
                    if (progres.materi.includes(m.id)) return;
                    simpanProgres({ ...progres, materi: [...progres.materi, m.id], xp: progres.xp + 20 });
                    void pestaKonfeti();
                    toast.success(`Sub-materi ${m.bagian} selesai! +20 XP`);
                  }}
                  disabled={progres.materi.includes(m.id)}
                >
                  {progres.materi.includes(m.id) ? "✔ Sudah dibaca" : `Tandai selesai membaca bagian ${m.bagian}`}
                </Button>
              </div>
            ))}
          </div>
        )}

        {menu === "lab" && (
          <section className="space-y-3">
            <SectionHead
              icon={Terminal}
              judul="Lab Kode Bebas"
              desc="Tulis kode C atau Python, jalankan, dan lihat hasilnya di terminal."
            />
            <div className="flex gap-2">
              {(["c", "python"] as const).map((l) => (
                <Button
                  key={l}
                  variant={labCode.lang === l ? "default" : "outline"}
                  className="rounded-xl"
                  onClick={() => {
                    setLabCode({
                      lang: l,
                      stdin: "",
                      code:
                        l === "c"
                          ? `#include <stdio.h>\n\nint main() {\n    printf("Hello World!\\n");\n    return 0;\n}`
                          : `print("Hello World!")`,
                    });
                    setLabKey((k) => k + 1);
                  }}
                >
                  {l === "c" ? "Bahasa C" : "Python"}
                </Button>
              ))}
            </div>
            <CodePlayground
              key={labKey}
              initialCode={labCode.code}
              language={labCode.lang}
              stdin={labCode.stdin}
              height={340}
            />
          </section>
        )}

        {menu === "tantangan" && (
          <Tantangan
            soal={praktik}
            siswa={siswa}
            progres={progres}
            onBenar={(id, kode, out) => {
              const sub: Submission = {
                ...siswa,
                id: `${siswa.nis}-${id}-${Date.now()}`,
                soalId: id,
                judul: praktik.find((p) => p.id === id)?.judul ?? id,
                bahasa: praktik.find((p) => p.id === id)?.bahasa ?? "c",
                kode,
                output: out,
                benar: true,
                waktu: new Date().toLocaleString("id-ID"),
                feedback: "",
              };
              write(KEYS.submission, [...read<Submission[]>(KEYS.submission, []), sub]);
              sendToSheet("Kode_Bab7", { nama: sub.nama, kelas: sub.kelas, nis: sub.nis, soal: sub.judul, bahasa: sub.bahasa, benar: "Benar", kode: sub.kode, output: sub.output, jam: sub.waktu });
              if (progres.praktikBenar.includes(id)) return;
              const benarBaru = [...progres.praktikBenar, id];
              const skorPraktik = Math.round((benarBaru.length / Math.max(1, praktik.length)) * 100);
              const p = { ...progres, praktikBenar: benarBaru, skorPraktik, xp: progres.xp + 30 };
              simpanProgres(p);
              simpanSkor(p.skorTeori, skorPraktik);
              void pestaKonfeti();
              toast.success("Jawaban benar! +30 XP");
            }}
            onSalah={(id, kode, out) => {
              const sub: Submission = {
                ...siswa,
                id: `${siswa.nis}-${id}-${Date.now()}`,
                soalId: id,
                judul: praktik.find((p) => p.id === id)?.judul ?? id,
                bahasa: praktik.find((p) => p.id === id)?.bahasa ?? "c",
                kode,
                output: out,
                benar: false,
                waktu: new Date().toLocaleString("id-ID"),
                feedback: "",
              };
              write(KEYS.submission, [...read<Submission[]>(KEYS.submission, []), sub]);
              sendToSheet("Kode_Bab7", { nama: sub.nama, kelas: sub.kelas, nis: sub.nis, soal: sub.judul, bahasa: sub.bahasa, benar: "Salah", kode: sub.kode, output: sub.output, jam: sub.waktu });
            }}
          />
        )}

        {menu === "kuis" && (
          <Kuis
            soal={teori}
            onSelesai={(skor) => {
              const p = { ...progres, skorTeori: skor, xp: progres.xp + Math.round(skor / 2) };
              simpanProgres(p);
              simpanSkor(skor, p.skorPraktik);
              void pestaKonfeti();
            }}
          />
        )}

        {menu === "peringkat" && <Leaderboard nisAktif={siswa.nis} />}

        {menu === "cp" && <CPTPATP />}

        {menu === "sertifikat" && (
          <Sertifikat siswa={siswa} progres={progres} profil={profil.current} badges={badges} />
        )}
      </main>
    </div>
  );
}

function SectionHead({ icon: I, judul, desc }: { icon: typeof Code2; judul: string; desc: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-grad-code text-white">
        <I className="size-5" />
      </div>
      <div>
        <h2 className="font-display text-xl leading-tight">{judul}</h2>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

function Dashboard({
  progres,
  teoriTotal,
  praktikTotal,
  badges,
  onGo,
}: {
  progres: Progres;
  teoriTotal: number;
  praktikTotal: number;
  badges: { nama: string; desc: string; unlocked: boolean }[];
  onGo: (m: Menu) => void;
}) {
  const misi = [
    {
      grad: "bg-grad-terminal",
      icon: BookOpen,
      judul: "Baca Modul Bab 7",
      sub: `${progres.materi.length}/${MATERI.length} sub-materi selesai`,
      go: "materi" as Menu,
    },
    {
      grad: "bg-grad-code",
      icon: Terminal,
      judul: "Lab Kode C & Python",
      sub: "Coba semua contoh program dari buku",
      go: "lab" as Menu,
    },
    {
      grad: "bg-grad-debug",
      icon: Bug,
      judul: "Tantangan Koding",
      sub: `${progres.praktikBenar.length}/${praktikTotal} soal HOTS tuntas`,
      go: "tantangan" as Menu,
    },
    {
      grad: "bg-grad-success",
      icon: Target,
      judul: "Kuis Teori",
      sub: `${teoriTotal} soal • skor ${progres.skorTeori}`,
      go: "kuis" as Menu,
    },
  ];

  const bintang = Math.round(((progres.skorTeori + progres.skorPraktik) / 200) * 5);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {misi.map((m) => (
          <button
            key={m.judul}
            onClick={() => onGo(m.go)}
            className={`card-mission ${m.grad} p-5 text-left transition hover:scale-[1.02]`}
          >
            <m.icon className="size-6" />
            <p className="mt-3 font-display text-lg leading-tight">{m.judul}</p>
            <p className="mt-1 text-xs opacity-80">{m.sub}</p>
          </button>
        ))}
      </div>

      <div className="rounded-3xl border bg-card p-5">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg">Progress Bintang</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className={`size-5 ${s <= bintang ? "fill-gold text-gold" : "text-muted-foreground/40"}`} />
            ))}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          {[
            ["Skor Teori", progres.skorTeori],
            ["Skor Praktik", progres.skorPraktik],
            ["Total XP", progres.xp],
          ].map(([l, v]) => (
            <div key={String(l)} className="rounded-2xl bg-muted p-3">
              <p className="font-display text-2xl">{v}</p>
              <p className="text-[11px] text-muted-foreground">{l}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border bg-card p-5">
        <p className="font-display text-lg">Lencana Pancawaluya</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {badges.map((b) => (
            <div
              key={b.nama}
              className={`flex items-center gap-3 rounded-2xl p-3 ${b.unlocked ? "bg-grad-gold text-primary" : "bg-muted text-muted-foreground"}`}
            >
              <Medal className="size-5 shrink-0" />
              <div>
                <p className="text-sm font-bold">{b.nama}</p>
                <p className="text-[11px] opacity-80">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Tantangan({
  soal,
  progres,
  onBenar,
  onSalah,
}: {
  soal: SoalPraktik[];
  siswa: Siswa;
  progres: Progres;
  onBenar: (id: string, kode: string, out: string) => void;
  onSalah: (id: string, kode: string, out: string) => void;
}) {
  const [buka, setBuka] = useState<string | null>(soal[0]?.id ?? null);

  return (
    <section className="space-y-3">
      <SectionHead
        icon={Braces}
        judul="Tantangan Koding (LKPD Digital)"
        desc="Lengkapi kode rumpang, jalankan, lalu tekan Cek Jawaban. Sistem menilai otomatis dari output program."
      />
      {soal.map((s, i) => {
        const selesai = progres.praktikBenar.includes(s.id);
        return (
          <div key={s.id} className="overflow-hidden rounded-3xl border bg-card">
            <button
              onClick={() => setBuka(buka === s.id ? null : s.id)}
              className="flex w-full items-center gap-3 p-4 text-left"
            >
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white ${selesai ? "bg-grad-success" : "bg-grad-terminal"}`}
              >
                {selesai ? "✔" : i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{s.judul}</span>
                <span className="block truncate text-[11px] text-muted-foreground">{s.deskripsi}</span>
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] uppercase">{s.bahasa}</span>
            </button>
            {buka === s.id && (
              <div className="space-y-3 border-t p-4">
                <p className="rounded-2xl bg-muted p-3 text-xs">{s.deskripsi}</p>
                <CodePlayground
                  initialCode={s.template}
                  language={s.bahasa}
                  stdin={s.input}
                  expected={s.expected}
                  solusi={s.solusi}
                  showCheck
                  onCorrect={(kode, out) => onBenar(s.id, kode, out)}
                  onAttempt={(kode, out, benar) => {
                    if (!benar) onSalah(s.id, kode, out);
                  }}
                />
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

function Kuis({ soal, onSelesai }: { soal: SoalTeori[]; onSelesai: (skor: number) => void }) {
  const [jawaban, setJawaban] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const benar = soal.filter((s) => jawaban[s.id] === s.jawaban).length;
  const skor = soal.length ? Math.round((benar / soal.length) * 100) : 0;

  return (
    <section className="space-y-3">
      <SectionHead icon={Target} judul="Kuis Teori Bab 7" desc={`${soal.length} soal pilihan ganda. Jawab semua lalu kirim.`} />
      {soal.map((s, i) => (
        <div key={s.id} className="rounded-3xl border bg-card p-4">
          <p className="text-sm font-semibold">
            {i + 1}. {s.pertanyaan}
          </p>
          <div className="mt-3 space-y-2">
            {s.opsi.map((o, j) => {
              const dipilih = jawaban[s.id] === j;
              const kunci = submitted && j === s.jawaban;
              const salah = submitted && dipilih && j !== s.jawaban;
              return (
                <button
                  key={j}
                  disabled={submitted}
                  onClick={() => setJawaban({ ...jawaban, [s.id]: j })}
                  className={`flex w-full items-center gap-2 rounded-xl border p-3 text-left text-xs transition ${
                    kunci
                      ? "border-success bg-success/15"
                      : salah
                        ? "border-destructive bg-destructive/10"
                        : dipilih
                          ? "border-code bg-code/10"
                          : "hover:bg-muted"
                  }`}
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted font-bold">
                    {String.fromCharCode(65 + j)}
                  </span>
                  {o}
                </button>
              );
            })}
          </div>
          {submitted && (
            <p className="mt-3 rounded-2xl bg-muted p-3 text-[11px]">
              <span className="font-bold">Pembahasan: </span>
              {s.pembahasan}
            </p>
          )}
        </div>
      ))}

      {!submitted ? (
        <Button
          className="w-full rounded-xl bg-grad-success py-6"
          onClick={() => {
            if (Object.keys(jawaban).length < soal.length) {
              toast.error("Masih ada soal yang belum dijawab");
              return;
            }
            setSubmitted(true);
            onSelesai(Math.round((soal.filter((s) => jawaban[s.id] === s.jawaban).length / soal.length) * 100));
            toast.success("Kuis dikirim!");
          }}
        >
          Kirim Jawaban
        </Button>
      ) : (
        <div className="card-mission bg-grad-gold p-6 text-center text-primary">
          <Award className="mx-auto size-8" />
          <p className="mt-2 font-display text-3xl">{skor}</p>
          <p className="text-sm">
            Benar {benar} dari {soal.length} soal • {predikatOf(skor)}
          </p>
        </div>
      )}
    </section>
  );
}

function Leaderboard({ nisAktif }: { nisAktif: string }) {
  const [data, setData] = useState<Skor[]>([]);
  useEffect(() => setData(read<Skor[]>(KEYS.skor, [])), []);
  const top = [...data].sort((a, b) => b.rata2 - a.rata2 || b.skor_praktik - a.skor_praktik).slice(0, 5);

  return (
    <section className="space-y-3">
      <SectionHead icon={Trophy} judul="Top 5 Coder Tercepat Bab 7" desc="Peringkat berdasarkan nilai akhir dan skor praktik." />
      {top.length === 0 && <p className="rounded-3xl border bg-card p-6 text-center text-sm text-muted-foreground">Belum ada skor yang tercatat.</p>}
      {top.map((s, i) => (
        <div
          key={s.nis}
          className={`flex items-center gap-3 rounded-3xl p-4 ${i === 0 ? "bg-grad-gold text-primary" : s.nis === nisAktif ? "bg-grad-code text-white" : "border bg-card"}`}
        >
          <span className="font-display text-2xl">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{s.nama}</p>
            <p className="text-[11px] opacity-75">
              {s.kelas} • Teori {s.skor_teori} • Praktik {s.skor_praktik}
            </p>
          </div>
          <span className="font-display text-xl">{s.rata2}</span>
        </div>
      ))}
    </section>
  );
}

function CPTPATP() {
  return (
    <section className="space-y-4">
      <SectionHead icon={Sparkles} judul="CP • TP • ATP Bab 7" desc="Deep Learning: Berkesadaran, Bermakna, Menggembirakan." />
      <div className="rounded-3xl border bg-card p-5">
        <p className="text-sm font-bold">Capaian Pembelajaran (CP)</p>
        <p className="mt-2 text-sm text-muted-foreground">{CP_TP_ATP.cp}</p>
      </div>
      <div className="rounded-3xl border bg-card p-5">
        <p className="text-sm font-bold">Tujuan Pembelajaran (TP)</p>
        <ul className="mt-2 space-y-2">
          {CP_TP_ATP.tp.map((t, i) => (
            <li key={i} className="flex gap-2 text-sm text-muted-foreground">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-success" />
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-3xl border bg-card p-5">
        <p className="text-sm font-bold">Alur Tujuan Pembelajaran (ATP)</p>
        <div className="mt-3 space-y-2">
          {CP_TP_ATP.atp.map((a) => (
            <div key={a.pekan} className="rounded-2xl bg-muted p-3">
              <p className="text-xs font-bold">{a.pekan}</p>
              <p className="text-xs text-muted-foreground">{a.isi}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {CP_TP_ATP.deepLearning.map((d) => (
          <div key={d.nama} className="card-mission bg-grad-code p-4">
            <p className="font-display text-base">{d.nama}</p>
            <p className="mt-1 text-xs opacity-85">{d.isi}</p>
          </div>
        ))}
      </div>
      <div className="rounded-3xl border bg-card p-5">
        <p className="text-sm font-bold">Pemetaan Pancawaluya pada Bab 7</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {CP_TP_ATP.pancawaluya.map((p) => (
            <div key={p.nama} className="rounded-2xl bg-muted p-3">
              <p className="text-xs font-bold">{p.nama}</p>
              <p className="text-xs text-muted-foreground">{p.isi}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Sertifikat({
  siswa,
  progres,
  profil,
  badges,
}: {
  siswa: Siswa;
  progres: Progres;
  profil: ProfilGuru;
  badges: { nama: string; unlocked: boolean }[];
}) {
  const rata2 = Math.round((progres.skorTeori + progres.skorPraktik) / 2);
  const siap = progres.skorTeori > 0 && progres.skorPraktik > 0;

  return (
    <section className="space-y-4">
      <SectionHead icon={GraduationCap} judul="Sertifikat Junior Coder" desc="Terbit setelah kuis teori dan tantangan praktik dikerjakan." />
      <div className="card-mission bg-grad-terminal p-6 text-center">
        <Award className="mx-auto size-10 text-gold" />
        <p className="mt-3 font-display text-2xl">{siswa.nama}</p>
        <p className="text-xs opacity-75">
          {siswa.kelas} • NIS {siswa.nis}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            ["Teori", progres.skorTeori],
            ["Praktik", progres.skorPraktik],
            ["Akhir", rata2],
          ].map(([l, v]) => (
            <div key={String(l)} className="rounded-2xl bg-white/10 p-3">
              <p className="font-display text-xl">{v}</p>
              <p className="text-[10px] opacity-70">{l}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-gold">{predikatOf(rata2)}</p>
      </div>
      <Button
        disabled={!siap}
        className="w-full rounded-xl bg-grad-gold py-6 text-base text-primary"
        onClick={() =>
          void downloadSertifikat({
            ...siswa,
            skorTeori: progres.skorTeori,
            skorPraktik: progres.skorPraktik,
            rata2,
            predikat: predikatOf(rata2),
            pancawaluya: badges.filter((b) => b.unlocked).map((b) => b.nama),
            profil,
          })
        }
      >
        <GraduationCap className="mr-2 size-5" /> Unduh Sertifikat PDF
      </Button>
      {!siap && (
        <p className="text-center text-xs text-muted-foreground">
          Selesaikan Kuis Teori dan minimal satu Tantangan Koding untuk membuka sertifikat.
        </p>
      )}
    </section>
  );
}
