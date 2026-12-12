import { HEART_PATH, CLOUD_PATH, starPath } from "./art";

/** Sticker outlines in a 200x200 box. */
export const STICKER_SHAPES: Record<string, { label: string; path: string }> = {
  circle: { label: "Circle", path: "M100 4 A96 96 0 1 1 99.9 4 Z" },
  square: { label: "Square", path: "M30 6 H170 Q194 6 194 30 V170 Q194 194 170 194 H30 Q6 194 6 170 V30 Q6 6 30 6 Z" },
  label: { label: "Label", path: "M24 50 H176 Q196 50 196 70 V130 Q196 150 176 150 H24 Q4 150 4 130 V70 Q4 50 24 50 Z" },
  heart: { label: "Heart", path: "M100 186 C30 140 2 100 18 60 C34 18 82 20 100 54 C118 20 166 18 182 60 C198 100 170 140 100 186 Z" },
  star: { label: "Star", path: starPath(100, 106, 98, 48) },
  cloud: { label: "Cloud", path: "M42 160 Q4 160 6 124 Q8 92 42 92 Q48 46 92 46 Q126 22 154 58 Q194 54 194 98 Q200 120 190 140 Q180 160 154 160 Z" },
  flower: { label: "Flower", path: Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * i, a2 = a + Math.PI / 4;
    const p = (ang: number, r: number) => `${(100 + r * Math.cos(ang)).toFixed(1)} ${(100 + r * Math.sin(ang)).toFixed(1)}`;
    return `${i ? "" : `M${p(a, 74)} `}Q${p(a + Math.PI / 8, 128)} ${p(a2, 74)}`;
  }).join(" ") + " Z" },
  bear: { label: "Bear", path: "M52 30 A26 26 0 0 1 84 44 Q100 40 116 44 A26 26 0 0 1 148 30 A26 26 0 0 1 160 72 Q186 100 180 136 Q170 190 100 192 Q30 190 20 136 Q14 100 40 72 A26 26 0 0 1 52 30 Z" },
  cat: { label: "Cat", path: "M28 20 L72 52 Q100 44 128 52 L172 20 L176 90 Q194 116 186 146 Q172 192 100 192 Q28 192 14 146 Q6 116 24 90 Z" },
  bunny: { label: "Bunny", path: "M66 8 Q88 8 88 52 L88 76 Q100 74 112 76 L112 52 Q112 8 134 8 Q156 8 150 62 L144 84 Q184 104 182 144 Q178 192 100 192 Q22 192 18 144 Q16 104 56 84 L50 62 Q44 8 66 8 Z" },
};
export { HEART_PATH, CLOUD_PATH };

export const STICKER_FONTS = [
  { id: "Fredoka", css: "var(--font-display), 'Comic Sans MS', sans-serif", label: "Bubbly" },
  { id: "Comic Sans MS", css: "'Comic Sans MS','Chalkboard SE',cursive", label: "Playful" },
  { id: "Arial Black", css: "'Arial Black',Arial,sans-serif", label: "Bold" },
  { id: "Georgia", css: "Georgia,serif", label: "Storybook" },
  { id: "Trebuchet MS", css: "'Trebuchet MS',sans-serif", label: "Clean" },
  { id: "Courier New", css: "'Courier New',monospace", label: "Typewriter" },
];

export const PASTELS = ["#FFFFFF", "#FFE0EC", "#FFC2D9", "#ECE4FF", "#D9CBFF", "#DBF0FF", "#B5E1FF", "#D6F7E8", "#AEEED2", "#FFE7D6", "#FFCFAE", "#FFF4C2", "#FFE98A", "#1A1A1A"];
export const INKS = ["#1A1A1A", "#E9558E", "#7C5CE0", "#2D8FD3", "#27A673", "#E8722E", "#D9A400", "#FFFFFF", "#000000"];

export const EMOJI_GROUPS: Record<string, string[]> = {
  Faces: ["😊", "😍", "🤩", "😎", "🥳", "😺", "🤗", "😇"],
  Animals: ["🐶", "🐱", "🐰", "🐻", "🐼", "🦊", "🐯", "🐸", "🐧", "🦉", "🐝", "🦋"],
  Dinosaurs: ["🦕", "🦖", "🥚", "🌋"],
  Unicorns: ["🦄", "🌈", "✨", "💖", "⭐", "🌟"],
  Vehicles: ["🚗", "🚒", "🚜", "🚂", "✈️", "🚁", "🚲", "🚀"],
  Space: ["🚀", "🪐", "🌙", "☀️", "⭐", "🛸", "☄️", "🌍"],
  Flowers: ["🌸", "🌼", "🌷", "🌻", "🍀", "🌺"],
  Fun: ["🎈", "🎂", "🎁", "🏆", "🎨", "📚", "⚽", "🎵", "🍦", "🍓", "👑", "💎"],
};

