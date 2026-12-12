import { ART, placeArt, starPath, HEART_PATH } from "./art";
import { rng, esc, type Rng } from "./rand";
import { PAGE_W, PAGE_H } from "./colouring";

const FONT = `'Comic Sans MS','Chalkboard SE','Trebuchet MS',sans-serif`;
const TRACE_FONT = `'Century Gothic','Trebuchet MS',Arial,sans-serif`;

export type Level = 1 | 2 | 3;
export interface WorksheetOptions { seed: number; level: Level; title?: string; instructions?: string; topic?: string; childName?: string }

export interface WorksheetType {
  id: string; label: string; emoji: string; group: "Literacy" | "Maths" | "Puzzles" | "Thinking" | "Science";
  defaultTitle: string; defaultInstructions: string; topics?: string[];
  render: (o: WorksheetOptions) => string;
}

const WORDS: Record<string, { w: string; clue: string; art?: string }[]> = {
  animals: [
    { w: "CAT", clue: "A pet that says meow", art: "cat" }, { w: "DOG", clue: "A pet that barks", art: "dog" }, { w: "BEAR", clue: "A big furry animal that loves honey", art: "bear" },
    { w: "OWL", clue: "A bird that hoots at night", art: "owl" }, { w: "BUNNY", clue: "It hops and has long ears", art: "bunny" }, { w: "FROG", clue: "It jumps and says ribbit" },
    { w: "LION", clue: "King of the jungle" }, { w: "DUCK", clue: "It swims and quacks" }, { w: "GOAT", clue: "A farm animal with horns" }, { w: "BEE", clue: "It makes honey", art: "bee" },
  ],
  space: [
    { w: "SUN", clue: "The star at the centre of our solar system", art: "sun" }, { w: "MOON", clue: "It shines in the night sky", art: "moon" }, { w: "STAR", clue: "It twinkles at night", art: "star" },
    { w: "PLANET", clue: "Earth is one of these", art: "planet" }, { w: "ROCKET", clue: "It flies to space", art: "rocket" }, { w: "COMET", clue: "An icy visitor with a long tail" },
    { w: "ORBIT", clue: "The path a planet travels" }, { w: "EARTH", clue: "The planet we live on" }, { w: "MARS", clue: "The red planet" },
  ],
  nature: [
    { w: "TREE", clue: "It has a trunk and leaves", art: "tree" }, { w: "LEAF", clue: "A green part of a plant" }, { w: "FLOWER", clue: "It blooms and smells nice", art: "flower" },
    { w: "RAIN", clue: "Water falling from clouds", art: "cloud" }, { w: "SEED", clue: "A plant grows from this" }, { w: "APPLE", clue: "A red or green fruit", art: "apple" },
    { w: "BEE", clue: "It visits flowers", art: "bee" }, { w: "SUN", clue: "It gives us light", art: "sun" }, { w: "GRASS", clue: "Green and grows on the ground" },
  ],
  ocean: [
    { w: "FISH", clue: "It has fins and swims", art: "fish" }, { w: "WHALE", clue: "The biggest animal in the sea", art: "whale" }, { w: "CRAB", clue: "It walks sideways" },
    { w: "SHELL", clue: "You find it on the beach" }, { w: "WAVE", clue: "Moving water in the sea" }, { w: "OCTOPUS", clue: "It has eight arms", art: "octopus" },
    { w: "TURTLE", clue: "It carries its home on its back", art: "turtle" }, { w: "SEAL", clue: "It claps its flippers" },
  ],
};
export const TOPICS = Object.keys(WORDS);
const bank = (topic?: string) => WORDS[topic ?? ""] ?? WORDS.animals;

function page(o: WorksheetOptions, defTitle: string, defInstr: string, body: string) {
  const title = esc(o.title || defTitle);
  const instr = esc(o.instructions || defInstr);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE_W} ${PAGE_H}" width="${PAGE_W}" height="${PAGE_H}">
  <rect width="100%" height="100%" fill="#fff"/>
  <rect x="20" y="20" width="555" height="802" rx="22" fill="none" stroke="#F7B718" stroke-width="3"/>
  <text x="40" y="62" font-family="${FONT}" font-size="26" font-weight="700" fill="#1A1A1A">${title}</text>
  <path d="${starPath(548, 52, 16, 7)}" fill="#FFDB52" stroke="#1A1A1A" stroke-width="2"/>
  <text x="40" y="92" font-family="${FONT}" font-size="14" fill="#4A4A46">${instr}</text>
  <text x="40" y="122" font-family="${FONT}" font-size="13" fill="#1A1A1A">Name: ${o.childName ? esc(o.childName) : "_______________________"}</text>
  <text x="360" y="122" font-family="${FONT}" font-size="13" fill="#1A1A1A">Date: ______________</text>
  <line x1="40" y1="136" x2="555" y2="136" stroke="#EFEFEA" stroke-width="2"/>
  ${body}
  <text x="297.5" y="808" text-anchor="middle" font-family="${FONT}" font-size="10" fill="#8A8A84">Paper &amp; Play • Level ${o.level} • Free to print for home &amp; classroom use</text>
