/**
 * Original illustration library. Every drawing is hand-authored vector art in a
 * 200x200 box, so it can be rendered in full colour (stickers, products) or as
 * clean line art (colouring pages) from the same source. No third-party or
 * branded characters.
 */
export type Shape =
  | { t: "c"; cx: number; cy: number; r: number; f: string; tr?: string }
  | { t: "e"; cx: number; cy: number; rx: number; ry: number; f: string; tr?: string }
  | { t: "r"; x: number; y: number; w: number; h: number; rx?: number; f: string; tr?: string }
  | { t: "p"; d: string; f: string; tr?: string };

export type ArtMode = "color" | "line";
export const INK = "#1A1A1A";

const c = (cx: number, cy: number, r: number, f: string, tr?: string): Shape => ({ t: "c", cx, cy, r, f, tr });
const e = (cx: number, cy: number, rx: number, ry: number, f: string, tr?: string): Shape => ({ t: "e", cx, cy, rx, ry, f, tr });
const r = (x: number, y: number, w: number, h: number, f: string, rx = 0, tr?: string): Shape => ({ t: "r", x, y, w, h, rx, f, tr });
const p = (d: string, f: string, tr?: string): Shape => ({ t: "p", d, f, tr });

const eyes = (x1: number, x2: number, y: number, rad = 5): Shape[] => [
  c(x1, y, rad, "ink"), c(x2, y, rad, "ink"), c(x1 + 1.6, y - 1.6, rad / 3, "#fff"), c(x2 + 1.6, y - 1.6, rad / 3, "#fff"),
];
const smile = (x: number, y: number, w = 10): Shape => p(`M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}`, "none");
const starPath = (cx: number, cy: number, R: number, ri: number) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? ri : R;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    d += `${i ? "L" : "M"}${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)} `;
  }
  return d + "Z";
};
const HEART = "M100 170 C40 130 15 95 30 62 C45 30 85 32 100 62 C115 32 155 30 170 62 C185 95 160 130 100 170 Z";
const CLOUD = "M50 140 Q20 140 22 112 Q25 88 52 90 Q58 58 92 60 Q118 40 140 68 Q172 62 176 94 Q196 104 186 128 Q178 142 156 140 Z";

