import { ART, THEMES, placeArt, starPath, HEART_PATH, CLOUD_PATH } from "./art";
import { rng, esc } from "./rand";

/** All generated pages are A4-proportioned SVG (595 x 842 pt). */
export const PAGE_W = 595;
export const PAGE_H = 842;
const FONT = `'Comic Sans MS','Chalkboard SE','Trebuchet MS',sans-serif`;

export type AgeGroup = "2-4" | "5-7" | "8-10" | "11-12";
export const AGE_GROUPS: { id: AgeGroup; label: string }[] = [
  { id: "2-4", label: "Ages 2–4" }, { id: "5-7", label: "Ages 5–7" }, { id: "8-10", label: "Ages 8–10" }, { id: "11-12", label: "Ages 11–12" },
];

export interface ColouringPageSpec { id: string; theme: string; kind: "art" | "letter" | "number"; art: string; value?: string; variant: number }
export interface ColouringBook {
  title: string; childName: string; theme: string; age: AgeGroup; pages: ColouringPageSpec[]; seed: number; coverColor?: string;
}

const LETTER_WORDS: Record<string, [string, string?]> = {
  A: ["Apple", "apple"], B: ["Bear", "bear"], C: ["Cat", "cat"], D: ["Dog", "dog"], E: ["Elephant"], F: ["Fish", "fish"], G: ["Gift", "gift"],
  H: ["House", "house"], I: ["Igloo"], J: ["Jelly"], K: ["Kite"], L: ["Ladybug", "ladybug"], M: ["Moon", "moon"], N: ["Nest"], O: ["Owl", "owl"],
  P: ["Planet", "planet"], Q: ["Queen", "crown"], R: ["Rocket", "rocket"], S: ["Sun", "sun"], T: ["Turtle", "turtle"], U: ["Unicorn", "unicorn"],
  V: ["Van", "truck"], W: ["Whale", "whale"], X: ["Xylophone"], Y: ["Yo-yo"], Z: ["Zebra"],
};

/** Build the list of page specs that a theme offers (used for page picker + book generation). */
export function themePages(theme: string, count = 12): ColouringPageSpec[] {
  if (theme === "alphabet") {
    return "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((L) => ({ id: `alphabet-${L}`, theme, kind: "letter", art: LETTER_WORDS[L][1] ?? "", value: L, variant: 0 }));
  }
  if (theme === "numbers") {
    return Array.from({ length: 10 }, (_, i) => ({ id: `numbers-${i + 1}`, theme, kind: "number", art: THEMES.numbers.art[i % 4], value: String(i + 1), variant: i }));
  }
  const arts = THEMES[theme]?.art ?? THEMES.animals.art;
  return Array.from({ length: Math.max(count, arts.length) }, (_, i) => ({ id: `${theme}-${i}`, theme, kind: "art", art: arts[i % arts.length], variant: i }));
}

function frame(inner: string, opts: { title?: string; footer?: string; border?: boolean }) {
  const t = opts.title
    ? `<rect x="80" y="34" width="435" height="58" rx="29" fill="#fff" stroke="#222" stroke-width="3"/>
       <text x="297.5" y="73" text-anchor="middle" font-family="${FONT}" font-size="26" font-weight="700" fill="#222">${esc(opts.title)}</text>`
    : "";
  const f = opts.footer ? `<text x="297.5" y="812" text-anchor="middle" font-family="${FONT}" font-size="13" fill="#555">${esc(opts.footer)}</text>` : "";
  const b = opts.border !== false ? `<rect x="22" y="22" width="551" height="798" rx="28" fill="none" stroke="#222" stroke-width="4"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE_W} ${PAGE_H}" width="${PAGE_W}" height="${PAGE_H}"><rect width="100%" height="100%" fill="#fff"/>${b}${t}${inner}${f}</svg>`;
}

function decorations(variant: number, seed: number) {
  const r = rng(seed + variant * 97);
  const out: string[] = [];
  const style = variant % 4;
  if (style === 0) {
    // ground + clouds
    out.push(`<path d="M30 690 Q150 660 297 690 Q450 720 565 686" fill="none" stroke="#222" stroke-width="3"/>`);
    out.push(`<g transform="translate(50 120) scale(0.45)"><path d="${CLOUD_PATH}" fill="#fff" stroke="#222" stroke-width="6"/></g>`);
    out.push(`<g transform="translate(440 140) scale(0.38)"><path d="${CLOUD_PATH}" fill="#fff" stroke="#222" stroke-width="7"/></g>`);
    for (let i = 0; i < 6; i++) {
      const x = 60 + i * 90 + r.int(-10, 10);
      out.push(`<path d="M${x} 740 q6 -22 12 0 q6 -18 12 0" fill="none" stroke="#222" stroke-width="2.5"/>`);
    }
  } else if (style === 1) {
    for (let i = 0; i < 9; i++) {
      const x = r.int(50, 545), y = r.pick([r.int(110, 170), r.int(680, 770)]);
      out.push(`<path d="${starPath(x, y, r.int(10, 18), 6)}" fill="#fff" stroke="#222" stroke-width="2.5"/>`);
    }
  } else if (style === 2) {
    for (let i = 0; i < 7; i++) {
      const x = r.int(40, 520), y = r.pick([r.int(105, 160), r.int(690, 760)]);
      out.push(`<g transform="translate(${x} ${y}) scale(0.17)"><path d="${HEART_PATH}" fill="#fff" stroke="#222" stroke-width="14"/></g>`);
    }
  } else {
    for (let i = 0; i < 12; i++) {
      const x = r.int(45, 550), y = r.pick([r.int(110, 160), r.int(690, 770)]);
      out.push(`<circle cx="${x}" cy="${y}" r="${r.int(6, 14)}" fill="#fff" stroke="#222" stroke-width="2.5"/>`);
    }
  }
  return out.join("");
}

