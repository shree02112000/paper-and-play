import type { Product, Review, Category, SiteContent, AmazonLink, StickerTemplate, ProductType, Fulfilment, GeneratorSpec, AmazonOffer } from "./types";

const now = () => new Date().toISOString();
let i = 0;
function P(slug: string, title: string, type: ProductType, theme: string, ages: string[], price: number, fulfilment: Fulfilment, art: string, color: string,
  description: string, highlights: string[], flags: Partial<Product> = {}, generator?: GeneratorSpec, amazon?: AmazonOffer[]): Product {
  i++;
  return {
    id: `prd_${String(i).padStart(3, "0")}`, slug, title, type, theme, ages, price, mrp: Math.round(price * 1.35), currency: "INR", fulfilment, description, highlights, art, color,
    rating: [4.9, 4.8, 4.7, 4.9, 4.6][i % 5], reviewCount: 18 + ((i * 37) % 240), active: true, generator, amazon, createdAt: new Date(Date.now() - i * 86400000).toISOString(), ...flags,
  };
}
const az = (query: string, label: string): AmazonOffer[] => [{ marketplace: "in", query, label }];

export const SEED_PRODUCTS: Product[] = [
  P("dino-adventure-colouring-book", "Dino Adventure Colouring Book", "colouring-book", "dinosaurs", ["2-4", "5-7"], 149, "both", "dino", "#D6F7E8",
    "Friendly dinosaurs stomping through volcanoes, jungles and swamps. Thick, simple outlines for little hands.", ["12 printable pages + cover", "Bold outlines, ages 2–7", "Instant PDF download"],
    { featured: true, bestseller: true, pages: 12 }, { kind: "colouring", theme: "dinosaurs", pages: 12 }, az("crayons for kids non toxic", "Pair it with jumbo crayons")),
  P("unicorn-dreams-colouring-book", "Unicorn Dreams Colouring Book", "colouring-book", "unicorns", ["5-7", "8-10"], 149, "both", "unicorn", "#ECE4FF",
    "Rainbows, stars and gentle unicorns in a dreamy colouring adventure.", ["12 printable pages + cover", "Personalised cover option", "A4 & US Letter"],
    { featured: true, trending: true, pages: 12, personalisable: true }, { kind: "colouring", theme: "unicorns", pages: 12 }, az("glitter gel pens for kids", "Add sparkly gel pens")),
  P("space-explorer-colouring-book", "Space Explorer Colouring Book", "colouring-book", "space", ["5-7", "8-10"], 129, "digital", "rocket", "#DBF0FF",
    "Blast off with rockets, planets and sleepy moons.", ["10 printable pages", "Fun space facts on the cover", "Instant download"],
    { featured: true, isNew: true, pages: 10 }, { kind: "colouring", theme: "space", pages: 10 }),
  P("ocean-friends-colouring-book", "Ocean Friends Colouring Book", "colouring-book", "underwater", ["2-4", "5-7"], 129, "digital", "whale", "#DBF0FF",
    "Whales, turtles and happy fish under the sea.", ["10 printable pages", "Big simple shapes", "Instant download"], { trending: true, pages: 10 }, { kind: "colouring", theme: "underwater", pages: 10 }),
  P("abc-alphabet-colouring-book", "ABC Alphabet Colouring Book", "colouring-book", "alphabet", ["2-4", "5-7"], 199, "both", "apple", "#FFF4C2",
    "A to Z letters with a picture for every sound — colour while you learn.", ["26 letter pages + cover", "Phonics friendly", "Classroom licence"],
    { bestseller: true, pages: 26 }, { kind: "colouring", theme: "alphabet", pages: 26 }, az("alphabet colouring book for kids", "Printed alphabet books on Amazon")),
  P("counting-123-colouring-book", "Counting 1-2-3 Colouring Book", "colouring-book", "numbers", ["2-4", "5-7"], 129, "digital", "star", "#FFE7D6",
    "Numbers 1 to 10 with things to count and colour.", ["10 number pages", "Counting practice", "Instant download"], { isNew: true, pages: 10 }, { kind: "colouring", theme: "numbers", pages: 10 }),
  P("unicorn-sticker-sheet", "Unicorn Magic Sticker Sheet", "sticker-sheet", "unicorns", ["2-4", "5-7", "8-10"], 99, "both", "unicorn", "#FFE0EC",
    "A printable sheet of unicorn, rainbow and star stickers. Print on sticker paper at home.", ["24 stickers per A4 sheet", "Transparent PNG + print PDF", "Works on any inkjet"],
    { bestseller: true, trending: true }, { kind: "sticker", theme: "unicorns" }, az("printable sticker paper A4 inkjet", "Printable sticker paper")),
  P("dino-sticker-sheet", "Dino Stomp Sticker Sheet", "sticker-sheet", "dinosaurs", ["2-4", "5-7"], 99, "both", "trex", "#D6F7E8",
    "Roar-some dinosaur stickers for notebooks and reward charts.", ["24 stickers per sheet", "Print at home", "Instant download"], { bestseller: true }, { kind: "sticker", theme: "dinosaurs" }, az("printable sticker paper A4 inkjet", "Printable sticker paper")),
  P("personalised-name-stickers", "Personalised Name Stickers", "name-stickers", "cartoon", ["2-4", "5-7", "8-10", "11-12"], 0, "digital", "star", "#FFF4C2",
    "Design name labels for books, bottles and lunch boxes in our Sticker Studio — free to design, free to download.", ["Design in the Sticker Studio", "Any name, any colour", "Free"],
    { personalisable: true, featured: true }),
  P("school-label-stickers", "School Label Sticker Pack", "name-stickers", "cartoon", ["5-7", "8-10", "11-12"], 79, "both", "house", "#DBF0FF",
    "Book, pencil-box and notebook labels ready for the school year.", ["30 labels per sheet", "Editable names", "A4 & Letter"], { personalisable: true }, { kind: "sticker", theme: "cartoon" }, az("waterproof name labels for kids school", "Waterproof name labels")),
  P("reward-chart-stickers", "Super Star Reward Stickers", "sticker-sheet", "space", ["2-4", "5-7"], 69, "digital", "star", "#FFF4C2",
    "Motivating reward stickers for star charts and good behaviour.", ["28 reward stickers", "Pair with our reward chart", "Instant download"], { trending: true }, { kind: "sticker", theme: "space" }),
  P("brainy-puzzle-book", "Brainy Puzzle Book", "activity-book", "animals", ["5-7", "8-10"], 179, "both", "owl", "#ECE4FF",
    "Word searches, crosswords and logic puzzles that grow with your child.", ["12 activity pages", "Three difficulty levels", "Answer-friendly layouts"],
    { featured: true, bestseller: true, pages: 12 }, { kind: "activity", preset: "puzzle", theme: "animals", level: 2 }, az("activity books for kids 6 years", "Printed activity books")),
  P("maze-mania-book", "Maze Mania", "activity-book", "animals", ["5-7", "8-10", "11-12"], 149, "digital", "bunny", "#D6F7E8",
    "Twisty mazes from gentle to super tricky.", ["12 mazes", "Gets harder as you go", "Instant download"], { trending: true, pages: 12 }, { kind: "activity", preset: "maze", theme: "animals", level: 2 }),
  P("dot-to-dot-book", "Dot-to-Dot Discoveries", "activity-book", "nature", ["5-7", "8-10"], 129, "digital", "butterfly", "#D6F7E8",
    "Join the dots to reveal hearts, stars, fish and more.", ["10 dot-to-dot pages", "10, 20 & 30 dot levels"], { isNew: true, pages: 10 }, { kind: "activity", preset: "dots", theme: "nature", level: 2 }),
  P("holiday-fun-pack", "Holiday Fun Activity Pack", "activity-book", "festivals", ["5-7", "8-10"], 169, "digital", "diya", "#FFF4C2",
    "Festive colouring, puzzles and a scavenger hunt for school holidays.", ["12 pages", "Indoor & outdoor fun"], { isNew: true, trending: true, pages: 12 }, { kind: "activity", preset: "holiday", theme: "festivals", level: 1 }),
  P("kindergarten-alphabet-pack", "Kindergarten Alphabet Worksheets", "worksheet-pack", "alphabet", ["2-4", "5-7"], 99, "digital", "apple", "#FFF4C2",
    "Tracing, handwriting and picture-word sheets for early readers.", ["10 worksheets", "Tracing + vocabulary", "Teacher friendly"],
    { bestseller: true, isNew: true }, { kind: "worksheet", worksheets: ["alphabet-tracing", "alphabet-tracing", "vocabulary", "handwriting", "matching", "alphabet-tracing", "vocabulary", "handwriting", "matching", "alphabet-tracing"], level: 1 }),
  P("maths-practice-pack", "Maths Practice Pack", "worksheet-pack", "numbers", ["5-7", "8-10"], 119, "digital", "star", "#FFE7D6",
    "Addition, subtraction, counting and times tables practice.", ["12 worksheets", "Levelled practice", "Instant download"],
    { isNew: true }, { kind: "worksheet", worksheets: ["counting", "addition", "subtraction", "addition", "subtraction", "multiplication", "number-tracing", "counting", "addition", "subtraction", "multiplication", "logic"], level: 2 }),
  P("science-explorer-pack", "Little Scientist Worksheets", "worksheet-pack", "nature", ["5-7", "8-10"], 99, "digital", "flower", "#D6F7E8",
    "Living vs non-living, parts of a plant and nature words.", ["8 worksheets", "Hands-on prompts"], { isNew: true }, { kind: "worksheet", worksheets: ["science", "science", "vocabulary", "word-search", "science", "matching", "crossword", "science"], level: 2 }),
  P("animal-flashcards", "Animal Flashcards", "flashcards", "animals", ["2-4", "5-7"], 89, "both", "cat", "#FFE7D6",
    "Bright picture flashcards to learn animal names.", ["24 cut-out cards", "Memory game included"], {}, { kind: "activity", preset: "memory", theme: "animals", level: 1 }, az("flash cards for toddlers animals", "Laminated flashcards")),
  P("early-learning-bundle", "Early Learning Bundle", "learning-bundle", "alphabet", ["2-4", "5-7"], 399, "digital", "bear", "#FFE0EC",
    "Colouring, tracing, counting and puzzles in one money-saving bundle.", ["40+ printable pages", "Save 35%", "Instant download"],
    { featured: true, bestseller: true }, { kind: "worksheet", worksheets: ["alphabet-tracing", "number-tracing", "counting", "shapes-colours", "matching", "maze", "connect-dots", "vocabulary", "alphabet-tracing", "number-tracing", "counting", "logic"], level: 1 }),
  P("birthday-activity-pack", "Birthday Party Activity Pack", "birthday-pack", "festivals", ["5-7", "8-10"], 149, "both", "cake", "#FFE0EC",
    "Party colouring pages, a scavenger hunt and drawing games for guests.", ["Personalise with the birthday child's name", "Print multiple copies"],
    { personalisable: true, trending: true }, { kind: "activity", preset: "holiday", theme: "festivals", level: 1 }, az("birthday return gifts for kids", "Return gift ideas")),
  P("creative-gift-set", "Little Artist Gift Set", "gift-set", "cartoon", ["5-7", "8-10"], 0, "physical", "gift", "#ECE4FF",
    "Our recommended art supplies to pair with any colouring book — sold and shipped by Amazon sellers.", ["Sold on Amazon", "Ships to India"],
    {}, undefined, [{ marketplace: "in", query: "art set for kids gift", label: "Kids art sets" }, { marketplace: "in", query: "colouring pencils 24 shades kids", label: "Colouring pencils" }]),
];

