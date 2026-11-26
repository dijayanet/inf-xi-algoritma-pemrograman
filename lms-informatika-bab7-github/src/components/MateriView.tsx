import { useState } from "react";
import { Copy, Check, Code2, Lightbulb } from "lucide-react";
import { Flowchart } from "./Flowchart";
import type { Block, Materi } from "@/lib/materi";
import { Button } from "@/components/ui/button";

function CodeBlock({
  judul,
  v,
  lang,
  runnable,
  stdin,
  onTry,
}: {
  judul: string;
  v: string;
  lang: "c" | "python" | "text";
  runnable?: boolean;
  stdin?: string;
  onTry?: (code: string, lang: "c" | "python", stdin: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-terminal/30 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center gap-2 bg-terminal px-3 py-2">
        <span className="flex gap-1">
          <i className="size-2.5 rounded-full bg-red-400" />
          <i className="size-2.5 rounded-full bg-yellow-400" />
          <i className="size-2.5 rounded-full bg-green-400" />
        </span>
        <span className="font-mono text-[11px] text-terminal-foreground">{judul}</span>
        <span className="ml-auto flex items-center gap-1">
          <button
            onClick={() => {
              navigator.clipboard.writeText(v);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[10px] font-semibold text-terminal-foreground hover:bg-white/20"
          >
            {copied ? <Check className="size-3" /> : <Copy className="size-3" />} {copied ? "Tersalin" : "Copy"}
          </button>
          {runnable && lang !== "text" && onTry && (
            <button
              onClick={() => onTry(v, lang, stdin ?? "")}
              className="flex items-center gap-1 rounded-lg bg-success px-2 py-1 text-[10px] font-bold text-white hover:opacity-90"
            >
              <Code2 className="size-3" /> Coba di Editor
            </button>
          )}
        </span>
      </div>
      <pre className="overflow-auto bg-terminal/95 p-3 font-mono text-[11.5px] leading-relaxed text-terminal-foreground">
        {v}
      </pre>
    </div>
  );
}

export function BlockView({
  b,
  onTry,
}: {
  b: Block;
  onTry?: (code: string, lang: "c" | "python", stdin: string) => void;
}) {
  switch (b.t) {
    case "p":
      return <p className="text-sm leading-relaxed text-foreground/85">{b.v}</p>;
    case "h":
      return <h3 className="pt-2 text-base font-bold text-foreground">{b.v}</h3>;
    case "ul":
      return (
        <ul className="space-y-1.5">
          {b.v.map((x, i) => (
            <li key={i} className="flex gap-2 text-sm text-foreground/85">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-success" />
              <span>{x}</span>
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="space-y-1.5">
          {b.v.map((x, i) => (
            <li key={i} className="flex gap-2 text-sm text-foreground/85">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-grad-code text-[10px] font-bold text-white">
                {i + 1}
              </span>
              <span>{x}</span>
            </li>
          ))}
        </ol>
      );
    case "note":
      return (
        <div className="flex gap-3 rounded-2xl border border-gold/50 bg-gold/10 p-4">
          <Lightbulb className="size-5 shrink-0 text-gold" />
          <p className="text-sm text-foreground/85">{b.v}</p>
        </div>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-2xl border">
          <table className="w-full text-left text-xs">
            <thead className="bg-terminal text-terminal-foreground">
              <tr>
                {b.head.map((h) => (
                  <th key={h} className="px-3 py-2 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className={i % 2 ? "bg-muted/50" : "bg-card"}>
                  {r.map((c, j) => (
                    <td key={j} className="px-3 py-2 align-top">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "flow":
      return <Flowchart judul={b.judul} nodes={b.nodes} />;
    case "code":
      return (
        <CodeBlock
          judul={b.judul}
          v={b.v}
          lang={b.lang}
          {...(b.runnable ? { runnable: true } : {})}
          {...(b.stdin ? { stdin: b.stdin } : {})}
          {...(onTry ? { onTry } : {})}
        />
      );
  }
}

export function MateriView({
  m,
  onTry,
}: {
  m: Materi;
  onTry?: (code: string, lang: "c" | "python", stdin: string) => void;
}) {
  return (
    <article className="space-y-4">
      <header className="rounded-3xl bg-grad-terminal p-5 text-white">
        <p className="font-mono text-[11px] opacity-70">{m.halaman}</p>
        <h2 className="font-display text-2xl">
          {m.bagian}. {m.judul}
        </h2>
      </header>
      {m.blocks.map((b, i) => (
        <BlockView key={i} b={b} {...(onTry ? { onTry } : {})} />
      ))}
    </article>
  );
}

export function TombolTop({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button variant="outline" className="rounded-xl" onClick={onClick}>
      {label}
    </Button>
  );
}
