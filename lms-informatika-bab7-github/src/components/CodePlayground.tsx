import { useState } from "react";
import { Play, RotateCcw, CheckCircle2, Eye, TerminalSquare, Loader2 } from "lucide-react";
import { CodeEditor } from "./CodeEditor";
import { runCode, normalizeOutput, type Lang } from "@/lib/runner";
import { Button } from "@/components/ui/button";

interface Props {
  initialCode: string;
  language: Lang;
  stdin?: string;
  expected?: string;
  solusi?: string;
  height?: number;
  onCorrect?: (kode: string, output: string) => void;
  onAttempt?: (kode: string, output: string, benar: boolean) => void;
  showCheck?: boolean;
}

export function CodePlayground({
  initialCode,
  language,
  stdin = "",
  expected,
  solusi,
  height = 300,
  onCorrect,
  onAttempt,
  showCheck,
}: Props) {
  const [code, setCode] = useState(initialCode);
  const [input, setInput] = useState(stdin);
  const [output, setOutput] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "ok" | "err" | "benar" | "salah">("idle");
  const [running, setRunning] = useState(false);
  const [salahCount, setSalahCount] = useState(0);
  const [lihatSolusi, setLihatSolusi] = useState(false);

  function execute(): { out: string; err: string | null } {
    const res = runCode(code, language, input.split("\n").filter((x) => x.length > 0 || false));
    const out = res.error ? `${res.output}\n${res.error}` : res.output;
    return { out, err: res.error };
  }

  function handleRun() {
    setRunning(true);
    setTimeout(() => {
      const { out, err } = execute();
      setOutput(
        (language === "c"
          ? "$ gcc program.c -o program\n$ ./program\n"
          : "$ python3 program.py\n") + out + (err ? "" : "\n\n[Process exited with code 0]"),
      );
      setStatus(err ? "err" : "ok");
      setRunning(false);
    }, 120);
  }

  function handleCheck() {
    const { out, err } = execute();
    const benar = !err && expected !== undefined && normalizeOutput(out) === normalizeOutput(expected);
    setOutput(
      (language === "c" ? "$ ./program\n" : "$ python3 program.py\n") +
        out +
        `\n\n--- Pemeriksaan ---\nOutput diharapkan : ${expected}\nOutput kamu       : ${out.trim()}\nHasil             : ${benar ? "BENAR ✔" : "BELUM SESUAI ✘"}`,
    );
    setStatus(benar ? "benar" : "salah");
    if (!benar) setSalahCount((c) => c + 1);
    onAttempt?.(code, out.trim(), benar);
    if (benar) onCorrect?.(code, out.trim());
  }

  return (
    <div className="space-y-3">
      <CodeEditor value={code} onChange={setCode} language={language} height={height} />

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={handleRun} disabled={running} className="rounded-xl bg-grad-success">
          {running ? <Loader2 className="mr-1 size-4 animate-spin" /> : <Play className="mr-1 size-4" />}
          Run
        </Button>
        {showCheck && expected !== undefined && (
          <Button onClick={handleCheck} variant="secondary" className="rounded-xl">
            <CheckCircle2 className="mr-1 size-4" /> Cek Jawaban
          </Button>
        )}
        <Button
          variant="outline"
          className="rounded-xl"
          onClick={() => {
            setCode(initialCode);
            setOutput("");
            setStatus("idle");
          }}
        >
          <RotateCcw className="mr-1 size-4" /> Reset Kode
        </Button>
        {solusi && salahCount >= 2 && (
          <Button variant="outline" className="rounded-xl" onClick={() => setLihatSolusi((v) => !v)}>
            <Eye className="mr-1 size-4" /> {lihatSolusi ? "Sembunyikan" : "Lihat"} Solusi
          </Button>
        )}
        {solusi && salahCount === 1 && (
          <span className="text-xs text-muted-foreground">Solusi terbuka setelah 2x jawaban salah</span>
        )}
      </div>

      {(stdin !== undefined || expected !== undefined) && (
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">
            Input program (satu nilai per baris, untuk scanf/input)
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={2}
            className="w-full rounded-xl border bg-card p-2 font-mono text-xs"
            placeholder="kosongkan bila program tidak butuh input"
          />
        </div>
      )}

      <div className="overflow-hidden rounded-2xl bg-terminal">
        <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 text-xs font-semibold text-terminal-foreground">
          <TerminalSquare className="size-4" /> Terminal Output
          {status === "benar" && <span className="ml-auto rounded-full bg-success px-2 py-0.5 text-[10px]">BENAR</span>}
          {status === "salah" && (
            <span className="ml-auto rounded-full bg-debug px-2 py-0.5 text-[10px]">BELUM SESUAI</span>
          )}
          {status === "err" && (
            <span className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-[10px]">ERROR</span>
          )}
        </div>
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap p-3 font-mono text-xs leading-relaxed text-terminal-foreground">
          {output || "// Tekan tombol Run untuk mengeksekusi program"}
        </pre>
      </div>

      {lihatSolusi && solusi && (
        <div className="overflow-hidden rounded-2xl border border-gold/40">
          <div className="bg-grad-gold px-3 py-2 text-xs font-bold text-primary">Kunci Solusi</div>
          <pre className="overflow-auto bg-terminal p-3 font-mono text-xs text-terminal-foreground">{solusi}</pre>
        </div>
      )}
    </div>
  );
}