export const SEED_CATEGORIES: Category[] = [
  { id: "cat_1", name: "Sticker Sheets", slug: "sticker-sheet", emoji: "🌈", color: "#FFE0EC", order: 1 },
  { id: "cat_2", name: "Name Stickers", slug: "name-stickers", emoji: "🏷️", color: "#FFF4C2", order: 2 },
  { id: "cat_3", name: "Colouring Books", slug: "colouring-book", emoji: "🖍️", color: "#ECE4FF", order: 3 },
  { id: "cat_4", name: "Activity Books", slug: "activity-book", emoji: "🧩", color: "#D6F7E8", order: 4 },
  { id: "cat_5", name: "Worksheets", slug: "worksheet-pack", emoji: "📝", color: "#DBF0FF", order: 5 },
  { id: "cat_6", name: "Flashcards", slug: "flashcards", emoji: "🃏", color: "#FFE7D6", order: 6 },
  { id: "cat_7", name: "Learning Bundles", slug: "learning-bundle", emoji: "🎒", color: "#FFE0EC", order: 7 },
  { id: "cat_8", name: "Birthday Packs", slug: "birthday-pack", emoji: "🎂", color: "#FFF4C2", order: 8 },
  { id: "cat_9", name: "Gift Sets", slug: "gift-set", emoji: "🎁", color: "#ECE4FF", order: 9 },
];