export const ART: Record<string, { name: string; tags: string[]; shapes: Shape[] }> = {
  cat: { name: "Cat", tags: ["animals", "cartoon"], shapes: [
    p("M140 160 Q190 140 172 98", "none"), e(100, 150, 44, 38, "#FFB27F"),
    p("M66 66 L70 26 L96 52 Z", "#FFB27F"), p("M134 66 L130 26 L104 52 Z", "#FFB27F"),
    p("M72 56 L74 38 L88 50 Z", "#FF9EC2"), p("M128 56 L126 38 L112 50 Z", "#FF9EC2"),
    c(100, 86, 42, "#FFB27F"), ...eyes(86, 114, 82), p("M95 96 L105 96 L100 102 Z", "#F977A8"),
    p("M100 102 Q94 110 87 105 M100 102 Q106 110 113 105", "none"),
    p("M68 96 L46 91 M68 103 L46 105 M132 96 L154 91 M132 103 L154 105", "none"),
    c(76, 100, 6, "#FFC2D9"), c(124, 100, 6, "#FFC2D9"), e(80, 184, 13, 7, "#FFB27F"), e(120, 184, 13, 7, "#FFB27F"),
  ]},
  dog: { name: "Puppy", tags: ["animals", "cartoon"], shapes: [
    e(100, 160, 40, 32, "#F5D0A0"), c(84, 156, 10, "#D9A877"),
    c(100, 92, 42, "#F5D0A0"),
    p("M66 62 Q38 70 48 124 Q66 122 70 92 Z", "#B07B4F"), p("M134 62 Q162 70 152 124 Q134 122 130 92 Z", "#B07B4F"),
    e(100, 110, 21, 16, "#FFF4E6"), e(100, 100, 8, 6, "ink"), ...eyes(85, 115, 84), smile(100, 114, 8),
    p("M96 120 Q100 132 104 120 Z", "#F977A8"), e(82, 188, 12, 7, "#F5D0A0"), e(118, 188, 12, 7, "#F5D0A0"),
  ]},
  bunny: { name: "Bunny", tags: ["animals", "cartoon"], shapes: [
    e(82, 44, 13, 34, "#FFFFFF"), e(118, 44, 13, 34, "#FFFFFF"), e(82, 46, 6, 22, "#FFC2D9"), e(118, 46, 6, 22, "#FFC2D9"),
    e(100, 166, 38, 30, "#FFFFFF"), c(100, 102, 38, "#FFFFFF"), ...eyes(87, 113, 98),
    e(100, 110, 5, 4, "#F977A8"), p("M100 114 Q94 120 89 116 M100 114 Q106 120 111 116", "none"),
    r(96, 117, 8, 8, "#FFFFFF", 2), c(78, 112, 6, "#FFC2D9"), c(122, 112, 6, "#FFC2D9"), c(138, 172, 10, "#FFFFFF"),
  ]},
  bear: { name: "Teddy Bear", tags: ["animals", "cartoon"], shapes: [
    e(100, 162, 42, 32, "#D9A877"), e(100, 166, 22, 18, "#F5D0A0"),
    c(66, 60, 15, "#D9A877"), c(134, 60, 15, "#D9A877"), c(66, 60, 7, "#F5D0A0"), c(134, 60, 7, "#F5D0A0"),
    c(100, 96, 42, "#D9A877"), e(100, 112, 19, 14, "#F5D0A0"), e(100, 106, 7, 5, "ink"), ...eyes(84, 116, 90),
    smile(100, 116, 7), c(72, 108, 6, "#FFC2D9"), c(128, 108, 6, "#FFC2D9"),
  ]},
  owl: { name: "Owl", tags: ["animals", "nature"], shapes: [
    e(100, 112, 58, 70, "#BFA8FF"), e(100, 130, 34, 42, "#ECE4FF"),
    p("M50 60 L56 32 L76 52 Z", "#BFA8FF"), p("M150 60 L144 32 L124 52 Z", "#BFA8FF"),
    c(78, 80, 20, "#FFFFFF"), c(122, 80, 20, "#FFFFFF"), ...eyes(78, 122, 80, 8),
    p("M93 96 L107 96 L100 110 Z", "#FB9253"), p("M42 110 Q30 140 52 160 Z", "#9E7FF5"), p("M158 110 Q170 140 148 160 Z", "#9E7FF5"),
    p("M88 130 Q94 136 100 130 Q106 136 112 130 M88 148 Q94 154 100 148 Q106 154 112 148", "none"),
    p("M80 180 L80 190 M90 182 L90 192 M110 182 L110 192 M120 180 L120 190", "none"),
  ]},
  turtle: { name: "Turtle", tags: ["animals", "underwater"], shapes: [
    e(55, 150, 14, 10, "#7FDEB6"), e(145, 150, 14, 10, "#7FDEB6"), c(170, 112, 20, "#7FDEB6"), c(176, 108, 3.5, "ink"), smile(176, 118, 5),
    p("M30 130 Q100 30 170 130 Z", "#4CC795"), p("M30 130 L170 130", "none"),
    p("M100 62 L120 82 L110 110 L90 110 L80 82 Z M60 120 L80 82 M140 120 L120 82 M90 110 L84 130 M110 110 L116 130", "none"),
    p("M26 128 L12 122", "none"),
  ]},
  dino: { name: "Friendly Dino", tags: ["dinosaurs", "cartoon"], shapes: [
    p("M56 140 Q20 150 8 176 Q40 168 64 156 Z", "#7FDEB6"),
    r(66, 152, 18, 34, "#4CC795", 7), r(118, 152, 18, 34, "#4CC795", 7),
    e(104, 140, 56, 36, "#7FDEB6"),
    p("M128 126 Q146 64 160 52 Q184 42 188 62 Q186 78 166 74 Q160 100 154 132 Z", "#7FDEB6"),
    p("M66 112 L74 92 L84 108 Z M86 106 L96 86 L106 104 Z M108 106 L118 88 L126 108 Z", "#FFB27F"),
    c(174, 58, 4, "ink"), p("M168 68 Q176 72 183 66", "none"),
    e(104, 150, 30, 16, "#D6F7E8"), c(82, 128, 5, "#4CC795"), c(124, 124, 6, "#4CC795"),
  ]},
  trex: { name: "Little T-Rex", tags: ["dinosaurs"], shapes: [
    p("M60 120 Q20 130 10 160 Q40 150 70 140 Z", "#FFB27F"),
    r(76, 150, 18, 36, "#FB9253", 7), r(110, 150, 18, 36, "#FB9253", 7),
    e(100, 128, 44, 40, "#FFB27F"),
    p("M110 96 Q106 40 140 36 Q186 34 186 66 Q186 90 150 92 Q132 100 128 110 Z", "#FFB27F"),
    p("M150 80 L184 80", "none"), p("M156 80 L160 86 L164 80 M168 80 L172 86 L176 80", "none"),
    c(150, 56, 5, "ink"), p("M134 112 L150 118 L146 126 M134 124 L146 132", "none"),
    e(96, 134, 24, 22, "#FFE7D6"), p("M80 100 L84 86 L92 98 M94 92 L100 78 L106 92", "none"),
  ]},
  unicorn: { name: "Unicorn", tags: ["unicorns", "princesses"], shapes: [
    p("M60 180 Q52 112 84 80 Q100 60 130 62 Q162 66 166 94 Q168 114 148 114 Q128 114 120 106 Q116 144 126 180 Z", "#FFFFFF"),
    p("M84 80 Q56 70 56 102 Q48 122 62 140 Q46 154 58 180 L76 180 Q70 132 86 108 Z", "#D9CBFF"),
    p("M90 74 Q78 66 74 80 Q66 92 78 98 Z", "#FFC2D9"),
    p("M112 64 L126 16 L134 66 Z", "#FFDB52"), p("M116 52 L130 46 M119 38 L128 34", "none"),
    p("M100 70 L94 44 L114 62 Z", "#FFFFFF"),
    c(132, 86, 5, "ink"), p("M126 80 L122 74 M132 80 L132 73 M138 81 L142 75", "none"),
    c(158, 102, 2.5, "ink"), c(142, 100, 7, "#FFC2D9"), smile(150, 108, 6),
  ]},
  castle: { name: "Castle", tags: ["princesses"], shapes: [
    r(40, 90, 120, 95, "#FFE0EC"), r(22, 70, 34, 115, "#FFC2D9"), r(144, 70, 34, 115, "#FFC2D9"),
    p("M18 72 L39 28 L60 72 Z", "#BFA8FF"), p("M140 72 L161 28 L182 72 Z", "#BFA8FF"), p("M74 92 L100 44 L126 92 Z", "#9E7FF5"),
    r(76, 92, 48, 30, "#FFC2D9"), p("M84 185 L84 150 Q100 130 116 150 L116 185 Z", "#D9A877"),
    p("M39 28 L39 12 L52 17 L39 22 M161 28 L161 12 L174 17 L161 22 M100 44 L100 26 L114 31 L100 36", "#FFDB52"),
    r(32, 100, 14, 18, "#B5E1FF", 7), r(154, 100, 14, 18, "#B5E1FF", 7), c(100, 106, 8, "#B5E1FF"),
    p("M40 90 L40 82 L52 82 L52 90 M64 90 L64 82 L76 82 L76 90 M124 90 L124 82 L136 82 L136 90", "none"),
  ]},
  crown: { name: "Crown", tags: ["princesses"], shapes: [
    p("M30 150 L22 64 L64 104 L100 46 L136 104 L178 64 L170 150 Z", "#FFDB52"), r(30, 148, 140, 24, "#F5C518", 6),
    c(22, 62, 8, "#FF9EC2"), c(100, 44, 9, "#BFA8FF"), c(178, 62, 8, "#86CCFA"),
    p(starPath(100, 112, 14, 6), "#FF9EC2"), c(62, 126, 7, "#7FDEB6"), c(138, 126, 7, "#7FDEB6"),
    c(60, 160, 5, "#FF9EC2"), c(100, 160, 5, "#86CCFA"), c(140, 160, 5, "#FF9EC2"),
  ]},
  car: { name: "Car", tags: ["vehicles"], shapes: [
    p("M22 134 L38 102 Q48 86 70 86 L128 86 Q148 86 158 100 L172 116 Q186 118 186 132 L186 148 L22 148 Z", "#86CCFA"),
    p("M56 104 Q62 94 74 94 L96 94 L96 114 L48 114 Z", "#FFFFFF"), p("M104 94 L126 94 Q138 94 146 106 L150 114 L104 114 Z", "#FFFFFF"),
    c(64, 150, 20, "#5B5280"), c(64, 150, 8, "#FFFFFF"), c(148, 150, 20, "#5B5280"), c(148, 150, 8, "#FFFFFF"),
    c(178, 128, 5, "#FFDB52"), r(22, 128, 10, 8, "#FF9EC2", 2), p("M100 120 L114 120", "none"),
  ]},
  truck: { name: "Truck", tags: ["vehicles"], shapes: [
    r(14, 66, 106, 76, "#FFB27F", 8), p("M124 88 L158 88 L184 116 L184 142 L124 142 Z", "#86CCFA"),
    p("M132 96 L155 96 L172 116 L132 116 Z", "#FFFFFF"),
    c(48, 150, 18, "#5B5280"), c(48, 150, 7, "#FFFFFF"), c(156, 150, 18, "#5B5280"), c(156, 150, 7, "#FFFFFF"),
    r(30, 84, 74, 40, "#FFE7D6", 6), p(starPath(67, 104, 14, 6), "#FFDB52"), c(180, 132, 4, "#FFDB52"),
  ]},
  rocket: { name: "Rocket", tags: ["space", "vehicles"], shapes: [
    p("M78 132 Q100 196 122 132 Z", "#FB9253"), p("M86 132 Q100 172 114 132 Z", "#FFDB52"),
    p("M66 104 L38 148 L70 138 Z", "#9E7FF5"), p("M134 104 L162 148 L130 138 Z", "#9E7FF5"),
    p("M100 16 Q142 56 136 134 L64 134 Q58 56 100 16 Z", "#FF9EC2"),
    p("M100 16 Q118 32 126 48 L74 48 Q82 32 100 16 Z", "#D9CBFF"),
    c(100, 82, 18, "#B5E1FF"), c(100, 82, 11, "#DBF0FF"), r(70, 116, 60, 10, "#D9CBFF", 4),
  ]},
  planet: { name: "Planet", tags: ["space"], shapes: [
    p("M16 112 Q100 70 184 104", "none"),
    c(100, 100, 50, "#BFA8FF"), c(80, 82, 9, "#9E7FF5"), c(118, 120, 12, "#9E7FF5"), c(124, 76, 5, "#9E7FF5"),
    p("M14 104 Q8 134 100 128 Q192 120 186 100 Q182 92 166 92", "none"),
    p(starPath(30, 34, 10, 4), "#FFDB52"), p(starPath(170, 160, 9, 4), "#FFDB52"), c(168, 40, 4, "#FFDB52"),
  ]},
  star: { name: "Happy Star", tags: ["space", "cartoon", "unicorns"], shapes: [
    p(starPath(100, 106, 88, 40), "#FFDB52"), ...eyes(86, 114, 100, 6), smile(100, 118, 10),
    c(76, 116, 6, "#FFC2D9"), c(124, 116, 6, "#FFC2D9"),
  ]},
  moon: { name: "Sleepy Moon", tags: ["space"], shapes: [
    p("M120 20 Q50 30 46 100 Q48 170 124 180 Q76 150 78 100 Q80 52 120 20 Z", "#FFE98A"),
    p("M66 92 Q72 98 78 92", "none"), c(70, 116, 5, "#FFC2D9"), p(starPath(150, 60, 14, 6), "#FFDB52"), p(starPath(160, 140, 10, 4), "#FFDB52"),
  ]},
  fish: { name: "Fish", tags: ["underwater", "animals"], shapes: [
    p("M148 100 L186 68 L180 132 Z", "#FFB27F"), p("M36 100 Q88 36 150 100 Q88 164 36 100 Z", "#FFDB52"),
    p("M92 64 Q104 40 124 74 Z", "#FFB27F"), p("M96 136 Q104 154 120 128 Z", "#FFB27F"),
    c(66, 92, 6, "ink"), c(68, 90, 2, "#fff"), p("M86 80 Q100 100 86 120 M106 78 Q120 100 106 122", "none"),
    smile(52, 106, 6), c(30, 56, 6, "none"), c(20, 36, 4, "none"),
  ]},
  whale: { name: "Whale", tags: ["underwater", "animals"], shapes: [
    p("M158 110 Q174 80 192 70 Q186 96 196 106 Q176 106 166 124 Z", "#86CCFA"),
    p("M18 112 Q26 58 100 58 Q162 58 166 112 Q170 146 120 148 L44 148 Q18 144 18 112 Z", "#86CCFA"),
    p("M30 124 Q90 150 154 124 Q140 146 110 148 L46 148 Q30 140 30 124 Z", "#DBF0FF"),
    p("M84 52 Q80 30 64 26 M84 52 Q88 30 106 26 M84 52 L84 34", "none"), c(56, 100, 6, "ink"), smile(60, 114, 8),
    p("M90 118 Q100 128 110 116 Z", "#52B0EE"),
  ]},
  octopus: { name: "Octopus", tags: ["underwater", "animals"], shapes: [
    p("M60 110 Q40 150 22 156 Q44 168 70 128 M80 118 Q70 170 54 184 Q86 180 92 124 M108 124 Q114 180 146 184 Q130 170 120 118 M130 128 Q156 168 178 156 Q160 150 140 110", "#FF9EC2"),
    e(100, 82, 54, 54, "#FF9EC2"), ...eyes(82, 118, 84, 7), smile(100, 102, 10), c(70, 100, 7, "#FFC2D9"), c(130, 100, 7, "#FFC2D9"),
    c(92, 50, 6, "#FFC2D9"), c(112, 42, 4, "#FFC2D9"),
  ]},
  flower: { name: "Flower", tags: ["nature"], shapes: [
    p("M100 112 Q96 150 100 192", "none"), p("M100 160 Q70 140 60 156 Q80 172 100 160 Z", "#7FDEB6"), p("M100 150 Q130 130 140 146 Q120 162 100 150 Z", "#7FDEB6"),
    ...[0, 60, 120, 180, 240, 300].map((a) => e(100, 52, 20, 30, "#FF9EC2", `rotate(${a} 100 82)`)),
    c(100, 82, 22, "#FFDB52"), ...eyes(92, 108, 78, 3.5), smile(100, 88, 6),
  ]},
  tree: { name: "Tree", tags: ["nature"], shapes: [
    p("M88 190 L92 120 L108 120 L112 190 Z", "#B07B4F"), c(100, 78, 44, "#7FDEB6"), c(62, 104, 30, "#7FDEB6"), c(138, 104, 30, "#7FDEB6"), c(100, 112, 30, "#7FDEB6"),
    c(80, 70, 7, "#F977A8"), c(118, 92, 7, "#F977A8"), c(72, 112, 7, "#F977A8"), c(132, 62, 7, "#F977A8"), p("M30 190 L170 190", "none"),
  ]},
  sun: { name: "Sunshine", tags: ["nature", "cartoon"], shapes: [
    ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => p("M92 30 L100 6 L108 30 Z", "#FFB27F", `rotate(${a} 100 100)`)),
    c(100, 100, 56, "#FFDB52"), ...eyes(82, 118, 92, 6), smile(100, 112, 14), c(68, 110, 8, "#FFC2D9"), c(132, 110, 8, "#FFC2D9"),
  ]},
  rainbow: { name: "Rainbow", tags: ["unicorns", "nature"], shapes: [
    p("M14 150 A86 86 0 0 1 186 150 L168 150 A68 68 0 0 0 32 150 Z", "#FF9EC2"),
    p("M32 150 A68 68 0 0 1 168 150 L150 150 A50 50 0 0 0 50 150 Z", "#FFDB52"),
    p("M50 150 A50 50 0 0 1 150 150 L132 150 A32 32 0 0 0 68 150 Z", "#7FDEB6"),
    p("M68 150 A32 32 0 0 1 132 150 L116 150 A16 16 0 0 0 84 150 Z", "#86CCFA"),
    p("M2 160 Q0 140 20 140 Q26 124 44 134 Q60 134 58 152 Q60 166 44 166 L14 166 Q2 166 2 160 Z", "#FFFFFF"),
    p("M142 160 Q140 140 160 140 Q166 124 184 134 Q200 134 198 152 Q200 166 184 166 L154 166 Q142 166 142 160 Z", "#FFFFFF"),
  ]},
  cloud: { name: "Cloud Friend", tags: ["cartoon", "nature"], shapes: [p(CLOUD, "#DBF0FF"), ...eyes(86, 118, 106, 5), smile(102, 118, 8), c(72, 118, 6, "#FFC2D9"), c(132, 118, 6, "#FFC2D9")] },
  heart: { name: "Heart", tags: ["cartoon", "unicorns"], shapes: [p(HEART, "#FF9EC2"), ...eyes(84, 116, 88, 5), smile(100, 104, 9), p("M50 62 Q56 50 68 48", "none")] },
  butterfly: { name: "Butterfly", tags: ["nature", "animals"], shapes: [
    p("M100 96 Q60 20 24 50 Q10 90 100 104 Z", "#BFA8FF"), p("M100 96 Q140 20 176 50 Q190 90 100 104 Z", "#BFA8FF"),
    p("M100 106 Q50 110 44 146 Q60 176 100 114 Z", "#FF9EC2"), p("M100 106 Q150 110 156 146 Q140 176 100 114 Z", "#FF9EC2"),
    c(60, 66, 10, "#FFDB52"), c(140, 66, 10, "#FFDB52"), c(66, 138, 7, "#86CCFA"), c(134, 138, 7, "#86CCFA"),
    e(100, 112, 8, 38, "#5B5280"), p("M96 76 Q86 52 78 48 M104 76 Q114 52 122 48", "none"), c(78, 48, 3, "ink"), c(122, 48, 3, "ink"),
  ]},
  ladybug: { name: "Ladybug", tags: ["nature", "animals"], shapes: [
    c(100, 58, 26, "#5B5280"), c(90, 54, 4, "#fff"), c(110, 54, 4, "#fff"), p("M88 36 Q80 16 70 16 M112 36 Q120 16 130 16", "none"),
    c(100, 116, 64, "#F977A8"), p("M100 52 L100 180", "none"),
    c(72, 96, 10, "ink"), c(128, 96, 10, "ink"), c(68, 136, 9, "ink"), c(132, 136, 9, "ink"), c(100, 150, 0.01, "ink"),
  ]},
  cake: { name: "Birthday Cake", tags: ["festivals"], shapes: [
    r(30, 120, 140, 60, "#FFC2D9", 10), r(46, 78, 108, 46, "#FFE7D6", 10),
    p("M46 92 Q55 104 64 92 Q73 104 82 92 Q91 104 100 92 Q109 104 118 92 Q127 104 136 92 Q145 104 154 92 L154 82 Q154 78 150 78 L50 78 Q46 78 46 82 Z", "#FFFFFF"),
    p("M30 136 Q42 150 54 136 Q66 150 78 136 Q90 150 102 136 Q114 150 126 136 Q138 150 150 136 Q160 148 170 136 L170 128 Q170 120 160 120 L40 120 Q30 120 30 128 Z", "#FF9EC2"),
    r(66, 46, 10, 32, "#86CCFA", 3), r(95, 40, 10, 38, "#7FDEB6", 3), r(124, 46, 10, 32, "#FFDB52", 3),
    p("M71 44 Q64 34 71 22 Q78 34 71 44 Z", "#FB9253"), p("M100 38 Q93 28 100 16 Q107 28 100 38 Z", "#FB9253"), p("M129 44 Q122 34 129 22 Q136 34 129 44 Z", "#FB9253"),
    c(60, 160, 5, "#FFFFFF"), c(100, 162, 5, "#FFFFFF"), c(140, 160, 5, "#FFFFFF"), r(18, 178, 164, 10, "#D9CBFF", 5),
  ]},
  balloon: { name: "Balloons", tags: ["festivals"], shapes: [
    p("M70 120 Q76 160 100 192 M130 120 Q124 160 100 192 M100 110 L100 192", "none"),
    e(68, 72, 32, 40, "#FF9EC2"), e(132, 72, 32, 40, "#86CCFA"), e(100, 62, 32, 40, "#FFDB52"),
    p("M64 112 L72 112 L68 120 Z M128 112 L136 112 L132 120 Z M96 102 L104 102 L100 110 Z", "#FB9253"),
    p("M56 56 Q60 46 68 44 M88 46 Q92 36 100 34 M120 56 Q124 46 132 44", "none"),
  ]},
  gift: { name: "Gift Box", tags: ["festivals"], shapes: [
    r(30, 90, 140, 96, "#BFA8FF", 8), r(22, 70, 156, 28, "#D9CBFF", 8), r(90, 70, 20, 116, "#FF9EC2"),
    p("M100 70 Q60 30 56 54 Q56 70 100 70 Z", "#FF9EC2"), p("M100 70 Q140 30 144 54 Q144 70 100 70 Z", "#FF9EC2"),
    c(56, 136, 6, "#FFDB52"), c(144, 150, 6, "#FFDB52"), c(60, 164, 4, "#FFFFFF"),
  ]},
  diya: { name: "Festival Lamp", tags: ["festivals"], shapes: [
    p("M100 96 Q80 70 100 30 Q120 70 100 96 Z", "#FFB27F"), p("M100 92 Q90 76 100 52 Q110 76 100 92 Z", "#FFDB52"),
    p("M30 110 Q100 100 170 110 Q160 160 100 164 Q40 160 30 110 Z", "#FB9253"),
    p("M30 110 Q100 124 170 110", "none"), p("M52 130 Q60 138 68 130 Q76 138 84 130 Q92 138 100 130 Q108 138 116 130 Q124 138 132 130 Q140 138 148 130", "none"),
    r(76, 164, 48, 12, "#E8722E", 4), c(40, 60, 4, "#FFDB52"), c(160, 52, 5, "#FFDB52"), p(starPath(150, 80, 8, 3), "#FFDB52"),
  ]},
  apple: { name: "Apple", tags: ["nature"], shapes: [
    p("M100 60 Q60 36 40 76 Q24 128 66 170 Q84 186 100 174 Q116 186 134 170 Q176 128 160 76 Q140 36 100 60 Z", "#F977A8"),
    p("M100 60 Q98 40 108 24", "none"), p("M104 42 Q124 22 146 34 Q128 52 104 42 Z", "#7FDEB6"), p("M60 90 Q58 76 70 70", "none"),
  ]},
  house: { name: "House", tags: ["cartoon"], shapes: [
    r(40, 90, 120, 96, "#FFE7D6"), p("M24 96 L100 30 L176 96 Z", "#F977A8"), r(84, 130, 32, 56, "#D9A877", 4),
    r(52, 108, 24, 24, "#B5E1FF", 3), r(124, 108, 24, 24, "#B5E1FF", 3), p("M64 108 L64 132 M52 120 L76 120 M136 108 L136 132 M124 120 L148 120", "none"),
    r(130, 44, 16, 30, "#FFB27F"), c(110, 160, 3, "ink"), p("M10 186 L190 186", "none"),
  ]},
  bee: { name: "Busy Bee", tags: ["nature", "animals"], shapes: [
    e(76, 70, 26, 34, "#DBF0FF", "rotate(-25 76 70)"), e(124, 70, 26, 34, "#DBF0FF", "rotate(25 124 70)"),
    e(100, 118, 56, 44, "#FFDB52"), p("M76 80 Q70 118 76 156 L92 160 Q86 118 92 76 Z M110 76 Q116 118 110 160 L126 156 Q132 118 126 80 Z", "#5B5280"),
    p("M156 118 L174 118 L156 128 Z", "#5B5280"), c(58, 108, 5, "ink"), smile(56, 124, 6), p("M60 82 Q52 60 40 58 M70 78 Q68 56 62 48", "none"),
  ]},
};

