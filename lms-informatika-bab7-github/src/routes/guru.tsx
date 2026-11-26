import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Braces,
  Bug,
  ClipboardList,
  Code2,
  Database,
  FileSpreadsheet,
  LogOut,
  Menu as MenuIcon,
  Printer,
  RefreshCcw,
  Settings,
  Terminal,
  Trash2,
  Users,
  Plus,
  Save,
  X,
  BarChart3,
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CodePlayground } from "@/components/CodePlayground";
import { SOAL_DEFAULT } from "@/lib/soal";
import {
  KEYS,
  PROFIL_DEFAULT,
  read,
  write,
  type Absensi,
  type ProfilGuru,
  type Skor,
  type Soal,
  type SoalPraktik,
  type SoalTeori,
  type Submission,
} from "@/lib/store";

export const Route = createFileRoute("/guru")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Dashboard Guru — LMS Informatika Bab 7" },
      {
        name: "description",
        content:
          "Kelola absensi, skor, soal teori & praktik koding, submission kode siswa, dan integrasi Google Spreadsheet Bab 7.",
      },
      { property: "og:title", content: "Dashboard Guru — LMS Informatika Bab 7" },
      { property: "og:description", content: "Rekap nilai, kelola soal koding, dan playground kode untuk guru." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GuruPage,
});

type Tab = "rekap" | "soal" | "tugas" | "absensi" | "skor" | "playground" | "profil" | "reset";

const NAV: { id: Tab; label: string; icon: typeof Code2 }[] = [
  { id: "rekap", label: "Rekap Siswa", icon: BarChart3 },
  { id: "soal", label: "Kelola Soal", icon: ClipboardList },
  { id: "tugas", label: "Kelola Tugas Koding", icon: Braces },
  { id: "absensi", label: "Kelola Absensi", icon: Users },
  { id: "skor", label: "Kelola Skor", icon: Database },
  { id: "playground", label: "Playground Kode", icon: Terminal },
  { id: "profil", label: "Profil & Spreadsheet", icon: Settings },
  { id: "reset", label: "Reset Sistem", icon: RefreshCcw },
];

function GuruPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("rekap");
  const [openNav, setOpenNav] = useState(false);
  const [absensi, setAbsensi] = useState<Absensi[]>([]);
  const [skor, setSkor] = useState<Skor[]>([]);
  const [soal, setSoal] = useState<Soal[]>(SOAL_DEFAULT);
  const [subs, setSubs] = useState<Submission[]>([]);
  const [profil, setProfil] = useState<ProfilGuru>(PROFIL_DEFAULT);
  const [sheetUrl, setSheetUrl] = useState("");
  const [ready, setReady] = useState(false);

  function muat() {
    setAbsensi(read<Absensi[]>(KEYS.absensi, []));
    setSkor(read<Skor[]>(KEYS.skor, []));
    setSoal(read<Soal[]>(KEYS.soal, SOAL_DEFAULT));
    setSubs(read<Submission[]>(KEYS.submission, []));
    setProfil(read<ProfilGuru>(KEYS.profil, PROFIL_DEFAULT));
    setSheetUrl(read<{ url?: string }>(KEYS.sheet, {}).url ?? "");
  }

  useEffect(() => {
    const g = read<{ email: string } | null>(KEYS.guru, null);
    if (!g) {
      navigate({ to: "/" });
      return;
    }
    muat();
    setReady(true);
  }, [navigate]);

  if (!ready) return null;

  return (
    <div className="flex min-h-screen w-full bg-background">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 bg-sidebar p-4 text-sidebar-foreground transition-transform lg:static lg:translate-x-0 ${
          openNav ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center gap-3">
          {profil.logo ? (
            <img src={profil.logo} alt="Logo sekolah" className="size-10 rounded-2xl object-cover" />
          ) : (
            <div className="flex size-10 items-center justify-center rounded-2xl bg-sidebar-primary">
              <Code2 className="size-5 text-sidebar-primary-foreground" />
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate font-display text-sm">Dashboard Guru</p>
            <p className="truncate font-mono text-[10px] text-sidebar-foreground/60">BAB 7 • Informatika</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setOpenNav(false)} aria-label="Tutup menu">
            <X className="size-4" />
          </button>
        </div>
        <nav className="space-y-1">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => {
                setTab(n.id);
                setOpenNav(false);
              }}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                tab === n.id
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent"
              }`}
            >
              <n.icon className="size-4" /> {n.label}
            </button>
          ))}
          <button
            onClick={() => {
              write(KEYS.guru, null);
              navigate({ to: "/" });
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-destructive hover:bg-sidebar-accent"
          >
            <LogOut className="size-4" /> Logout
          </button>
        </nav>
        <div className="mt-6 rounded-2xl bg-sidebar-accent p-3">
          <p className="text-[11px] font-bold">{profil.nama}</p>
          <p className="text-[10px] text-sidebar-foreground/60">{profil.sekolah}</p>
        </div>
      </aside>

      {openNav && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpenNav(false)} />}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b bg-card px-4 py-3 lg:hidden">
          <button onClick={() => setOpenNav(true)} aria-label="Buka menu">
            <MenuIcon className="size-5" />
          </button>
          <p className="font-display text-base">{NAV.find((n) => n.id === tab)?.label}</p>
        </header>

        <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
          {tab === "rekap" && <Rekap absensi={absensi} skor={skor} />}
          {tab === "soal" && <KelolaSoal soal={soal} onChange={(s) => { write(KEYS.soal, s); setSoal(s); }} />}
          {tab === "tugas" && (
            <KelolaTugas
              subs={subs}
              onChange={(s) => {
                write(KEYS.submission, s);
                setSubs(s);
              }}
            />
          )}
          {tab === "absensi" && (
            <KelolaAbsensi
              absensi={absensi}
              onChange={(a) => {
                write(KEYS.absensi, a);
                setAbsensi(a);
              }}
            />
          )}
          {tab === "skor" && (
            <KelolaSkor
              skor={skor}
              onChange={(s) => {
                write(KEYS.skor, s);
                setSkor(s);
              }}
            />
          )}
          {tab === "playground" && (
            <section className="space-y-3">
              <Head judul="Playground Kode" desc="Uji coba soal sebelum diberikan ke siswa." icon={Terminal} />
              <CodePlayground
                initialCode={`#include <stdio.h>\n\nint main() {\n    int i;\n    for (i = 1; i <= 5; i++) {\n        printf("Baris %d\\n", i);\n    }\n    return 0;\n}`}
                language="c"
                height={340}
              />
            </section>
          )}
          {tab === "profil" && (
            <Pengaturan
              profil={profil}
              sheetUrl={sheetUrl}
              onSave={(p, url) => {
                write(KEYS.profil, p);
                write(KEYS.sheet, { url });
                setProfil(p);
                setSheetUrl(url);
                toast.success("Pengaturan tersimpan");
              }}
            />
          )}
          {tab === "reset" && <Reset onDone={muat} />}
        </main>
      </div>
    </div>
  );
}