export const SEED_REVIEWS = (products: Product[]): Review[] => {
  const texts = [
    ["Priya M.", 5, "My daughter coloured the whole book in one weekend. The outlines are thick and easy for small hands."],
    ["Arjun K.", 5, "Printed on sticker paper and they came out beautifully. Her name on a unicorn — she was thrilled!"],
    ["Ms. Fernandes (teacher)", 4, "Great for my kindergarten class. I love that I can pick the difficulty level."],
    ["Neha S.", 5, "The maze pages kept my son busy on a long train ride. Worth it."],
  ] as const;
  return products.slice(0, 12).flatMap((p, k) => [0, 1].map((j) => {
    const [name, rating, text] = texts[(k + j) % texts.length];
    return { id: `rev_${p.id}_${j}`, productId: p.id, name, rating, text, createdAt: new Date(Date.now() - (k + j) * 3 * 86400000).toISOString() };
  }));
};

export const SEED_CONTENT: SiteContent = {
  heroTitle: "Little Hands, Big Imagination!",
  heroSubtitle: "Create, Colour, Learn & Play!",
  announcement: "New: personalised colouring book covers — add your child's name for free ✨",
  testimonials: [
    { name: "Ananya R.", role: "Mum of two, Bengaluru", text: "We made name stickers for every school book in ten minutes. The editor is so easy my 7-year-old helped design them!", rating: 5 },
    { name: "Mr. Iyer", role: "Grade 1 teacher, Chennai", text: "The worksheet generator saves me hours every week. Different levels for different kids — brilliant.", rating: 5 },
    { name: "Sana & Kabir's Dad", role: "Pune", text: "The personalised dinosaur colouring book was the hit of the birthday party. Printed it at the local shop.", rating: 5 },
  ],
};