</svg>`;
}

function guideLines(y: number, h: number) {
  return `<line x1="40" y1="${y}" x2="555" y2="${y}" stroke="#86CCFA" stroke-width="1.2"/>
  <line x1="40" y1="${y + h / 2}" x2="555" y2="${y + h / 2}" stroke="#FF9EC2" stroke-width="1" stroke-dasharray="6 5"/>
  <line x1="40" y1="${y + h}" x2="555" y2="${y + h}" stroke="#86CCFA" stroke-width="1.2"/>`;
}
const traceText = (x: number, y: number, s: string, size: number, solid = false) =>
  `<text x="${x}" y="${y}" font-family="${TRACE_FONT}" font-size="${size}" ${solid ? `fill="#1A1A1A"` : `fill="none" stroke="#9a94b5" stroke-width="1.6" stroke-dasharray="3 4"`}>${esc(s)}</text>`;

function tracingRows(items: string[], rowsPerPage: number, size: number) {
  const rowH = 640 / rowsPerPage;
  return items.slice(0, rowsPerPage).map((s, i) => {
    const y = 160 + i * rowH;
    const h = rowH * 0.62;
    const copies = Math.max(1, Math.floor(420 / (s.length * size * 0.62 + 14)));
    let out = guideLines(y, h) + traceText(46, y + h, s, size, true);
    for (let k = 0; k < copies; k++) out += traceText(46 + (k + 1) * (s.length * size * 0.62 + 14), y + h, s, size);
    return out;
  }).join("");
}

const alphabetTracing: WorksheetType = {
  id: "alphabet-tracing", label: "Alphabet tracing", emoji: "🔤", group: "Literacy",
  defaultTitle: "Let's Trace Letters!", defaultInstructions: "Trace the dotted letters. Start at the top and go slowly.",
  render: (o) => {
    const r = rng(o.seed);
    const start = r.int(0, 20);
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").slice(start, start + 6);
    const items = o.level === 1 ? letters.map((l) => l) : o.level === 2 ? letters.map((l) => l + l.toLowerCase()) : bank(o.topic).slice(0, 6).map((w) => w.w[0] + w.w.slice(1).toLowerCase());
    return page(o, alphabetTracing.defaultTitle, alphabetTracing.defaultInstructions, tracingRows(items, 6, o.level === 3 ? 40 : 54));
  },
};

const numberTracing: WorksheetType = {
  id: "number-tracing", label: "Number tracing", emoji: "🔢", group: "Maths",
  defaultTitle: "Trace the Numbers", defaultInstructions: "Trace each number, then count the stars.",
  render: (o) => {
    const r = rng(o.seed);
    const base = o.level === 1 ? r.int(0, 4) : o.level === 2 ? r.int(5, 10) : r.int(10, 15);
    const items = Array.from({ length: 6 }, (_, i) => String(base + i));
    let body = tracingRows(items, 6, 54);
    if (o.level === 1) items.forEach((n, i) => {
      for (let k = 0; k < Number(n); k++) body += `<path d="${starPath(470 + (k % 5) * 16, 178 + i * 106.6 + Math.floor(k / 5) * 18, 7, 3)}" fill="#fff" stroke="#1A1A1A" stroke-width="1.2"/>`;
    });
    return page(o, numberTracing.defaultTitle, numberTracing.defaultInstructions, body);
  },
};

function problemsGrid(problems: [string, number, string][], cols = 4) {
  const rows = Math.ceil(problems.length / cols);
  const cw = 515 / cols, rh = Math.min(130, 640 / rows);
  return problems.map(([op, a, b], i) => {
    const x = 40 + (i % cols) * cw + cw / 2 + 20, y = 175 + Math.floor(i / cols) * rh;
    return `<text x="${x}" y="${y + 20}" text-anchor="end" font-family="${TRACE_FONT}" font-size="26" fill="#1A1A1A">${a}</text>
      <text x="${x}" y="${y + 52}" text-anchor="end" font-family="${TRACE_FONT}" font-size="26" fill="#1A1A1A">${op} ${esc(b)}</text>
      <line x1="${x - 70}" y1="${y + 62}" x2="${x + 4}" y2="${y + 62}" stroke="#1A1A1A" stroke-width="2.5"/>
      <rect x="${x - 70}" y="${y + 68}" width="74" height="34" rx="8" fill="#FFF1F6" stroke="#FFC2D9"/>
      <text x="${x - 96}" y="${y + 10}" font-family="${FONT}" font-size="11" fill="#8A8A84">${i + 1}.</text>`;
  }).join("");
}

function arithmetic(id: string, label: string, emoji: string, sign: "+" | "−" | "×", title: string, instr: string): WorksheetType {
  return {
    id, label, emoji, group: "Maths", defaultTitle: title, defaultInstructions: instr,
    render: (o) => {
      const r = rng(o.seed);
      const probs: [string, number, string][] = [];
      for (let i = 0; i < 16; i++) {
        let a = 0, b = 0;
        if (sign === "+") { const m = [5, 20, 99][o.level - 1]; a = r.int(o.level === 3 ? 10 : 0, m); b = r.int(o.level === 3 ? 10 : 0, m); }
        if (sign === "−") { const m = [10, 20, 99][o.level - 1]; a = r.int(o.level === 3 ? 20 : 1, m); b = r.int(0, a); }
        if (sign === "×") { if (o.level === 1) { a = r.pick([2, 5, 10]); b = r.int(1, 10); } else if (o.level === 2) { a = r.int(2, 10); b = r.int(2, 10); } else { a = r.int(11, 49); b = r.int(2, 9); } }
        probs.push([sign, a, String(b)]);
      }
      return page(o, title, instr, problemsGrid(probs));
    },
  };
}

const counting: WorksheetType = {
  id: "counting", label: "Counting activities", emoji: "🍎", group: "Maths",
  defaultTitle: "How Many Can You Count?", defaultInstructions: "Count the pictures in each box and write the number.",
  render: (o) => {
    const r = rng(o.seed);
    const pool = ["apple", "star", "fish", "heart", "flower", "bee", "balloon", "car"];
    const max = [5, 10, 15][o.level - 1];
    let body = "";
    for (let i = 0; i < 6; i++) {
      const bx = 40 + (i % 2) * 262, by = 160 + Math.floor(i / 2) * 210;
      const n = r.int(1, max), art = r.pick(pool);
      body += `<rect x="${bx}" y="${by}" width="250" height="195" rx="18" fill="#FFFDF5" stroke="#E6E6E0" stroke-width="2"/>`;
      const per = n > 10 ? 6 : 5, size = n > 10 ? 30 : 38;
      for (let k = 0; k < n; k++) body += placeArt(art, bx + 14 + (k % per) * (size + 4), by + 12 + Math.floor(k / per) * (size + 4), size, "color", 1.6);
      body += `<rect x="${bx + 170}" y="${by + 140}" width="64" height="42" rx="10" fill="#fff" stroke="#1A1A1A" stroke-width="2"/>`;
    }
    return page(o, counting.defaultTitle, counting.defaultInstructions, body);
  },
};

const matching: WorksheetType = {
  id: "matching", label: "Matching activities", emoji: "🔗", group: "Thinking", topics: TOPICS,
  defaultTitle: "Match the Picture to the Word", defaultInstructions: "Draw a line from each picture to its matching word.",
  render: (o) => {
    const r = rng(o.seed);
    const withArt = Object.values(WORDS).flat().filter((w) => w.art && ART[w.art]);
    const uniq = Array.from(new Map(withArt.map((w) => [w.w, w])).values());
    const chosen = r.shuffle(uniq).slice(0, o.level === 1 ? 4 : 6);
    const right = r.shuffle(chosen);
    const gap = 600 / chosen.length;
    let body = "";
    chosen.forEach((w, i) => {
      const y = 165 + i * gap;
      body += placeArt(w.art!, 70, y, Math.min(84, gap - 14), "color", 2) + `<circle cx="190" cy="${y + gap / 2 - 8}" r="7" fill="#FFDB52" stroke="#1A1A1A" stroke-width="2"/>`;
    });
    right.forEach((w, i) => {
      const y = 165 + i * gap + gap / 2 - 8;
      body += `<circle cx="380" cy="${y}" r="7" fill="#7FDEB6" stroke="#1A1A1A" stroke-width="2"/><text x="400" y="${y + 9}" font-family="${FONT}" font-size="26" fill="#1A1A1A">${o.level === 3 ? w.w.toLowerCase() : w.w}</text>`;
    });
    return page(o, matching.defaultTitle, matching.defaultInstructions, body);
  },
};

function buildWordSearch(words: string[], size: number, dirs: [number, number][], r: Rng) {
  const g: string[][] = Array.from({ length: size }, () => Array(size).fill(""));
  const placed: string[] = [];
  for (const w of words) {
    if (w.length > size) continue;
    for (let tries = 0; tries < 200; tries++) {
      const [dx, dy] = r.pick(dirs);
      const x = r.int(0, size - 1), y = r.int(0, size - 1);
      const ex = x + dx * (w.length - 1), ey = y + dy * (w.length - 1);
      if (ex < 0 || ey < 0 || ex >= size || ey >= size) continue;
      let ok = true;
      for (let i = 0; i < w.length; i++) { const ch = g[y + dy * i][x + dx * i]; if (ch && ch !== w[i]) { ok = false; break; } }
      if (!ok) continue;
      for (let i = 0; i < w.length; i++) g[y + dy * i][x + dx * i] = w[i];
      placed.push(w); break;
    }
  }
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (const row of g) for (let i = 0; i < size; i++) if (!row[i]) row[i] = A[r.int(0, 25)];
  return { g, placed };
}

const wordSearch: WorksheetType = {
  id: "word-search", label: "Word searches", emoji: "🔍", group: "Puzzles", topics: TOPICS,
  defaultTitle: "Word Search Hunt", defaultInstructions: "Find and circle all the hidden words.",
  render: (o) => {
    const r = rng(o.seed);
    const size = [8, 10, 12][o.level - 1];
    const dirs: [number, number][] = o.level === 1 ? [[1, 0], [0, 1]] : o.level === 2 ? [[1, 0], [0, 1], [-1, 0], [0, -1]] : [[1, 0], [0, 1], [1, 1], [-1, 0], [1, -1], [-1, -1]];
    const words = r.shuffle(bank(o.topic).map((w) => w.w)).slice(0, [5, 7, 9][o.level - 1]);
    const { g, placed } = buildWordSearch(words, size, dirs, r);
    const cell = Math.min(44, 440 / size), ox = (PAGE_W - cell * size) / 2, oy = 160;
    let body = `<rect x="${ox - 10}" y="${oy - 10}" width="${cell * size + 20}" height="${cell * size + 20}" rx="16" fill="#FFFBEB" stroke="#F7B718" stroke-width="2"/>`;
    g.forEach((row, y) => row.forEach((ch, x) => { body += `<text x="${ox + x * cell + cell / 2}" y="${oy + y * cell + cell * 0.7}" text-anchor="middle" font-family="${TRACE_FONT}" font-size="${cell * 0.55}" fill="#1A1A1A">${ch}</text>`; }));
    const ly = oy + cell * size + 50;
    body += `<text x="40" y="${ly}" font-family="${FONT}" font-size="16" font-weight="700" fill="#1A1A1A">Words to find:</text>`;
    placed.forEach((w, i) => { body += `<rect x="${40 + (i % 3) * 172}" y="${ly + 14 + Math.floor(i / 3) * 40}" width="160" height="30" rx="15" fill="#FFF4C2"/><text x="${120 + (i % 3) * 172}" y="${ly + 35 + Math.floor(i / 3) * 40}" text-anchor="middle" font-family="${FONT}" font-size="16" fill="#1A1A1A">${w}</text>`; });
    return page(o, wordSearch.defaultTitle, wordSearch.defaultInstructions, body);
  },
};

const crossword: WorksheetType = {
  id: "crossword", label: "Crossword puzzles", emoji: "✏️", group: "Puzzles", topics: TOPICS,
  defaultTitle: "Mini Crossword", defaultInstructions: "Read the clues and fill in the boxes.",
  render: (o) => {
    const r = rng(o.seed);
    const target = [4, 6, 8][o.level - 1];
    const pool = r.shuffle(bank(o.topic)).sort((a, b) => b.w.length - a.w.length);
    type P = { w: string; clue: string; x: number; y: number; dir: "a" | "d" };
    const grid = new Map<string, string>();
    const placed: P[] = [];
    const fits = (w: string, x: number, y: number, dir: "a" | "d") => {
      let cross = 0;
      for (let i = 0; i < w.length; i++) {
        const cx = dir === "a" ? x + i : x, cy = dir === "a" ? y : y + i;
        const ch = grid.get(`${cx},${cy}`);
        if (ch && ch !== w[i]) return -1;
        if (ch) cross++;
        else {
          const n1 = dir === "a" ? `${cx},${cy - 1}` : `${cx - 1},${cy}`, n2 = dir === "a" ? `${cx},${cy + 1}` : `${cx + 1},${cy}`;
          if (grid.has(n1) || grid.has(n2)) return -1;
        }
      }
      const before = dir === "a" ? `${x - 1},${y}` : `${x},${y - 1}`, after = dir === "a" ? `${x + w.length},${y}` : `${x},${y + w.length}`;
      if (grid.has(before) || grid.has(after)) return -1;
      return cross;
    };
    const put = (e: { w: string; clue: string }, x: number, y: number, dir: "a" | "d") => {
      for (let i = 0; i < e.w.length; i++) grid.set(dir === "a" ? `${x + i},${y}` : `${x},${y + i}`, e.w[i]);
      placed.push({ ...e, x, y, dir });
    };
    if (pool.length) put(pool[0], 0, 0, "a");
    // keep sweeping the word bank until we reach the target or nothing else connects
    let progress = true;
    while (progress && placed.length < target) {
      progress = false;
    for (const e of pool) {
      if (placed.length >= target) break;
      if (placed.some((p) => p.w === e.w)) continue;
      let best: { x: number; y: number; dir: "a" | "d" } | null = null;
      for (const p of placed) for (let i = 0; i < p.w.length; i++) for (let j = 0; j < e.w.length; j++) {
        if (p.w[i] !== e.w[j]) continue;
        const dir = p.dir === "a" ? "d" : "a";
        const x = p.dir === "a" ? p.x + i : p.x - j, y = p.dir === "a" ? p.y - j : p.y + i;
        if (fits(e.w, x, y, dir) > 0) { best = { x, y, dir }; break; }
      }
      if (best) { put(e, best.x, best.y, best.dir); progress = true; }
    }
    }
    const xs = [...grid.keys()].map((k) => Number(k.split(",")[0])), ys = [...grid.keys()].map((k) => Number(k.split(",")[1]));
    const minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(...xs) - minX + 1, h = Math.max(...ys) - minY + 1;
    const cell = Math.min(40, 480 / w, 360 / h), ox = (PAGE_W - w * cell) / 2, oy = 160;
    let body = "";
    for (const k of grid.keys()) { const [x, y] = k.split(",").map(Number); body += `<rect x="${ox + (x - minX) * cell}" y="${oy + (y - minY) * cell}" width="${cell}" height="${cell}" fill="#fff" stroke="#1A1A1A" stroke-width="1.5"/>`; }
    const numbered = placed.map((p, i) => ({ ...p, n: i + 1 }));
    numbered.forEach((p) => { body += `<text x="${ox + (p.x - minX) * cell + 3}" y="${oy + (p.y - minY) * cell + 11}" font-family="Arial" font-size="9" fill="#1A1A1A">${p.n}</text>`; });
    let cy = oy + h * cell + 40;
    for (const [dir, label] of [["a", "Across"], ["d", "Down"]] as const) {
      body += `<text x="40" y="${cy}" font-family="${FONT}" font-size="16" font-weight="700" fill="#1A1A1A">${label}</text>`;
      cy += 24;
      numbered.filter((p) => p.dir === dir).forEach((p) => { body += `<text x="52" y="${cy}" font-family="${FONT}" font-size="14" fill="#1A1A1A">${p.n}. ${esc(p.clue)} (${p.w.length})</text>`; cy += 22; });
      cy += 10;
    }
    return page(o, crossword.defaultTitle, crossword.defaultInstructions, body);
  },
};

const SHAPES: Record<string, (x: number, y: number, s: number) => string> = {
  circle: (x, y, s) => `<circle cx="${x}" cy="${y}" r="${s / 2}"/>`,
  square: (x, y, s) => `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}"/>`,
  triangle: (x, y, s) => `<path d="M${x} ${y - s / 2} L${x + s / 2} ${y + s / 2} L${x - s / 2} ${y + s / 2} Z"/>`,
  star: (x, y, s) => `<path d="${starPath(x, y, s / 2, s / 4.5)}"/>`,
  heart: (x, y, s) => `<g transform="translate(${x - s / 2} ${y - s / 2}) scale(${s / 200})"><path d="${HEART_PATH}" stroke-width="${600 / s}"/></g>`,
  rectangle: (x, y, s) => `<rect x="${x - s * 0.7}" y="${y - s / 3}" width="${s * 1.4}" height="${s / 1.5}"/>`,
  oval: (x, y, s) => `<ellipse cx="${x}" cy="${y}" rx="${s * 0.65}" ry="${s / 2.6}"/>`,
  hexagon: (x, y, s) => `<path d="${Array.from({ length: 6 }, (_, i) => `${i ? "L" : "M"}${(x + (s / 2) * Math.cos((Math.PI / 3) * i)).toFixed(1)} ${(y + (s / 2) * Math.sin((Math.PI / 3) * i)).toFixed(1)}`).join(" ")} Z"/>`,
};
const COLOR_NAMES: [string, string][] = [["red", "#F977A8"], ["blue", "#52B0EE"], ["yellow", "#FFDB52"], ["green", "#4CC795"], ["purple", "#9E7FF5"], ["orange", "#FB9253"]];

