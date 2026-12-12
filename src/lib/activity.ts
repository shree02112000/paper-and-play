import { ART, THEMES, placeArt, starPath } from "./art";
import { rng, esc } from "./rand";
import { PAGE_W, PAGE_H, renderColouringPage, themePages } from "./colouring";
import { worksheetById, type Level } from "./worksheets";

const FONT = `'Comic Sans MS','Chalkboard SE','Trebuchet MS',sans-serif`;

function shell(title: string, instr: string, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE_W} ${PAGE_H}" width="${PAGE_W}" height="${PAGE_H}"><rect width="100%" height="100%" fill="#fff"/>
  <rect x="20" y="20" width="555" height="802" rx="22" fill="none" stroke="#F7B718" stroke-width="3"/>
  <text x="40" y="62" font-family="${FONT}" font-size="26" font-weight="700" fill="#1A1A1A">${esc(title)}</text>
  <text x="40" y="92" font-family="${FONT}" font-size="14" fill="#4A4A46">${esc(instr)}</text>${body}
  <text x="297.5" y="808" text-anchor="middle" font-family="${FONT}" font-size="10" fill="#8A8A84">Paper &amp; Play • Activity Book</text></svg>`;
}

function scavenger(seed: number, theme: string) {
  const r = rng(seed);
  const indoor = ["Something soft", "Something round", "A spoon", "Something blue", "A book with an animal", "Something that makes noise", "A sock", "Something smaller than your thumb"];
  const outdoor = ["A leaf", "A smooth stone", "A flower", "Something yellow", "A feather", "A stick shaped like a letter", "A cloud shaped like an animal", "Something that smells nice"];
  const list = r.shuffle(theme === "nature" ? outdoor : [...indoor, ...outdoor]).slice(0, 8);
  const body = list.map((t, i) => `<rect x="50" y="${150 + i * 78}" width="40" height="40" rx="10" fill="#fff" stroke="#1A1A1A" stroke-width="2.5"/>
    <text x="110" y="${178 + i * 78}" font-family="${FONT}" font-size="20" fill="#1A1A1A">${esc(t)}</text>
    ${placeArt(r.pick(THEMES[theme]?.art ?? THEMES.nature.art), 470, 138 + i * 78, 60, "color", 1.8)}`).join("");
  return shell("Scavenger Hunt!", "Find each thing and tick the box. Ask a grown-up to join in!", body);
}

function drawing(seed: number, theme: string) {
  const r = rng(seed);
  const prompts = ["Draw yourself as a superhero", "Draw a house for a tiny mouse", "Finish the picture: add a body to this head", "Draw what lives under the sea",
    "Draw your favourite food with a face", "Design a new animal (half cat, half fish?)", "Draw a rocket for your teddy", "Draw the view from a cloud"];
  const chosen = r.shuffle(prompts).slice(0, 4);
  const body = chosen.map((t, i) => {
    const x = 40 + (i % 2) * 262, y = 140 + Math.floor(i / 2) * 330;
    return `<rect x="${x}" y="${y}" width="250" height="310" rx="18" fill="#fff" stroke="#1A1A1A" stroke-width="2.5" stroke-dasharray="8 6"/>
      <rect x="${x}" y="${y}" width="250" height="52" rx="18" fill="#FFF4C2"/><text x="${x + 125}" y="${y + 32}" text-anchor="middle" font-family="${FONT}" font-size="${t.length > 30 ? 12 : 14}" fill="#1A1A1A">${esc(t)}</text>
      ${t.startsWith("Finish") ? `<circle cx="${x + 125}" cy="${y + 120}" r="34" fill="#fff" stroke="#1A1A1A" stroke-width="3"/><circle cx="${x + 113}" cy="${y + 114}" r="4" fill="#1A1A1A"/><circle cx="${x + 137}" cy="${y + 114}" r="4" fill="#1A1A1A"/><path d="M${x + 113} ${y + 132} Q${x + 125} ${y + 142} ${x + 137} ${y + 132}" fill="none" stroke="#1A1A1A" stroke-width="3"/>` : ""}`;
  }).join("");
  return shell("Drawing Challenge", `Grab your pencils! A ${THEMES[theme]?.label.toLowerCase() ?? "creative"} warm-up for little artists.`, body);
}

function memory(seed: number, theme: string) {
  const r = rng(seed);
  const arts = r.shuffle(Object.keys(ART)).filter((k) => (THEMES[theme]?.art ?? []).includes(k) || true).slice(0, 6);
  const cards = r.shuffle([...arts, ...arts]);
  const body = cards.map((k, i) => {
    const x = 50 + (i % 3) * 170, y = 130 + Math.floor(i / 3) * 165;
    return `<rect x="${x}" y="${y}" width="155" height="150" rx="16" fill="#fff" stroke="#1A1A1A" stroke-width="2" stroke-dasharray="6 5"/>${placeArt(k, x + 32, y + 22, 92, "color", 2)}`;
  }).join("");
  return shell("Memory Match Cards", "Cut out the cards, turn them face down and find the matching pairs!", body);
}

export type ActivityType = "word-search" | "crossword" | "maze" | "logic" | "spot-difference" | "connect-dots" | "scavenger" | "drawing" | "memory" | "counting" | "vocabulary" | "colouring";
export const ACTIVITIES: { id: ActivityType; label: string; emoji: string }[] = [
  { id: "maze", label: "Maze", emoji: "🌀" }, { id: "word-search", label: "Word search", emoji: "🔍" }, { id: "crossword", label: "Crossword", emoji: "✏️" },
  { id: "connect-dots", label: "Dot-to-dot", emoji: "✨" }, { id: "spot-difference", label: "Spot the difference", emoji: "👀" }, { id: "logic", label: "Brain game", emoji: "🧠" },
  { id: "memory", label: "Memory game", emoji: "🃏" }, { id: "scavenger", label: "Scavenger hunt", emoji: "🗺️" }, { id: "drawing", label: "Drawing challenge", emoji: "🖍️" },
  { id: "counting", label: "Counting fun", emoji: "🍎" }, { id: "vocabulary", label: "Picture words", emoji: "📚" }, { id: "colouring", label: "Colouring page", emoji: "🎨" },
];

export const BOOK_PRESETS: { id: string; label: string; emoji: string; desc: string; activities: ActivityType[]; theme: string }[] = [
  { id: "puzzle", label: "Puzzle Book", emoji: "🧩", desc: "Word searches, crosswords and brain teasers", activities: ["word-search", "crossword", "logic", "word-search", "crossword", "logic"], theme: "animals" },
  { id: "maze", label: "Maze Book", emoji: "🌀", desc: "Twisty mazes from easy to tricky", activities: ["maze", "maze", "maze", "maze", "maze", "maze"], theme: "animals" },
  { id: "brain", label: "Brain Games", emoji: "🧠", desc: "Patterns, spot the difference and memory", activities: ["logic", "spot-difference", "memory", "logic", "spot-difference", "connect-dots"], theme: "space" },
  { id: "dots", label: "Dot-to-Dot", emoji: "✨", desc: "Join the dots and reveal the picture", activities: ["connect-dots", "connect-dots", "connect-dots", "connect-dots", "connect-dots", "connect-dots"], theme: "nature" },
  { id: "scavenger", label: "Scavenger Hunts", emoji: "🗺️", desc: "Indoor & outdoor hunts for curious explorers", activities: ["scavenger", "drawing", "scavenger", "drawing"], theme: "nature" },
  { id: "drawing", label: "Drawing Challenges", emoji: "🖍️", desc: "Creative prompts to spark imagination", activities: ["drawing", "drawing", "drawing", "colouring", "drawing"], theme: "cartoon" },
  { id: "memory", label: "Memory Games", emoji: "🃏", desc: "Cut-out cards for matching fun", activities: ["memory", "memory", "memory", "logic"], theme: "animals" },
  { id: "learning", label: "Learning Activity Book", emoji: "📚", desc: "Counting, words and thinking skills", activities: ["counting", "vocabulary", "logic", "counting", "vocabulary", "maze"], theme: "animals" },
  { id: "holiday", label: "Holiday Fun Pack", emoji: "🎉", desc: "Festive colouring, puzzles and hunts", activities: ["colouring", "word-search", "maze", "colouring", "scavenger", "drawing"], theme: "festivals" },
];

export interface ActivityPage { type: ActivityType; seed: number }

export function renderActivity(page: ActivityPage, theme: string, level: Level, childName?: string): string {
  const topic = theme === "underwater" ? "ocean" : theme === "space" ? "space" : theme === "nature" ? "nature" : "animals";
  switch (page.type) {
    case "scavenger": return scavenger(page.seed, theme);
    case "drawing": return drawing(page.seed, theme);
    case "memory": return memory(page.seed, theme);
    case "colouring": {
      const specs = themePages(theme === "festivals" || THEMES[theme] ? theme : "animals");
      return renderColouringPage(specs[page.seed % specs.length], { seed: page.seed, childName });
    }
    default: return worksheetById(page.type).render({ seed: page.seed, level, topic, childName });
  }
}

export function renderActivityCover(title: string, childName: string, theme: string) {
  const t = THEMES[theme] ?? THEMES.animals;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE_W} ${PAGE_H}" width="${PAGE_W}" height="${PAGE_H}">
  <rect width="100%" height="100%" fill="${t.color}"/>
  ${Array.from({ length: 14 }, (_, i) => `<path d="${starPath(40 + ((i * 97) % 520), 60 + ((i * 173) % 740), 10 + (i % 3) * 4, 5)}" fill="#fff" opacity="0.8"/>`).join("")}
  <rect x="50" y="90" width="495" height="190" rx="44" fill="#fff" stroke="#1A1A1A" stroke-width="4"/>
  <text x="297.5" y="170" text-anchor="middle" font-family="${FONT}" font-size="${title.length > 22 ? 30 : 40}" font-weight="700" fill="#1A1A1A">${esc(title)}</text>
  <text x="297.5" y="225" text-anchor="middle" font-family="${FONT}" font-size="20" fill="#B07D00">Puzzles • Games • Colouring • Fun</text>
  ${placeArt(t.art[0], 170, 320, 260, "color", 3)}${placeArt(t.art[1 % t.art.length], 60, 590, 130, "color", 2.4)}${placeArt(t.art[2 % t.art.length], 405, 590, 130, "color", 2.4)}
  ${childName ? `<text x="297.5" y="780" text-anchor="middle" font-family="${FONT}" font-size="30" font-weight="700" fill="#E9558E">${esc(childName)}'s Activity Book</text>` : ""}
  </svg>`;
}