export const SEED_AMAZON_LINKS: AmazonLink[] = [
  { id: "amz_1", label: "Printable sticker paper (A4, inkjet)", marketplace: "in", url: "https://www.amazon.in/s?k=printable+sticker+paper+A4+inkjet", category: "Printing supplies", active: true, clicks: 0, createdAt: now() },
  { id: "amz_2", label: "Matte photo paper for colouring pages", marketplace: "in", url: "https://www.amazon.in/s?k=A4+drawing+paper+for+kids", category: "Printing supplies", active: true, clicks: 0, createdAt: now() },
  { id: "amz_3", label: "Jumbo crayons for toddlers", marketplace: "in", url: "https://www.amazon.in/s?k=jumbo+crayons+for+toddlers", category: "Art supplies", active: true, clicks: 0, createdAt: now() },
  { id: "amz_4", label: "Spiral binding / report covers", marketplace: "in", url: "https://www.amazon.in/s?k=a4+report+file+spiral+binding", category: "Binding", active: true, clicks: 0, createdAt: now() },
  { id: "amz_5", label: "Kids colouring books (printed)", marketplace: "in", url: "https://www.amazon.in/s?k=colouring+books+for+kids", category: "Books", active: true, clicks: 0, createdAt: now() },
];

export const SEED_TEMPLATES: StickerTemplate[] = [];