const shapesColours: WorksheetType = {
  id: "shapes-colours", label: "Shapes and colours", emoji: "🔺", group: "Thinking",
  defaultTitle: "Colour the Shapes", defaultInstructions: "Use the colour key to colour every shape.",
  render: (o) => {
    const r = rng(o.seed);
    const kinds = Object.keys(SHAPES).slice(0, [4, 6, 8][o.level - 1]);
    const cols = r.shuffle(COLOR_NAMES).slice(0, kinds.length);
    let body = "";
    kinds.forEach((k, i) => {
      const x = 40 + (i % 4) * 130, y = 150 + Math.floor(i / 4) * 44;
      body += `<g fill="${cols[i][1]}" stroke="#1A1A1A" stroke-width="2">${SHAPES[k](x + 14, y + 16, 22)}</g><text x="${x + 32}" y="${y + 22}" font-family="${FONT}" font-size="14" fill="#1A1A1A">${k} = ${cols[i][0]}</text>`;
    });
    const top = 150 + Math.ceil(kinds.length / 4) * 44 + 10;
    const slots: [number, number][] = [];
    for (let gy = 0; gy < 5; gy++) for (let gx = 0; gx < 5; gx++) slots.push([90 + gx * 104 + r.int(-12, 12), top + 50 + gy * ((760 - top - 40) / 5) + r.int(-8, 8)]);
    r.shuffle(slots).slice(0, [10, 16, 22][o.level - 1]).forEach(([x, y]) => {
      body += `<g fill="#fff" stroke="#1A1A1A" stroke-width="2.5">${SHAPES[r.pick(kinds)](x, y, r.int(44, 62))}</g>`;
    });
    return page(o, shapesColours.defaultTitle, shapesColours.defaultInstructions, body);
  },
};