function Head({ judul, desc, icon: I }: { judul: string; desc: string; icon: typeof Code2 }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-grad-terminal text-white">
        <I className="size-5" />
      </div>
      <div>
        <h1 className="font-display text-xl leading-tight">{judul}</h1>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

function Rekap({ absensi, skor }: { absensi: Absensi[]; skor: Skor[] }) {
  const rows = useMemo(() => {
    const nisSet = new Set([...absensi.map((a) => a.nis), ...skor.map((s) => s.nis)]);
    return [...nisSet].map((nis) => {
      const a = absensi.find((x) => x.nis === nis);
      const s = skor.find((x) => x.nis === nis);
      return {
        nama: a?.nama ?? s?.nama ?? "-",
        kelas: a?.kelas ?? s?.kelas ?? "-",
        nis,
        absensi: a ? a.status : "Belum absen",
        jam: a?.jam ?? "-",
        teori: s?.skor_teori ?? 0,
        praktik: s?.skor_praktik ?? 0,
        rata2: s?.rata2 ?? 0,
        predikat: s?.predikat ?? "-",
      };
    });
  }, [absensi, skor]);

  const chart = rows.map((r) => ({ nama: r.nama.split(" ")[0], Teori: r.teori, Praktik: r.praktik }));

  function exportExcel() {
    const ws = XLSX.utils.json_to_sheet(
      rows.map((r) => ({
        Nama: r.nama,
        Kelas: r.kelas,
        NIS: r.nis,
        Absensi: r.absensi,
        "Jam Masuk": r.jam,
        "Skor Teori": r.teori,
        "Skor Praktik": r.praktik,
        "Rata-rata Bab 7": r.rata2,
        Predikat: r.predikat,
      })),
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Rekap_Bab7");
    XLSX.writeFile(wb, "Rekap-Bab7-Algoritma-Pemrograman.xlsx");
    toast.success("File Excel diunduh");
  }

  return (
    <section className="space-y-4">
      <Head judul="Rekap Siswa Bab 7" desc="Absensi, skor teori, skor praktik koding, dan predikat." icon={BarChart3} />
      <div className="flex flex-wrap gap-2">
        <Button onClick={exportExcel} className="rounded-xl bg-grad-success">
          <FileSpreadsheet className="mr-1 size-4" /> Ekspor Excel
        </Button>
        <Button variant="outline" className="rounded-xl" onClick={() => window.print()}>
          <Printer className="mr-1 size-4" /> Cetak PDF
        </Button>
      </div>

      {chart.length > 0 && (
        <div className="h-56 rounded-3xl border bg-card p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="nama" fontSize={10} />
              <YAxis domain={[0, 100]} fontSize={10} />
              <Tooltip />
              <Bar dataKey="Teori" fill="#1E293B" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Praktik" fill="#16A34A" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="overflow-x-auto rounded-3xl border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="bg-terminal text-terminal-foreground">
            <tr>
              {["Nama", "Kelas", "Absensi", "Jam Masuk", "Teori", "Praktik", "Rata-rata", "Predikat"].map((h) => (
                <th key={h} className="whitespace-nowrap px-3 py-2">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-muted-foreground">
                  Belum ada data siswa.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.nis} className="border-t">
                <td className="px-3 py-2 font-semibold">{r.nama}</td>
                <td className="px-3 py-2">{r.kelas}</td>
                <td className="px-3 py-2">{r.absensi}</td>
                <td className="whitespace-nowrap px-3 py-2">{r.jam}</td>
                <td className="px-3 py-2">{r.teori}</td>
                <td className="px-3 py-2">{r.praktik}</td>
                <td className="px-3 py-2 font-bold">{r.rata2}</td>
                <td className="px-3 py-2">{r.predikat}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function KelolaSoal({ soal, onChange }: { soal: Soal[]; onChange: (s: Soal[]) => void }) {
  const [form, setForm] = useState<"teori" | "praktik" | null>(null);
  const [edit, setEdit] = useState<Soal | null>(null);

  const kosongTeori: SoalTeori = {
    id: `T${Date.now()}`,
    tipe: "teori",
    pertanyaan: "",
    opsi: ["", "", "", ""],
    jawaban: 0,
    pembahasan: "",
  };
  const kosongPraktik: SoalPraktik = {
    id: `P${Date.now()}`,
    tipe: "praktik",
    judul: "",
    deskripsi: "",
    bahasa: "c",
    input: "",
    expected: "",
    template: "#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}",
    solusi: "",
  };

  function simpan(s: Soal) {
    const ada = soal.some((x) => x.id === s.id);
    onChange(ada ? soal.map((x) => (x.id === s.id ? s : x)) : [...soal, s]);
    setEdit(null);
    setForm(null);
    toast.success("Soal tersimpan");
  }

  return (
    <section className="space-y-4">
      <Head judul="Kelola Soal Bab 7" desc="Soal teori (pilihan ganda) dan soal praktik koding." icon={ClipboardList} />
      <div className="flex flex-wrap gap-2">
        <Button className="rounded-xl bg-grad-terminal" onClick={() => { setEdit(kosongTeori); setForm("teori"); }}>
          <Plus className="mr-1 size-4" /> Tambah Soal Teori
        </Button>
        <Button className="rounded-xl bg-grad-code" onClick={() => { setEdit(kosongPraktik); setForm("praktik"); }}>
          <Plus className="mr-1 size-4" /> Tambah Soal Praktik
        </Button>
      </div>

      {edit && form === "teori" && edit.tipe === "teori" && (
        <FormTeori nilai={edit} onBatal={() => { setEdit(null); setForm(null); }} onSimpan={simpan} />
      )}
      {edit && form === "praktik" && edit.tipe === "praktik" && (
        <FormPraktik nilai={edit} onBatal={() => { setEdit(null); setForm(null); }} onSimpan={simpan} />
      )}

      <div className="space-y-2">
        {soal.map((s) => (
          <div key={s.id} className="flex items-start gap-3 rounded-2xl border bg-card p-3">
            <span
              className={`rounded-lg px-2 py-1 font-mono text-[10px] font-bold text-white ${s.tipe === "teori" ? "bg-terminal" : "bg-success"}`}
            >
              {s.tipe === "teori" ? "TEORI" : "PRAKTIK"}
            </span>
            <p className="min-w-0 flex-1 text-xs">{s.tipe === "teori" ? s.pertanyaan : `${s.judul} — ${s.deskripsi}`}</p>
            <div className="flex shrink-0 gap-1">
              <Button
                size="sm"
                variant="outline"
                className="rounded-lg"
                onClick={() => {
                  setEdit(s);
                  setForm(s.tipe);
                }}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="rounded-lg"
                onClick={() => {
                  onChange(soal.filter((x) => x.id !== s.id));
                  toast.success("Soal dihapus");
                }}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FormTeori({ nilai, onSimpan, onBatal }: { nilai: SoalTeori; onSimpan: (s: SoalTeori) => void; onBatal: () => void }) {
  const [s, setS] = useState<SoalTeori>(nilai);
  return (
    <div className="space-y-3 rounded-3xl border bg-card p-4">
      <p className="font-display text-base">Form Soal Teori</p>
      <div>
        <Label>Pertanyaan</Label>
        <textarea
          value={s.pertanyaan}
          onChange={(e) => setS({ ...s, pertanyaan: e.target.value })}
          rows={3}
          className="mt-1 w-full rounded-xl border bg-background p-2 text-sm"
        />
      </div>
      {s.opsi.map((o, i) => (
        <div key={i} className="flex items-center gap-2">
          <input type="radio" checked={s.jawaban === i} onChange={() => setS({ ...s, jawaban: i })} />
          <Input
            value={o}
            placeholder={`Opsi ${String.fromCharCode(65 + i)}`}
            onChange={(e) => setS({ ...s, opsi: s.opsi.map((x, j) => (j === i ? e.target.value : x)) })}
            className="rounded-xl"
          />
        </div>
      ))}
      <div>
        <Label>Pembahasan</Label>
        <textarea
          value={s.pembahasan}
          onChange={(e) => setS({ ...s, pembahasan: e.target.value })}
          rows={2}
          className="mt-1 w-full rounded-xl border bg-background p-2 text-sm"
        />
      </div>
      <div className="flex gap-2">
        <Button className="rounded-xl bg-grad-success" onClick={() => onSimpan(s)}>
          <Save className="mr-1 size-4" /> Simpan
        </Button>
        <Button variant="outline" className="rounded-xl" onClick={onBatal}>
          Batal
        </Button>
      </div>
    </div>
  );
}

function FormPraktik({
  nilai,
  onSimpan,
  onBatal,
}: {
  nilai: SoalPraktik;
  onSimpan: (s: SoalPraktik) => void;
  onBatal: () => void;
}) {
  const [s, setS] = useState<SoalPraktik>(nilai);
  return (
    <div className="space-y-3 rounded-3xl border bg-card p-4">
      <p className="font-display text-base">Form Soal Praktik Koding</p>
      <div>
        <Label>Judul soal</Label>
        <Input value={s.judul} onChange={(e) => setS({ ...s, judul: e.target.value })} className="mt-1 rounded-xl" />
      </div>
      <div>
        <Label>Soal cerita / deskripsi</Label>
        <textarea
          value={s.deskripsi}
          onChange={(e) => setS({ ...s, deskripsi: e.target.value })}
          rows={2}
          className="mt-1 w-full rounded-xl border bg-background p-2 text-sm"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <Label>Bahasa</Label>
          <select
            value={s.bahasa}
            onChange={(e) => setS({ ...s, bahasa: e.target.value as "c" | "python" })}
            className="mt-1 h-10 w-full rounded-xl border bg-background px-3 text-sm"
          >
            <option value="c">C</option>
            <option value="python">Python</option>
          </select>
        </div>
        <div>
          <Label>Input yang diharapkan</Label>
          <Input value={s.input} onChange={(e) => setS({ ...s, input: e.target.value })} className="mt-1 rounded-xl" placeholder="mis. 5" />
        </div>
        <div>
          <Label>Output yang diharapkan</Label>
          <Input value={s.expected} onChange={(e) => setS({ ...s, expected: e.target.value })} className="mt-1 rounded-xl" placeholder="mis. Ganjil" />
        </div>
      </div>
      <div>
        <Label>Template kode (gunakan ____ untuk bagian rumpang)</Label>
        <textarea
          value={s.template}
          onChange={(e) => setS({ ...s, template: e.target.value })}
          rows={6}
          className="mt-1 w-full rounded-xl border bg-terminal p-2 font-mono text-xs text-terminal-foreground"
        />
      </div>
      <div>
        <Label>Kunci solusi</Label>
        <textarea
          value={s.solusi}
          onChange={(e) => setS({ ...s, solusi: e.target.value })}
          rows={6}
          className="mt-1 w-full rounded-xl border bg-terminal p-2 font-mono text-xs text-terminal-foreground"
        />
      </div>
      <div className="flex gap-2">
        <Button className="rounded-xl bg-grad-success" onClick={() => onSimpan(s)}>
          <Save className="mr-1 size-4" /> Simpan
        </Button>
        <Button variant="outline" className="rounded-xl" onClick={onBatal}>
          Batal
        </Button>
      </div>
    </div>
  );
}

function KelolaTugas({ subs, onChange }: { subs: Submission[]; onChange: (s: Submission[]) => void }) {
  const [buka, setBuka] = useState<string | null>(null);
  return (
    <section className="space-y-4">
      <Head judul="Kelola Tugas Koding" desc="Semua kode yang dikirim siswa dari editor beserta hasil eksekusinya." icon={Braces} />
      {subs.length === 0 && (
        <p className="rounded-3xl border bg-card p-6 text-center text-sm text-muted-foreground">Belum ada submission kode.</p>
      )}
      {[...subs].reverse().map((s) => (
        <div key={s.id} className="overflow-hidden rounded-3xl border bg-card">
          <button onClick={() => setBuka(buka === s.id ? null : s.id)} className="flex w-full items-center gap-3 p-4 text-left">
            <span className={`rounded-lg px-2 py-1 text-[10px] font-bold text-white ${s.benar ? "bg-success" : "bg-debug"}`}>
              {s.benar ? "BENAR" : "SALAH"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">
                {s.nama} — {s.judul}
              </span>
              <span className="block text-[11px] text-muted-foreground">
                {s.kelas} • {s.waktu}
              </span>
            </span>
          </button>
          {buka === s.id && (
            <div className="space-y-3 border-t p-4">
              <pre className="overflow-auto rounded-2xl bg-terminal p-3 font-mono text-[11px] text-terminal-foreground">
                {s.kode}
              </pre>
              <p className="rounded-2xl bg-muted p-3 font-mono text-[11px]">Output: {s.output || "(kosong)"}</p>
              <div>
                <Label>Feedback guru</Label>
                <textarea
                  defaultValue={s.feedback}
                  onBlur={(e) => onChange(subs.map((x) => (x.id === s.id ? { ...x, feedback: e.target.value } : x)))}
                  rows={2}
                  className="mt-1 w-full rounded-xl border bg-background p-2 text-sm"
                  placeholder="Tulis masukan untuk siswa, lalu klik di luar kotak untuk menyimpan"
                />
              </div>
              <Button
                variant="destructive"
                size="sm"
                className="rounded-xl"
                onClick={() => {
                  onChange(subs.filter((x) => x.id !== s.id));
                  toast.success("Submission dihapus");
                }}
              >
                <Trash2 className="mr-1 size-3.5" /> Hapus Submission
              </Button>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

function KelolaAbsensi({ absensi, onChange }: { absensi: Absensi[]; onChange: (a: Absensi[]) => void }) {
  return (
    <section className="space-y-4">
      <Head judul="Kelola Absensi Bab 7" desc="Data kehadiran siswa saat masuk kelas digital." icon={Users} />
      <Button
        variant="destructive"
        className="rounded-xl"
        onClick={() => {
          if (confirm("Hapus SEMUA data absensi Bab 7?")) {
            onChange([]);
            toast.success("Semua absensi dihapus");
          }
        }}
      >
        <Trash2 className="mr-1 size-4" /> Hapus Semua
      </Button>
      <div className="space-y-2">
        {absensi.length === 0 && <p className="rounded-3xl border bg-card p-6 text-center text-sm text-muted-foreground">Belum ada absensi.</p>}
        {absensi.map((a, i) => (
          <div key={`${a.nis}-${i}`} className="flex items-center gap-3 rounded-2xl border bg-card p-3 text-xs">
            <div className="min-w-0 flex-1">
              <p className="font-bold">{a.nama}</p>
              <p className="text-muted-foreground">
                {a.kelas} • NIS {a.nis} • {a.jam}
              </p>
            </div>
            <span className="rounded-full bg-success/15 px-2 py-1 text-success">{a.status}</span>
            <Button size="sm" variant="destructive" className="rounded-lg" onClick={() => onChange(absensi.filter((_, j) => j !== i))}>
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}

function KelolaSkor({ skor, onChange }: { skor: Skor[]; onChange: (s: Skor[]) => void }) {
  return (
    <section className="space-y-4">
      <Head judul="Kelola Skor Bab 7" desc="Nilai teori, praktik, dan predikat setiap siswa." icon={Database} />
      <Button
        variant="destructive"
        className="rounded-xl"
        onClick={() => {
          if (confirm("Hapus SEMUA skor Bab 7?")) {
            onChange([]);
            toast.success("Semua skor dihapus");
          }
        }}
      >
        <Trash2 className="mr-1 size-4" /> Hapus Semua
      </Button>
      <div className="space-y-2">
        {skor.length === 0 && <p className="rounded-3xl border bg-card p-6 text-center text-sm text-muted-foreground">Belum ada skor.</p>}
        {skor.map((s, i) => (
          <div key={s.nis} className="flex items-center gap-3 rounded-2xl border bg-card p-3 text-xs">
            <div className="min-w-0 flex-1">
              <p className="font-bold">{s.nama}</p>
              <p className="text-muted-foreground">
                {s.kelas} • Teori {s.skor_teori} • Praktik {s.skor_praktik} • {s.predikat}
              </p>
            </div>
            <span className="font-display text-lg">{s.rata2}</span>
            <Button size="sm" variant="destructive" className="rounded-lg" onClick={() => onChange(skor.filter((_, j) => j !== i))}>
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}

function Pengaturan({
  profil,
  sheetUrl,
  onSave,
}: {
  profil: ProfilGuru;
  sheetUrl: string;
  onSave: (p: ProfilGuru, url: string) => void;
}) {
  const [p, setP] = useState(profil);
  const [url, setUrl] = useState(sheetUrl);
  const [tes, setTes] = useState<string>("");

  async function testKoneksi() {
    if (!url) {
      toast.error("URL Web App belum diisi");
      return;
    }
    setTes("Mengirim data uji...");
    try {
      await fetch(url, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify({ sheet: "Tes_Koneksi_Bab7", pesan: "Tes dari LMS Bab 7", jam: new Date().toLocaleString("id-ID") }),
      });
      setTes("Data uji terkirim (mode no-cors). Silakan cek sheet 'Tes_Koneksi_Bab7' di Spreadsheet Anda.");
      toast.success("Permintaan terkirim");
    } catch {
      setTes("Gagal mengirim. Periksa kembali URL Web App Google Apps Script.");
      toast.error("Gagal mengirim");
    }
  }

  return (
    <section className="space-y-4">
      <Head judul="Pengaturan Profil & Spreadsheet" desc="Identitas guru, logo, dan integrasi Google Apps Script." icon={Settings} />
      <div className="space-y-3 rounded-3xl border bg-card p-4">
        {(
          [
            ["nama", "Nama Guru"],
            ["mapel", "Mata Pelajaran"],
            ["sekolah", "Sekolah"],
            ["email", "Email Login"],
            ["password", "Password Login"],
          ] as const
        ).map(([k, l]) => (
          <div key={k}>
            <Label>{l}</Label>
            <Input value={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.value })} className="mt-1 rounded-xl" />
          </div>
        ))}
        <div>
          <Label>Logo sekolah</Label>
          <input
            type="file"
            accept="image/*"
            className="mt-1 w-full text-xs"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const r = new FileReader();
              r.onload = () => setP({ ...p, logo: String(r.result) });
              r.readAsDataURL(f);
            }}
          />
          {p.logo && <img src={p.logo} alt="Logo sekolah" className="mt-2 size-16 rounded-2xl object-cover" />}
        </div>
      </div>

      <div className="space-y-3 rounded-3xl border bg-card p-4">
        <Label>URL Web App Google Apps Script</Label>
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://script.google.com/macros/s/.../exec" className="rounded-xl" />
        <p className="text-[11px] text-muted-foreground">
          Absensi dikirim ke sheet <b>Absensi_Bab7</b> dan nilai ke sheet <b>Skor_Bab7</b> secara otomatis.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-xl" onClick={() => void testKoneksi()}>
            <FileSpreadsheet className="mr-1 size-4" /> Tes Koneksi
          </Button>
          <Button className="rounded-xl bg-grad-success" onClick={() => onSave(p, url)}>
            <Save className="mr-1 size-4" /> Simpan Pengaturan
          </Button>
        </div>
        {tes && <p className="rounded-2xl bg-muted p-3 text-[11px]">{tes}</p>}
      </div>
    </section>
  );
}

function Reset({ onDone }: { onDone: () => void }) {
  return (
    <section className="space-y-4">
      <Head judul="Reset Sistem" desc="Kembalikan soal bawaan atau bersihkan seluruh data Bab 7." icon={RefreshCcw} />
      <div className="space-y-3 rounded-3xl border bg-card p-5">
        <Button
          variant="outline"
          className="w-full rounded-xl"
          onClick={() => {
            write(KEYS.soal, SOAL_DEFAULT);
            onDone();
            toast.success("Soal bawaan Bab 7 dikembalikan");
          }}
        >
          <RefreshCcw className="mr-1 size-4" /> Kembalikan Soal Bawaan Bab 7
        </Button>
        <Button
          variant="destructive"
          className="w-full rounded-xl"
          onClick={() => {
            if (!confirm("Hapus SELURUH data Bab 7 (absensi, skor, submission, progres)?")) return;
            write(KEYS.absensi, []);
            write(KEYS.skor, []);
            write(KEYS.submission, []);
            write(KEYS.progress, {});
            onDone();
            toast.success("Data Bab 7 direset");
          }}
        >
          <Bug className="mr-1 size-4" /> Reset Data Bab 7
        </Button>
      </div>
    </section>
  );
}
