import { lazy, Suspense, useEffect, useState } from "react";

const Monaco = lazy(() => import("@monaco-editor/react"));

interface Props {
  value: string;
  onChange: (v: string) => void;
  language: "c" | "python";
  height?: number;
  readOnly?: boolean;
}

export function CodeEditor({ value, onChange, language, height = 320, readOnly }: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const fallback = (
    <div
      className="flex items-center justify-center rounded-2xl bg-terminal font-mono text-xs text-terminal-foreground/60"
      style={{ height }}
    >
      memuat editor...
    </div>
  );

  if (!mounted) return fallback;

  return (
    <div className="overflow-hidden rounded-2xl border border-terminal/40 bg-terminal">
      <Suspense fallback={fallback}>
        <Monaco
          height={height}
          language={language === "c" ? "c" : "python"}
          theme="vs-dark"
          value={value}
          onChange={(v) => onChange(v ?? "")}
          options={{
            fontSize: 13,
            fontFamily: "JetBrains Mono, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            readOnly: readOnly ?? false,
            tabSize: 4,
            automaticLayout: true,
            padding: { top: 12, bottom: 12 },
            smoothScrolling: true,
          }}
        />
      </Suspense>
    </div>
  );
}