const SENTENCES = [
  ["I can hop.", "We play.", "The sun is hot.", "I see a cat."],
  ["The cat can nap.", "I like to read.", "Birds sing songs.", "We go to school."],
  ["Kindness is my superpower.", "The rocket zoomed to the moon.", "Rainbows have seven colours.", "Reading takes me on adventures."],
];
const handwriting: WorksheetType = {
  id: "handwriting", label: "Handwriting practice", emoji: "✍️", group: "Literacy",
  defaultTitle: "Neat Handwriting", defaultInstructions: "Trace the sentence, then write it on your own.",
  render: (o) => {
    const r = rng(o.seed);
    const ss = r.shuffle(SENTENCES[o.level - 1]).slice(0, 3);
    let body = "";
    ss.forEach((s, i) => {
      const y = 170 + i * 210, size = o.level === 3 ? 26 : 34;
      body += guideLines(y, 48) + traceText(46, y + 48, s, size, true) + guideLines(y + 70, 48) + traceText(46, y + 118, s, size) + guideLines(y + 140, 48);
    });
    return page(o, handwriting.defaultTitle, handwriting.defaultInstructions, body);
  },
};

const vocabulary: WorksheetType = {
  id: "vocabulary", label: "English vocabulary", emoji: "📚", group: "Literacy", topics: TOPICS,
  defaultTitle: "Picture Words", defaultInstructions: "Look at each picture and fill in the missing letters.",
  render: (o) => {
    const r = rng(o.seed);
    const pool = r.shuffle(Object.values(WORDS).flat().filter((w) => w.art && ART[w.art]));
    const uniq = Array.from(new Map(pool.map((w) => [w.w, w])).values()).slice(0, 6);
    let body = "";
    uniq.forEach((w, i) => {
      const x = 40 + (i % 2) * 262, y = 160 + Math.floor(i / 2) * 210;
      body += `<rect x="${x}" y="${y}" width="250" height="195" rx="18" fill="#FFFDF5" stroke="#E6E6E0" stroke-width="2"/>` + placeArt(w.art!, x + 75, y + 10, 100, "color", 2);
      const hideN = o.level === 1 ? 1 : o.level === 2 ? Math.ceil(w.w.length / 2) : w.w.length;
      const hidden = new Set(r.shuffle([...w.w].map((_, k) => k)).slice(0, hideN));
      const letters = [...w.w].map((ch, k) => (hidden.has(k) ? "_" : ch)).join(" ");
      body += `<text x="${x + 125}" y="${y + 160}" text-anchor="middle" font-family="${TRACE_FONT}" font-size="30" letter-spacing="2" fill="#1A1A1A">${letters}</text>`;
    });
    return page(o, vocabulary.defaultTitle, vocabulary.defaultInstructions, body);
  },
};