export const ART_KEYS = Object.keys(ART);

export const THEMES: Record<string, { label: string; emoji: string; art: string[]; color: string }> = {
  animals: { label: "Animals", emoji: "🐾", art: ["cat", "dog", "bunny", "bear", "owl", "turtle", "bee"], color: "#FFE7D6" },
  dinosaurs: { label: "Dinosaurs", emoji: "🦕", art: ["dino", "trex", "dino", "trex"], color: "#D6F7E8" },
  princesses: { label: "Princesses", emoji: "👑", art: ["castle", "crown", "unicorn", "heart"], color: "#FFE0EC" },
  unicorns: { label: "Unicorns", emoji: "🦄", art: ["unicorn", "rainbow", "star", "heart", "cloud"], color: "#ECE4FF" },
  vehicles: { label: "Cars & Trucks", emoji: "🚗", art: ["car", "truck", "rocket"], color: "#DBF0FF" },
  space: { label: "Space", emoji: "🚀", art: ["rocket", "planet", "star", "moon"], color: "#ECE4FF" },
  underwater: { label: "Underwater World", emoji: "🐠", art: ["fish", "whale", "octopus", "turtle"], color: "#DBF0FF" },
  nature: { label: "Nature", emoji: "🌸", art: ["flower", "tree", "sun", "butterfly", "ladybug", "bee", "apple"], color: "#D6F7E8" },
  festivals: { label: "Festivals", emoji: "🎉", art: ["cake", "balloon", "gift", "diya"], color: "#FFF4C2" },
  alphabet: { label: "Alphabet", emoji: "🔤", art: ["apple", "bear", "cat", "dog"], color: "#FFF4C2" },
  numbers: { label: "Numbers", emoji: "🔢", art: ["star", "fish", "heart", "flower"], color: "#FFE7D6" },
  cartoon: { label: "Cartoon Friends", emoji: "😊", art: ["cat", "bear", "sun", "cloud", "star", "house"], color: "#FFE0EC" },
};

