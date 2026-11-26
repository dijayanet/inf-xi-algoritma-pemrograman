import { useState } from "react";
import { ArrowDown } from "lucide-react";
import type { FlowNode } from "@/lib/materi";

const SHAPE: Record<FlowNode["type"], string> = {
  terminator: "rounded-full bg-grad-terminal",
  process: "rounded-xl bg-grad-code",
  decision: "rounded-xl rotate-0 bg-grad-debug",
  io: "bg-grad-success -skew-x-12 rounded-md",
};

const LABEL: Record<FlowNode["type"], string> = {
  terminator: "Terminator",
  process: "Proses",
  decision: "Decision",
  io: "Input / Output",
};

export function Flowchart({ judul, nodes }: { judul: string; nodes: FlowNode[] }) {
  const [aktif, setAktif] = useState<number | null>(null);

  return (
    <div className="rounded-3xl border bg-card p-4 shadow-[var(--shadow-card)]">
      <p className="mb-3 text-sm font-bold">{judul}</p>
      <p className="mb-4 text-xs text-muted-foreground">Klik tiap simbol untuk melihat penjelasan langkahnya.</p>
      <div className="flex flex-col items-center gap-1">
        {nodes.map((n, i) => (
          <div key={i} className="flex w-full flex-col items-center">
            <button
              type="button"
              onClick={() => setAktif(aktif === i ? null : i)}
              className={`w-full max-w-xs px-4 py-3 text-center text-xs font-semibold text-white transition-transform hover:scale-[1.03] ${SHAPE[n.type]} ${aktif === i ? "ring-2 ring-gold ring-offset-2" : ""}`}
            >
              <span className={n.type === "io" ? "inline-block skew-x-12" : ""}>{n.text}</span>
            </button>
            {aktif === i && (
              <div className="mt-2 w-full max-w-md rounded-2xl bg-muted p-3 text-xs">
                <span className="font-bold">{LABEL[n.type]}</span>
                {n.branch && <span className="ml-2 rounded-full bg-debug/20 px-2 py-0.5 text-[10px]">{n.branch}</span>}
                <p className="mt-1 text-muted-foreground">{n.desc}</p>
              </div>
            )}
            {i < nodes.length - 1 && <ArrowDown className="my-1 size-4 text-muted-foreground" />}
          </div>
        ))}
      </div>
    </div>
  );
}