export type ElType = "text" | "art" | "emoji" | "image";
export interface StickerEl {
  id: string; type: ElType; x: number; y: number; rotation: number; scale: number;
  text?: string; font?: string; fontSize?: number; fill?: string; stroke?: string; strokeWidth?: number;
  art?: string; src?: string; w?: number; h?: number;
}
export interface StickerDesign {
  id: string; name: string; shape: string; bg: string; bg2?: string; border: string; borderWidth: number; dashed?: boolean; whiteEdge: boolean; elements: StickerEl[];
}
export interface StickerSheet { paper: "a4" | "letter" | "4x6" | "5x7"; sizeMm: number; gapMm: number; stickers: StickerDesign[]; slots: number[] }

export const SHEET_PAPERS: Record<StickerSheet["paper"], { label: string; w: number; h: number }> = {
  a4: { label: "A4 sheet", w: 210, h: 297 }, letter: { label: "US Letter", w: 215.9, h: 279.4 }, "4x6": { label: "4 × 6 in", w: 101.6, h: 152.4 }, "5x7": { label: "5 × 7 in", w: 127, h: 177.8 },
};
export const STICKER_SIZES = [25, 38, 50, 64, 76];
export const SHEET_MARGIN_MM = 10;

export function sheetGrid(sheet: Pick<StickerSheet, "paper" | "sizeMm" | "gapMm">) {
  const p = SHEET_PAPERS[sheet.paper];
  const usableW = p.w - SHEET_MARGIN_MM * 2, usableH = p.h - SHEET_MARGIN_MM * 2;
  const cols = Math.max(1, Math.floor((usableW + sheet.gapMm) / (sheet.sizeMm + sheet.gapMm)));
  const rows = Math.max(1, Math.floor((usableH + sheet.gapMm) / (sheet.sizeMm + sheet.gapMm)));
  const offX = (p.w - (cols * sheet.sizeMm + (cols - 1) * sheet.gapMm)) / 2;
  const offY = (p.h - (rows * sheet.sizeMm + (rows - 1) * sheet.gapMm)) / 2;
  return { cols, rows, count: cols * rows, offX, offY, paper: p };
}