export function renderColouringPage(spec: ColouringPageSpec, opts: { seed?: number; childName?: string; showTitle?: boolean } = {}) {
  const seed = opts.seed ?? 1;
  const footer = opts.childName ? `This page belongs to ${opts.childName}` : "Colour me in!  •  Paper &amp; Play";
  if (spec.kind === "letter") {
    const L = spec.value ?? "A";
    const [word, art] = LETTER_WORDS[L] ?? [L];
    const inner = `
      <text x="200" y="420" text-anchor="middle" font-family="'Arial Rounded MT Bold','Arial Black',Arial,sans-serif" font-size="300" font-weight="900" fill="#fff" stroke="#222" stroke-width="5">${L}${L.toLowerCase()}</text>
      ${art && ART[art] ? placeArt(art, 330, 430, 220, "line", 3) : ""}
      <text x="297.5" y="740" text-anchor="middle" font-family="${FONT}" font-size="54" font-weight="700" fill="#fff" stroke="#222" stroke-width="2.5">${L} is for ${esc(word)}</text>`;
    return frame(inner, { footer });
  }
  if (spec.kind === "number") {
    const n = Number(spec.value ?? 1);
    const items: string[] = [];
    const cols = n <= 5 ? n : Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const row = i < cols ? 0 : 1, col = i < cols ? i : i - cols;
      const rowCount = row === 0 ? cols : n - cols;
      const size = 82;
      const x = 297.5 - (rowCount * (size + 10)) / 2 + col * (size + 10);
      items.push(placeArt(spec.art, x, 520 + row * 100, size, "line", 2.4));
    }
    const inner = `
      <text x="297.5" y="420" text-anchor="middle" font-family="'Arial Rounded MT Bold','Arial Black',Arial,sans-serif" font-size="330" font-weight="900" fill="#fff" stroke="#222" stroke-width="6">${n}</text>
      ${items.join("")}
      <text x="297.5" y="770" text-anchor="middle" font-family="${FONT}" font-size="26" fill="#222">Colour ${n} ${esc(ART[spec.art]?.name.toLowerCase() ?? "things")}${n === 1 ? "" : "s"}!</text>`;
    return frame(inner, { footer });
  }
  const a = ART[spec.art] ?? ART.star;
  const second = (THEMES[spec.theme]?.art ?? []).filter((k) => k !== spec.art);
  const extra = spec.variant % 3 === 2 && second.length ? placeArt(second[spec.variant % second.length], 400, 560, 140, "line", 2.6) : "";
  const mainX = extra ? 70 : 87.5;
  const inner = `${decorations(spec.variant, seed)}${placeArt(spec.art, mainX, 200, 420, "line", 3.2)}${extra}`;
  return frame(inner, { title: opts.showTitle === false ? undefined : a.name, footer });
}

/** Full-colour cover page with title and child's name. */
export function renderCover(book: Pick<ColouringBook, "title" | "childName" | "theme" | "age">) {
  const t = THEMES[book.theme] ?? THEMES.animals;
  const arts = t.art.filter((k) => ART[k]);
  const pics = [
    placeArt(arts[0] ?? "star", 160, 300, 280, "color", 3),
    placeArt(arts[1 % arts.length] ?? "heart", 50, 560, 150, "color", 2.6),
    placeArt(arts[2 % arts.length] ?? "sun", 395, 560, 150, "color", 2.6),
  ].join("");
  const stars = [80, 500, 120, 470, 300].map((x, i) => `<path d="${starPath(x, i % 2 ? 250 : 270 + i * 4, 12, 5)}" fill="#FFDB52" stroke="#1A1A1A" stroke-width="2"/>`).join("");
  const name = book.childName ? `<text x="297.5" y="770" text-anchor="middle" font-family="${FONT}" font-size="24" fill="#1A1A1A">Made especially for</text>
    <text x="297.5" y="806" text-anchor="middle" font-family="${FONT}" font-size="34" font-weight="700" fill="#1A1A1A">${esc(book.childName)}</text>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE_W} ${PAGE_H}" width="${PAGE_W}" height="${PAGE_H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.color}"/><stop offset="1" stop-color="#FFF1F6"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect x="22" y="22" width="551" height="798" rx="32" fill="none" stroke="#1A1A1A" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/>
    <rect x="60" y="70" width="475" height="160" rx="40" fill="#fff" stroke="#1A1A1A" stroke-width="4"/>
    <text x="297.5" y="140" text-anchor="middle" font-family="${FONT}" font-size="${book.title.length > 22 ? 30 : 40}" font-weight="700" fill="#1A1A1A">${esc(book.title)}</text>
    <text x="297.5" y="190" text-anchor="middle" font-family="${FONT}" font-size="20" fill="#1A1A1A">A colouring book • ${esc(book.age)} years</text>
    ${stars}${pics}${name}</svg>`;
}

export function bookPages(book: ColouringBook): string[] {
  return [renderCover(book), ...book.pages.map((p) => renderColouringPage(p, { seed: book.seed, childName: book.childName }))];
}