const science: WorksheetType = {
  id: "science", label: "Basic science", emoji: "🔬", group: "Science",
  defaultTitle: "Living or Non-Living?", defaultInstructions: "Circle L if it is living and N if it is non-living.",
  render: (o) => {
    const r = rng(o.seed);
    if (o.level === 3) {
      const body = `${placeArt("flower", 170, 170, 260, "line", 3)}
        ${[["Petal", 200, 230, 130, 220], ["Centre", 232, 250, 420, 250], ["Stem", 300, 480, 130, 470], ["Leaf", 300, 500, 420, 470]].map(([, x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1A1A1A" stroke-width="1.5"/><rect x="${(x2 as number) - 60}" y="${(y2 as number) - 18}" width="120" height="36" rx="10" fill="#fff" stroke="#1A1A1A" stroke-width="2"/>`).join("")}
        <text x="40" y="600" font-family="${FONT}" font-size="16" font-weight="700" fill="#1A1A1A">Word bank:</text>
        ${["Petal", "Centre", "Stem", "Leaf"].map((w, i) => `<rect x="${40 + i * 128}" y="614" width="116" height="34" rx="17" fill="#D6F7E8"/><text x="${98 + i * 128}" y="637" text-anchor="middle" font-family="${FONT}" font-size="16" fill="#1A1A1A">${w}</text>`).join("")}
        <text x="40" y="700" font-family="${FONT}" font-size="15" fill="#1A1A1A">What does a plant need to grow? ____________________________</text>
        <text x="40" y="740" font-family="${FONT}" font-size="15" fill="#1A1A1A">_____________________________________________________________</text>`;
      return page({ ...o, title: o.title || "Parts of a Plant", instructions: o.instructions || "Write the correct word from the word bank in each box." }, "Parts of a Plant", "", body);
    }
    const living = ["cat", "dog", "tree", "flower", "fish", "bee", "owl", "turtle"], non = ["car", "house", "balloon", "gift", "rocket", "cake", "truck"];
    const items = r.shuffle([...r.shuffle(living).slice(0, 3 + o.level), ...r.shuffle(non).slice(0, 3 + o.level)]).slice(0, o.level === 1 ? 6 : 8);
    let body = "";
    items.forEach((k, i) => {
      const cols = 2, x = 40 + (i % cols) * 262, y = 155 + Math.floor(i / cols) * (o.level === 1 ? 210 : 158);
      body += placeArt(k, x + 20, y + 6, o.level === 1 ? 140 : 110, "color", 2);
      body += `<circle cx="${x + 200}" cy="${y + 50}" r="20" fill="#fff" stroke="#1A1A1A" stroke-width="2"/><text x="${x + 200}" y="${y + 57}" text-anchor="middle" font-family="${FONT}" font-size="18" fill="#1A1A1A">L</text>`;
      body += `<circle cx="${x + 200}" cy="${y + 100}" r="20" fill="#fff" stroke="#1A1A1A" stroke-width="2"/><text x="${x + 200}" y="${y + 107}" text-anchor="middle" font-family="${FONT}" font-size="18" fill="#1A1A1A">N</text>`;
    });
    return page(o, science.defaultTitle, science.defaultInstructions, body);
  },
};

const logic: WorksheetType = {
  id: "logic", label: "Logical reasoning", emoji: "🧩", group: "Thinking",
  defaultTitle: "What Comes Next?", defaultInstructions: "Look at the pattern. Circle the picture that comes next.",
  render: (o) => {
    const r = rng(o.seed);
    const pats = o.level === 1 ? ["AB", "AAB"] : o.level === 2 ? ["ABC", "AABB", "ABB"] : ["ABCD", "AABC", "ABCB", "ABAC"];
    const pool = ["circle", "square", "triangle", "star", "heart", "hexagon"];
    let body = "";
    for (let row = 0; row < 6; row++) {
      const y = 175 + row * 105, pat = r.pick(pats);
      const syms = r.shuffle(pool).slice(0, 4), fills = r.shuffle(COLOR_NAMES.map((c) => c[1]));
      const seq = Array.from({ length: 7 }, (_, i) => pat.charCodeAt(i % pat.length) - 65);
      const answer = seq[6];
      seq.slice(0, 6).forEach((s, i) => { body += `<g fill="${fills[s]}" stroke="#1A1A1A" stroke-width="2">${SHAPES[syms[s]](70 + i * 52, y + 20, 36)}</g>`; });
      body += `<rect x="372" y="${y - 4}" width="48" height="48" rx="10" fill="#FFF4C2" stroke="#1A1A1A" stroke-dasharray="4 4" stroke-width="2"/><text x="396" y="${y + 30}" text-anchor="middle" font-family="${FONT}" font-size="26" fill="#1A1A1A">?</text>`;
      const opts = r.shuffle([...new Set([answer, ...r.shuffle([0, 1, 2, 3].filter((v) => v < pat.length || v === answer))])].slice(0, 3));
      opts.forEach((s, i) => { body += `<g fill="${fills[s]}" stroke="#1A1A1A" stroke-width="2">${SHAPES[syms[s]](455 + i * 40, y + 20, 26)}</g>`; });
      body += `<line x1="40" y1="${y + 64}" x2="555" y2="${y + 64}" stroke="#EFEFEA"/>`;
    }
    return page(o, logic.defaultTitle, logic.defaultInstructions, body);
  },
};

const maze: WorksheetType = {
  id: "maze", label: "Mazes", emoji: "🌀", group: "Puzzles",
  defaultTitle: "Amazing Maze", defaultInstructions: "Help the bunny find the way to the carrot... er, the star!",
  render: (o) => {
    const r = rng(o.seed);
    const n = [7, 11, 16][o.level - 1];
    const walls = Array.from({ length: n }, () => Array.from({ length: n }, () => ({ r: true, b: true })));
    const seen = Array.from({ length: n }, () => Array(n).fill(false));
    const stack: [number, number][] = [[0, 0]]; seen[0][0] = true;
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const nb = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([dx, dy]) => [x + dx, y + dy] as const).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !seen[b][a]);
      if (!nb.length) { stack.pop(); continue; }
      const [nx, ny] = r.pick(nb);
      if (nx > x) walls[y][x].r = false; if (nx < x) walls[y][nx].r = false; if (ny > y) walls[y][x].b = false; if (ny < y) walls[ny][x].b = false;
      seen[ny][nx] = true; stack.push([nx, ny]);
    }
    const cell = 460 / n, ox = (PAGE_W - 460) / 2, oy = 220;
    let d = `M${ox + cell} ${oy} L${ox + 460} ${oy} M${ox} ${oy} L${ox} ${oy + 460}`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const px = ox + x * cell, py = oy + y * cell;
      if (walls[y][x].r && !(x === n - 1 && y === n - 1)) d += ` M${px + cell} ${py} L${px + cell} ${py + cell}`;
      if (walls[y][x].b) d += ` M${px} ${py + cell} L${px + cell} ${py + cell}`;
    }
    const body = `<path d="${d}" stroke="#1A1A1A" stroke-width="${o.level === 3 ? 3 : 5}" stroke-linecap="round" fill="none"/>
      ${placeArt("bunny", ox - 10, oy - 82, 76, "color", 2)}<path d="M${ox + cell / 2} ${oy - 8} l0 14" stroke="#E9558E" stroke-width="3"/>
      ${placeArt("star", ox + 460 + 2, oy + 460 - cell / 2 - 30, 60, "color", 2)}`;
    return page(o, maze.defaultTitle, "Help the bunny find the way to the star!", body);
  },
};

function sceneItem(kind: string, x: number, y: number, s: number, fill: string) {
  return `<g fill="${fill}" stroke="#1A1A1A" stroke-width="2">${SHAPES[kind](x, y, s)}</g>`;
}
const spotDifference: WorksheetType = {
  id: "spot-difference", label: "Spot the difference", emoji: "👀", group: "Thinking",
  defaultTitle: "Spot the Difference", defaultInstructions: "Find and circle the differences in the bottom picture.",
  render: (o) => {
    const r = rng(o.seed);
    const diffs = [3, 5, 7][o.level - 1];
    const kinds = Object.keys(SHAPES);
    const items = Array.from({ length: 12 }, (_, i) => ({ k: r.pick(kinds), x: 70 + (i % 4) * 120 + r.int(-20, 20), y: 60 + Math.floor(i / 4) * 95 + r.int(-12, 12), s: r.int(34, 54), f: r.pick(COLOR_NAMES)[1] }));
    const changed = items.map((it) => ({ ...it }));
    r.shuffle(changed.map((_, i) => i)).slice(0, diffs).forEach((i, n) => {
      const it = changed[i];
      if (n % 3 === 0) it.f = COLOR_NAMES.find((c) => c[1] !== it.f)![1];
      else if (n % 3 === 1) it.k = kinds.find((k) => k !== it.k)!;
      else it.s = it.s > 44 ? 26 : 64;
    });
    const draw = (arr: typeof items, oy: number) => `<rect x="40" y="${oy}" width="515" height="310" rx="18" fill="#FFFBEB" stroke="#1A1A1A" stroke-width="2.5"/>` + arr.map((it) => sceneItem(it.k, it.x + 10, it.y + oy, it.s, it.f)).join("");
    const body = draw(items, 150) + draw(changed, 480) + `<text x="555" y="805" text-anchor="end" font-family="${FONT}" font-size="12" fill="#4A4A46">Find ${diffs} differences</text>`;
    return page(o, spotDifference.defaultTitle, spotDifference.defaultInstructions, body);
  },
};

const DOT_SHAPES: Record<string, (t: number) => [number, number]> = {
  heart: (t) => { const a = t * Math.PI * 2; return [16 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; },
  star: (t) => { const k = Math.floor(t * 10), f = t * 10 - k; const pt = (i: number) => { const rad = i % 2 ? 7 : 17; const a = (Math.PI / 5) * i - Math.PI / 2; return [rad * Math.cos(a), rad * Math.sin(a)]; }; const [x1, y1] = pt(k), [x2, y2] = pt(k + 1); return [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f]; },
  fish: (t) => { const a = t * Math.PI * 2; const x = 16 * Math.cos(a) - 6 * Math.cos(2 * a); return [x, 10 * Math.sin(a)]; },
  balloon: (t) => { const a = t * Math.PI * 2; return [12 * Math.sin(a), -14 * Math.cos(a) - 2 * Math.cos(2 * a)]; },
};
const connectDots: WorksheetType = {
  id: "connect-dots", label: "Connect the dots", emoji: "✨", group: "Puzzles",
  defaultTitle: "Connect the Dots", defaultInstructions: "Join the dots in order from 1. What did you draw? Colour it in!",
  render: (o) => {
    const r = rng(o.seed);
    const name = r.pick(Object.keys(DOT_SHAPES));
    const n = [10, 20, 30][o.level - 1];
    const pts = Array.from({ length: n }, (_, i) => DOT_SHAPES[name](i / n));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const sc = Math.min(440 / (maxX - minX), 500 / (maxY - minY));
    const ox = (PAGE_W - (maxX - minX) * sc) / 2, oy = 190;
    let body = "";
    pts.forEach(([x, y], i) => {
      const px = ox + (x - minX) * sc, py = oy + (y - minY) * sc;
      const lx = px + (px > PAGE_W / 2 ? 10 : -10), ly = py + (py > oy + 250 ? 18 : -8);
      body += `<circle cx="${px}" cy="${py}" r="4.5" fill="#1A1A1A"/><text x="${lx}" y="${ly}" text-anchor="${px > PAGE_W / 2 ? "start" : "end"}" font-family="Arial" font-size="13" fill="#1A1A1A">${i + 1}</text>`;
    });
    body += `<text x="297.5" y="770" text-anchor="middle" font-family="${FONT}" font-size="18" fill="#1A1A1A">I drew a ______________!</text>`;
    return page(o, connectDots.defaultTitle, connectDots.defaultInstructions, body);
  },
};

export const WORKSHEETS: WorksheetType[] = [
  alphabetTracing, numberTracing,
  arithmetic("addition", "Addition", "➕", "+", "Super Sums", "Add the numbers and write the answer in the box."),
  arithmetic("subtraction", "Subtraction", "➖", "−", "Take Away Time", "Subtract the numbers and write the answer in the box."),
  arithmetic("multiplication", "Multiplication", "✖️", "×", "Times Table Challenge", "Multiply the numbers and write the answer in the box."),
  counting, matching, wordSearch, crossword, shapesColours, handwriting, vocabulary, science, logic, maze, spotDifference, connectDots,
];
export const worksheetById = (id: string) => WORKSHEETS.find((w) => w.id === id) ?? WORKSHEETS[0];

export const levelForAge = (age: string): Level => (age === "2-4" ? 1 : age === "5-7" ? 1 : age === "8-10" ? 2 : 3);
