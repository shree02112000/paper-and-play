import Link from "next/link";
import { db } from "@/lib/db";
import { THEMES } from "@/lib/art";
import { STICKER_TEMPLATES } from "@/lib/stickers";
import { WORKSHEETS } from "@/lib/worksheets";
import { ProductCard } from "@/components/product-card";
import { NewsletterForm } from "@/components/footer";
import { Art, Floaters, Stars } from "@/components/ui";
import { StickerThumb } from "@/components/sticker-thumb";
import { HeroArt } from "@/components/hero-art";

export const dynamic = "force-dynamic";

function SectionHead({ kicker, title, href, cta }: { kicker: string; title: string; href?: string; cta?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><p className="mb-1 font-display text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">{kicker}</p><h2 className="section-title">{title}</h2></div>
      {href && <Link href={href} className="btn-ghost btn-sm">{cta ?? "See all"} →</Link>}
    </div>
  );
}

export default function Home() {
  const content = db.content();
  const products = db.filter("products", (p) => p.active);
  const colouring = products.filter((p) => p.type === "colouring-book" && p.featured).slice(0, 4);
  const stickers = products.filter((p) => ["sticker-sheet", "name-stickers"].includes(p.type)).sort((a, b) => Number(!!b.bestseller) - Number(!!a.bestseller)).slice(0, 4);
  const personalised = products.filter((p) => p.personalisable).slice(0, 4);
  const amazonProducts = products.filter((p) => p.amazon?.length).slice(0, 4);
  const trendingTpl = STICKER_TEMPLATES.slice(0, 8);
  const newWs = ["word-search", "maze", "addition", "connect-dots", "alphabet-tracing", "spot-difference"].map((id) => WORKSHEETS.find((w) => w.id === id)!);
  const cats = [
    { href: "/studio/stickers", label: "Stickers", emoji: "🌈", bg: "bg-pink-100", art: "unicorn" },
    { href: "/studio/colouring", label: "Colouring", emoji: "🖍️", bg: "bg-lav-100", art: "dino" },
    { href: "/studio/worksheets", label: "Worksheets", emoji: "📝", bg: "bg-sky-100", art: "owl" },
    { href: "/studio/activity-books", label: "Activity Books", emoji: "🧩", bg: "bg-mint-100", art: "rocket" },
    { href: "/shop?type=flashcards", label: "Flashcards", emoji: "🃏", bg: "bg-peach-100", art: "cat" },
    { href: "/shop?type=birthday-pack", label: "Party Packs", emoji: "🎂", bg: "bg-sun-100", art: "cake" },
  ];
  return (
    <>
      {content.announcement && <div className="bg-ink py-2 text-center text-sm font-semibold text-white">{content.announcement}</div>}

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,#FFF3C4_0%,transparent_50%),radial-gradient(ellipse_at_top_right,#FFFBEB_0%,transparent_45%),radial-gradient(ellipse_at_bottom,#FFF6D6_0%,transparent_60%)]" />
        <Floaters />
        <div className="container-x grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2">
          <div>
            <span className="chip mb-5 bg-white text-lav-500 shadow-soft ring-1 ring-lav-100">✨ For ages 2–12 • Parent-approved • 100% original art</span>
            <h1 className="font-display text-5xl font-bold leading-[1.05] sm:text-6xl lg:text-7xl">
              {content.heroTitle.split(",")[0]},<br /><span className="relative z-0 inline-block"><span className="absolute bottom-1 left-0 -z-10 h-5 w-full rounded-full bg-brand/70" />{content.heroTitle.split(",")[1]?.trim() ?? ""}</span>
            </h1>
            <p className="mt-5 font-display text-2xl text-ink-soft">{content.heroSubtitle}</p>
            <p className="mt-3 max-w-lg text-lg text-ink-soft">Design personalised stickers, build colouring books with your child&apos;s name on the cover, and print learning worksheets in seconds.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/studio/stickers" className="btn-primary px-6 py-3.5 text-base">🌈 Create Your Stickers</Link>
              <Link href="/studio/colouring" className="btn-lav px-6 py-3.5 text-base">🖍️ Explore Colouring Books</Link>
              <Link href="/studio/worksheets" className="btn-sky px-6 py-3.5 text-base">📝 Discover Worksheets</Link>
            </div>
            <div className="mt-8 flex items-center gap-4 text-sm text-ink-soft">
              <div className="flex -space-x-3">{["bear", "cat", "bunny", "owl"].map((a) => <span key={a} className="grid h-10 w-10 place-items-center rounded-full bg-white ring-2 ring-white shadow-soft"><Art name={a} className="w-7" /></span>)}</div>
              <span><Stars value={5} /> <strong className="text-ink">4.9/5</strong> from 2,000+ families &amp; teachers</span>
            </div>
          </div>
          <HeroArt />
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-x py-12">
        <SectionHead kicker="Start creating" title="Popular categories" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {cats.map((c) => (
            <Link key={c.label} href={c.href} className={`group relative overflow-hidden rounded-4xl ${c.bg} p-5 pb-24 transition hover:-translate-y-1 hover:shadow-soft`}>
              <span className="text-2xl">{c.emoji}</span>
              <h3 className="mt-1 font-display text-lg font-bold">{c.label}</h3>
              <Art name={c.art} className="absolute -bottom-3 -right-3 w-28 transition duration-500 group-hover:-rotate-6 group-hover:scale-110" />
            </Link>
          ))}
        </div>
      </section>

      {/* TRENDING DESIGNS */}
      <section className="bg-gradient-to-b from-transparent via-pink-50 to-transparent py-12">
        <div className="container-x">
          <SectionHead kicker="Trending designs" title="Sticker templates kids love" href="/studio/stickers" cta="Open Sticker Studio" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {trendingTpl.map((t) => (
              <Link key={t.id} href={`/studio/stickers?template=${t.id}`} className="group card flex flex-col items-center gap-2 p-3 text-center transition hover:-translate-y-1">
                <StickerThumb templateId={t.id} className="w-full transition group-hover:rotate-3" />
                <span className="text-xs font-semibold text-ink-soft">{t.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED COLOURING BOOKS */}
      <section className="container-x py-12">
        <SectionHead kicker="Featured" title="Colouring books" href="/shop?type=colouring-book" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{colouring.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
      </section>

      {/* NEW WORKSHEETS */}
      <section className="container-x py-12">
        <div className="relative overflow-hidden rounded-5xl bg-sky-100 p-6 sm:p-10">
          <SectionHead kicker="Fresh off the press" title="New worksheets — free to generate" href="/studio/worksheets" cta="Worksheet Creator" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {newWs.map((w) => (
              <Link key={w.id} href={`/studio/worksheets?type=${w.id}`} className="card flex flex-col items-center gap-2 p-5 text-center transition hover:-translate-y-1 hover:shadow-glow">
                <span className="text-4xl">{w.emoji}</span><span className="font-display font-bold">{w.label}</span><span className="chip bg-sky-50 text-sky-500">{w.group}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BEST-SELLING STICKERS */}
      <section className="container-x py-12">
        <SectionHead kicker="Best sellers" title="Best-selling stickers" href="/shop?type=sticker-sheet,name-stickers" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{stickers.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
      </section>

      {/* PERSONALISED */}
      <section className="container-x py-12">
        <div className="grid items-center gap-10 rounded-5xl bg-pink-50 ring-2 ring-pink-200 p-6 sm:p-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="mb-1 font-display text-sm font-semibold uppercase tracking-[0.2em] text-lav-500">Made just for them</p>
            <h2 className="section-title">Personalised products</h2>
            <p className="mt-3 text-ink-soft">Add your child&apos;s name to sticker labels, colouring-book covers and activity books. We only use the first name you type — and only inside your design.</p>
            <div className="mt-6 flex flex-wrap gap-3"><Link href="/studio/colouring" className="btn-lav">Personalise a book</Link><Link href="/studio/stickers?template=name-dino" className="btn-ghost">Name stickers</Link></div>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">{personalised.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
        </div>
      </section>

      {/* AMAZON */}
      <section className="container-x py-12">
        <div className="rounded-5xl bg-sun-50 p-6 ring-2 ring-sun-200 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_2fr]">
            <div>
              <span className="chip bg-[#FFD814] text-[#0F1111]">📦 Print &amp; Buy</span>
              <h2 className="section-title mt-3">Shop printed favourites on Amazon.in</h2>
              <p className="mt-3 text-ink-soft">Design here, print at home in minutes — or grab sticker paper, crayons and printed activity books from Amazon. Every downloadable is clearly marked so you always know what arrives by post and what arrives by download.</p>
              <ul className="mt-4 space-y-2 text-sm text-ink-soft">
                <li>✅ <strong>Downloadable</strong>: instant PDF/PNG, print anywhere</li>
                <li>📦 <strong>Physical</strong>: sold &amp; shipped via Amazon</li>
              </ul>
              <Link href="/print-and-buy" className="btn-amazon mt-6">How Print &amp; Buy works</Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">{amazonProducts.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="container-x py-12">
        <SectionHead kicker="Happy families" title="Loved by parents & teachers" />
        <div className="grid gap-5 md:grid-cols-3">
          {content.testimonials.map((t, i) => (
            <figure key={i} className={`card relative p-6 ${["rotate-[-1deg]", "rotate-[1deg]", "rotate-[-0.5deg]"][i % 3]}`}>
              <div className="absolute -top-4 left-6 grid h-10 w-10 place-items-center rounded-full bg-brand font-display text-2xl text-white">“</div>
              <Stars value={t.rating} size="text-lg" />
              <blockquote className="mt-2 text-ink-soft">{t.text}</blockquote>
              <figcaption className="mt-4 font-display font-bold">{t.name} <span className="block text-sm font-normal text-ink-mute">{t.role}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="container-x py-12">
        <div className="relative overflow-hidden rounded-5xl bg-ink p-8 text-center sm:p-14">
          <Floaters />
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">Free printables every week 💌</h2>
          <p className="mx-auto mt-2 max-w-xl text-white/90">Seasonal colouring pages, new worksheets and sticker templates — straight to a parent&apos;s inbox. Unsubscribe anytime.</p>
          <div className="mt-6 flex justify-center"><NewsletterForm big /></div>
        </div>
      </section>

      <section className="container-x pb-6">
        <div className="flex flex-wrap justify-center gap-2">
          {Object.entries(THEMES).map(([k, t]) => <Link key={k} href={`/studio/colouring?theme=${k}`} className="chip bg-white px-4 py-2 text-sm text-ink-soft ring-1 ring-lav-100 hover:bg-lav-50">{t.emoji} {t.label}</Link>)}
        </div>
      </section>
    </>
  );
}