let n = 0;
export const uid = (p = "el") => `${p}_${Date.now().toString(36)}_${(n++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const T = (text: string, y: number, size: number, fill = "#1A1A1A", font = "Fredoka", extra: Partial<StickerEl> = {}): StickerEl =>
  ({ id: uid(), type: "text", x: 200, y, rotation: 0, scale: 1, text, font, fontSize: size, fill, ...extra });
const A = (art: string, x: number, y: number, s = 1, rotation = 0): StickerEl => ({ id: uid(), type: "art", art, x, y, rotation, scale: s });
const E = (emoji: string, x: number, y: number, s = 1, rotation = 0): StickerEl => ({ id: uid(), type: "emoji", text: emoji, x, y, rotation, scale: s, fontSize: 60 });

export function blankSticker(): StickerDesign {
  return { id: uid("st"), name: "My sticker", shape: "circle", bg: "#FFE0EC", border: "#1A1A1A", borderWidth: 6, whiteEdge: true, elements: [] };
}

/** Ready-made templates. Editor canvas is 400x400; element x/y are centre points. */
export const STICKER_TEMPLATES: { id: string; name: string; category: string; design: () => StickerDesign }[] = [
  { id: "name-unicorn", name: "Unicorn Name Sticker", category: "Name stickers", design: () => ({ ...blankSticker(), name: "Unicorn name", shape: "circle", bg: "#ECE4FF", bg2: "#FFE0EC", elements: [A("unicorn", 200, 160, 1.1), T("Aanya", 300, 54, "#7C5CE0")] }) },
  { id: "name-dino", name: "Dino Name Label", category: "Name stickers", design: () => ({ ...blankSticker(), name: "Dino label", shape: "label", bg: "#D6F7E8", elements: [A("dino", 90, 200, 0.75), T("Kabir", 205, 58, "#27A673", "Fredoka", { x: 255 })] }) },
  { id: "school-label", name: "School Book Label", category: "School labels", design: () => ({ ...blankSticker(), name: "School label", shape: "label", bg: "#DBF0FF", elements: [T("This book belongs to", 160, 22, "#2D8FD3"), T("Meera • Class 2B", 222, 40, "#1A1A1A")] }) },
  { id: "school-pencil", name: "Pencil Box Label", category: "School labels", design: () => ({ ...blankSticker(), name: "Pencil label", shape: "square", bg: "#FFF4C2", elements: [E("✏️", 200, 130, 1.3), T("Rohan's", 250, 46, "#E8722E"), T("Pencils", 305, 32, "#1A1A1A")] }) },
  { id: "bday-cake", name: "Happy Birthday Cake", category: "Birthday stickers", design: () => ({ ...blankSticker(), name: "Birthday cake", shape: "circle", bg: "#FFE0EC", bg2: "#FFF4C2", elements: [A("cake", 200, 170, 1.05), T("Happy 5th Birthday!", 310, 30, "#E9558E")] }) },
  { id: "bday-thanks", name: "Thank You for Coming", category: "Birthday stickers", design: () => ({ ...blankSticker(), name: "Party thanks", shape: "flower", bg: "#FFF4C2", elements: [T("Thank you", 175, 44, "#E9558E"), T("for coming!", 225, 30, "#7C5CE0"), E("🎈", 200, 290, 0.8)] }) },
  { id: "reward-star", name: "Super Star Reward", category: "Reward stickers", design: () => ({ ...blankSticker(), name: "Super star", shape: "star", bg: "#FFE98A", border: "#D9A400", elements: [T("Super", 190, 40, "#1A1A1A"), T("Star!", 240, 50, "#E9558E")] }) },
  { id: "reward-wow", name: "Great Job Badge", category: "Reward stickers", design: () => ({ ...blankSticker(), name: "Great job", shape: "circle", bg: "#D6F7E8", bg2: "#DBF0FF", elements: [E("🏆", 200, 140, 1.2), T("Great Job!", 250, 46, "#27A673"), T("Keep shining", 300, 24, "#2D8FD3")] }) },
  { id: "planner-homework", name: "Homework Time", category: "Planner stickers", design: () => ({ ...blankSticker(), name: "Homework", shape: "label", bg: "#ECE4FF", elements: [E("📚", 90, 200, 0.9), T("Homework", 200, 40, "#7C5CE0", "Fredoka", { x: 250 })] }) },
  { id: "planner-swim", name: "Swim Class", category: "Planner stickers", design: () => ({ ...blankSticker(), name: "Swim class", shape: "label", bg: "#DBF0FF", elements: [A("fish", 90, 200, 0.55), T("Swim class", 200, 38, "#2D8FD3", "Fredoka", { x: 255 })] }) },
  { id: "char-bear", name: "Cuddly Bear", category: "Character stickers", design: () => ({ ...blankSticker(), name: "Cuddly bear", shape: "bear", bg: "#FFE7D6", elements: [A("bear", 200, 215, 1.15)] }) },
  { id: "char-cat", name: "Kitty Friend", category: "Character stickers", design: () => ({ ...blankSticker(), name: "Kitty", shape: "cat", bg: "#FFE0EC", elements: [A("cat", 200, 225, 1.05)] }) },
  { id: "cartoon-me", name: "Personalised Cartoon", category: "Personalised cartoon", design: () => ({ ...blankSticker(), name: "Cartoon me", shape: "cloud", bg: "#DBF0FF", elements: [A("sun", 120, 180, 0.6, -10), T("Hi, I'm Zoya!", 250, 38, "#1A1A1A", "Fredoka", { x: 235 }), E("💖", 310, 140, 0.6, 12)] }) },
  { id: "space-rocket", name: "Space Explorer", category: "Character stickers", design: () => ({ ...blankSticker(), name: "Space explorer", shape: "circle", bg: "#1A1A1A", border: "#BFA8FF", elements: [A("rocket", 170, 190, 1, 20), E("⭐", 290, 110, 0.6), E("🪐", 300, 270, 0.7), T("Explorer", 330, 34, "#FFDB52")] }) },
];