function shapeToSvg(s: Shape, mode: ArtMode, stroke: number): string {
  let fill = s.f;
  if (fill === "ink") fill = mode === "line" ? "#222" : INK;
  else if (fill !== "none" && mode === "line") fill = s.f === "#fff" ? "#fff" : "#fff";
  const sk = mode === "line" ? "#222" : INK;
  // tiny white eye highlights do not need outlines
  const noStroke = s.f === "#fff" || s.f === "ink";
  const common = `fill="${fill}" ${noStroke ? "" : `stroke="${sk}" stroke-width="${stroke}"`} stroke-linecap="round" stroke-linejoin="round"${s.tr ? ` transform="${s.tr}"` : ""}`;
  switch (s.t) {
    case "c": return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" ${common}/>`;
    case "e": return `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" ${common}/>`;
    case "r": return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.rx ?? 0}" ${common}/>`;
    case "p": return `<path d="${s.d}" ${common}/>`;
  }
}

/** Inner SVG markup (no <svg> wrapper) for a 200x200 drawing. */
export function artInner(key: string, mode: ArtMode = "color", stroke?: number): string {
  const a = ART[key] ?? ART.star;
  const sw = stroke ?? (mode === "line" ? 3.5 : 3);
  return a.shapes.map((s) => shapeToSvg(s, mode, sw)).join("");
}

export function artSvg(key: string, mode: ArtMode = "color", size = 200): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}">${artInner(key, mode)}</svg>`;
}

export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const artDataUrl = (key: string, mode: ArtMode = "color", size = 200) => svgDataUrl(artSvg(key, mode, size));

/** Place art inside a larger SVG at x,y with given size. */
export function placeArt(key: string, x: number, y: number, size: number, mode: ArtMode = "line", stroke?: number) {
  const s = size / 200;
  // keep visual line width roughly constant regardless of scale
  const sw = (stroke ?? (mode === "line" ? 2.6 : 2.4)) / s;
  return `<g transform="translate(${x} ${y}) scale(${s})">${artInner(key, mode, sw)}</g>`;
}

export const HEART_PATH = HEART;
export const CLOUD_PATH = CLOUD;
export { starPath };
