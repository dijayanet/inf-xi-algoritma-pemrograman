/**
 * Mini interpreter: mentranspilasi subset bahasa C dan Python ke JavaScript
 * lalu menjalankannya di browser (tanpa backend).
 */

export type Lang = "c" | "python";

export interface RunResult {
  output: string;
  error: string | null;
  compiled: boolean;
}

const MAX_TICKS = 2_000_000;

function fmt(value: unknown, spec: string): string {
  if (spec.includes("d") || spec.includes("i") || spec.includes("u")) {
    return String(Math.trunc(Number(value) || 0));
  }
  if (spec.includes("f") || spec.includes("g") || spec.includes("e")) {
    const m = /\.(\d+)/.exec(spec);
    const digits = m && m[1] ? parseInt(m[1], 10) : 6;
    return (Number(value) || 0).toFixed(digits);
  }
  if (spec.includes("c")) {
    return typeof value === "number" ? String.fromCharCode(value) : String(value);
  }
  return String(value ?? "");
}

function stripComments(src: string, lang: Lang): string {
  if (lang === "c") {
    return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");
  }
  return src.replace(/(^|[^"'])#.*$/gm, "$1");
}

/* ------------------------------- C -> JS -------------------------------- */

function transpileC(src: string): string {
  let s = stripComments(src, "c");
  s = s.replace(/^\s*#\s*(include|define|pragma).*$/gm, "");

  // fungsi (termasuk main)
  s = s.replace(
    /\b(?:int|float|double|char|void|long|short)\s+(\w+)\s*\(([^)]*)\)\s*\{/g,
    (_m, name: string, params: string) => {
      const p = params
        .split(",")
        .map((x) => x.trim())
        .filter((x) => x && x !== "void")
        .map((x) => x.replace(/\b(?:const\s+)?(?:unsigned\s+)?(?:int|float|double|char|long|short)\b/g, "").replace(/[*[\]]/g, "").trim())
        .filter(Boolean)
        .join(", ");
      return `function ${name === "main" ? "__main" : name}(${p}) {`;
    },
  );

  // printf / scanf / puts
  s = s.replace(/\bprintf\s*\(/g, "__printf(");
  s = s.replace(/\bputs\s*\(/g, "__puts(");
  s = s.replace(/\bscanf\s*\(\s*("(?:[^"\\]|\\.)*")\s*,([^;]*)\)/g, (_m, f: string, args: string) => {
    const specs = (f.match(/%[-\d.]*[a-zA-Z]/g) || ["%d"]).map((x) => x.replace(/[-\d.]/g, ""));
    const vars = args.split(",").map((v) => v.trim().replace(/^&/, "")).filter(Boolean);
    return vars.map((v, i) => `${v} = __scanf(${JSON.stringify(specs[i] || "%d")})`).join(", ");
  });

  // array
  s = s.replace(/\b(?:int|float|double|char|long|short)\s+(\w+)\s*\[\s*\d*\s*\]\s*=\s*\{([^}]*)\}/g, "let $1 = [$2]");
  s = s.replace(/\b(?:int|float|double|char|long|short)\s+(\w+)\s*\[\s*(\d+)\s*\]/g, "let $1 = new Array($2).fill(0)");

  // deklarasi variabel biasa
  s = s.replace(/\b(?:unsigned\s+)?(?:int|float|double|char|long|short)\s+(?=[A-Za-z_])/g, "let ");
  s = s.replace(/\bsizeof\s*\(([^)]*)\)/g, "($1).length");

  // proteksi loop tak berujung
  s = s.replace(/\bwhile\s*\(/g, "while (__tick() && ");
  s = s.replace(/\bfor\s*\(([^;]*);([^;]*);/g, (_m, a: string, b: string) => `for (${a}; __tick() && (${b.trim() || "true"});`);

  s += "\n__main();\n";
  return s;
}

/* ---------------------------- Python -> JS ------------------------------ */

function pyExpr(line: string): string {
  let l = line;
  l = l.replace(/\bf"((?:[^"\\]|\\.)*)"/g, (_m, body: string) => "`" + body.replace(/\{/g, "${") + "`");
  l = l.replace(/\bf'((?:[^'\\]|\\.)*)'/g, (_m, body: string) => "`" + body.replace(/\{/g, "${") + "`");
  l = l.replace(/\bTrue\b/g, "true").replace(/\bFalse\b/g, "false").replace(/\bNone\b/g, "null");
  l = l.replace(/\bnot\s+/g, "!").replace(/\s+and\s+/g, " && ").replace(/\s+or\s+/g, " || ");
  l = l.replace(/\binput\s*\(/g, "__pyinput(");
  l = l.replace(/\bprint\s*\(/g, "__print(");
  l = l.replace(/\bint\s*\(/g, "__int(").replace(/\bfloat\s*\(/g, "__float(").replace(/\bstr\s*\(/g, "String(");
  l = l.replace(/\blen\s*\(/g, "__len(").replace(/\brange\s*\(/g, "__range(");
  l = l.replace(/\bsum\s*\(/g, "__sum(").replace(/\babs\s*\(/g, "Math.abs(");
  l = l.replace(/\bmax\s*\(/g, "Math.max(").replace(/\bmin\s*\(/g, "Math.min(");
  l = l.replace(/\.append\(/g, ".push(");
  l = l.replace(/(\S)\s\/\/\s(\S)/g, "$1 __idiv $2").replace(/__idiv/g, "/*idiv*/");
  l = l.replace(/([\w.\])]+)\s*\/\*idiv\*\/\s*([\w.[(]+)/g, "Math.floor($1 / $2)");
  return l;
}

function transpilePython(src: string): string {
  const lines = stripComments(src, "python").split("\n");
  const out: string[] = [];
  const stack: number[] = [];
  const declared = new Set<string>();
  const declare = (name: string) => {
    if (declared.has(name)) return "";
    declared.add(name);
    return "let ";
  };
  const indentOf = (l: string) => l.match(/^\s*/)![0].replace(/\t/g, "    ").length;

  for (const raw of lines) {
    if (!raw.trim()) continue;
    const ind = indentOf(raw);
    while (stack.length && ind <= (stack[stack.length - 1] ?? 0)) {
      stack.pop();
      out.push("}");
    }
    let line = raw.trim();
    const isBlock = line.endsWith(":");
    if (isBlock) line = line.slice(0, -1);

    if (/^for\s+(\w+)\s+in\s+(.+)$/.test(line)) {
      const m = /^for\s+(\w+)\s+in\s+(.+)$/.exec(line)!;
      declared.add(m[1]!);
      line = `for (let ${m[1]!} of ${pyExpr(m[2]!)})`;
    } else if (/^while\s+/.test(line)) {
      line = `while (__tick() && (${pyExpr(line.slice(5).trim())})) {`;
    } else if (/^if\s+/.test(line)) {
      line = `if (${pyExpr(line.slice(2).trim())}) {`;
    } else if (/^elif\s+/.test(line)) {
      line = `} else if (${pyExpr(line.slice(4).trim())}) {`;
      if (out[out.length - 1] === "}") out.pop();
    } else if (/^else$/.test(line)) {
      line = "} else {";
      if (out[out.length - 1] === "}") out.pop();
    } else if (/^def\s+/.test(line)) {
      const d = /^def\s+(\w+)\s*\(([^)]*)\)/.exec(line);
      if (d) {
        d[2]!.split(",").map((x) => x.trim()).filter(Boolean).forEach((x) => declared.add(x));
        declared.add(d[1]!);
      }
      line = `function ${pyExpr(line.slice(3).trim())} {`;
    } else {
      const asg = /^([A-Za-z_]\w*)\s*(?:[-+*/%]?)=(?!=)/.exec(line);
      line = pyExpr(line) + ";";
      if (asg) line = declare(asg[1]!) + line;
    }

    if (isBlock) {
      if (!line.endsWith("{")) line += " {";
      stack.push(ind);
    }
    out.push(line);
  }
  while (stack.length) {
    stack.pop();
    out.push("}");
  }
  return out.join("\n");
}

/* ------------------------------- Runner --------------------------------- */

export function runCode(code: string, lang: Lang, stdin: string[] = []): RunResult {
  const buffer: string[] = [];
  const inputs = [...stdin];
  let ticks = 0;

  const helpers = {
    __tick: () => {
      if (++ticks > MAX_TICKS) throw new Error("Program dihentikan: perulangan terlalu lama (infinite loop?)");
      return true;
    },
    __printf: (f: string, ...args: unknown[]) => {
      let i = 0;
      buffer.push(
        String(f).replace(/%[-+ 0#]?[\d]*(?:\.\d+)?[a-zA-Z%]/g, (spec) => (spec === "%%" ? "%" : fmt(args[i++], spec))),
      );
    },
    __puts: (s: string) => buffer.push(String(s) + "\n"),
    __print: (...args: unknown[]) =>
      buffer.push(args.map((a) => (Array.isArray(a) ? `[${a.join(", ")}]` : String(a))).join(" ") + "\n"),
    __scanf: (spec: string) => {
      const v = inputs.shift() ?? "";
      if (spec.includes("s") || spec.includes("c")) return v;
      const n = Number(v);
      return Number.isNaN(n) ? 0 : spec.includes("d") ? Math.trunc(n) : n;
    },
    __pyinput: (prompt?: string) => {
      if (prompt) buffer.push(String(prompt));
      return inputs.shift() ?? "";
    },
    __int: (v: unknown) => (typeof v === "string" ? parseInt(v.trim(), 10) || 0 : Math.trunc(Number(v) || 0)),
    __float: (v: unknown) => Number(v) || 0,
    __len: (v: { length: number }) => v.length,
    __sum: (v: number[]) => v.reduce((a, b) => a + Number(b), 0),
    __range: (a: number, b?: number, c?: number) => {
      const start = b === undefined ? 0 : a;
      const end = b === undefined ? a : b;
      const step = c ?? 1;
      const arr: number[] = [];
      for (let i = start; step > 0 ? i < end : i > end; i += step) {
        if (arr.length > 1_000_000) break;
        arr.push(i);
      }
      return arr;
    },
  };

  let js = "";
  try {
    js = lang === "c" ? transpileC(code) : transpilePython(code);
  } catch {
    return { output: "", error: "Gagal mengurai kode (syntax error).", compiled: false };
  }

  try {
    const fn = new Function(...Object.keys(helpers), `"use strict";\n${js}`);
    fn(...Object.values(helpers));
    return { output: buffer.join(""), error: null, compiled: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      output: buffer.join(""),
      error: `${lang === "c" ? "compile/runtime error" : "Traceback"}: ${msg}`,
      compiled: false,
    };
  }
}

export function normalizeOutput(s: string): string {
  return s
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}
