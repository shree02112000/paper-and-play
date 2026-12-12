import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { MARKETPLACES } from "@/lib/amazon";
import { ProductCard } from "@/components/product-card";

export const metadata: Metadata = { title: "Print & Buy" };
export const dynamic = "force-dynamic";

export default function PrintAndBuy() {
  const links = db.filter("amazonLinks", (l) => l.active);
  const physical = db.filter("products", (p) => p.active && !!p.amazon?.length).slice(0, 8);
  const steps = [
    ["🎨", "Create", "Design stickers, a colouring book or an activity book in our studios."],
    ["👀", "Preview", "Flip through every page and fix anything before printing."],
    ["🖨️", "Choose print", "Print at home, at a local print shop, or with an online print service."],
    ["📄", "Print-ready file", "We generate a 300 DPI PDF — with bleed and crop marks if your printer wants them."],
    ["📦", "Shop on Amazon", "Grab sticker paper, crayons, binding — or our ready-made printed books."],
  ];
  const faqs = [
    ["Can Amazon print my personalised design?", "No. Amazon doesn't offer a service that prints a custom file sent from another website, so we never upload your designs to Amazon. Your personalised PDF is yours to print at home or at any print shop."],
    ["What is Amazon KDP and do you use it?", "Kindle Direct Publishing (KDP) lets publishers list finished books that Amazon prints on demand after review. It's meant for books that many customers buy, not one-off personalised files. We may publish some of our ready-made colouring and activity books there; those show a \"Buy on Amazon\" button."],
    ["How do I know what's physical vs downloadable?", "Every product shows a badge: ⬇ Instant download (a PDF in your account) or 📦 Physical (sold and shipped via Amazon). Some show both."],
    ["What paper should I use?", "For colouring and activity books use 100–120 gsm paper. For stickers, use printable sticker paper (matte or glossy vinyl) and print at 100% scale."],
    ["Do Amazon links cost me more?", "No. They're affiliate links: Amazon may pay us a small commission on qualifying purchases at no extra cost to you. Amazon handles the order, payment and delivery."],
  ];
  return (
    <div className="container-x py-10">
      <div className="mx-auto max-w-3xl text-center">
        <span className="chip bg-[#FFD814] text-[#0F1111]">📦 Print &amp; Buy</span>
        <h1 className="section-title mt-3">From screen to paper, the easy way</h1>
        <p className="mt-3 text-lg text-ink-soft">Your designs become print-ready PDFs in seconds. For physical products and supplies, we link you to {Object.values(MARKETPLACES)[0].label} — starting with India, with more marketplaces coming.</p>
      </div>
      <ol className="mt-10 grid gap-4 md:grid-cols-5">
        {steps.map(([e, t, d], i) => <li key={t} className="card p-5 text-center"><span className="text-4xl">{e}</span><p className="mt-2 font-display font-bold">{i + 1}. {t}</p><p className="mt-1 text-sm text-ink-soft">{d}</p></li>)}
      </ol>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/studio/stickers" className="btn-primary">Design stickers</Link><Link href="/studio/colouring" className="btn-lav">Build a colouring book</Link><Link href="/studio/activity-books" className="btn-mint">Make an activity book</Link>
      </div>

      <section className="mt-16">
        <h2 className="section-title mb-4">Printing supplies on Amazon.in</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((l) => <a key={l.id} href={`/api/amazon/go?link=${l.id}`} target="_blank" rel="nofollow sponsored noopener" className="card flex items-center justify-between p-5 hover:shadow-glow"><span><span className="block text-xs font-bold uppercase tracking-wider text-sun-500">{l.category}</span><span className="font-display font-bold">{l.label}</span></span><span className="btn-amazon btn-sm">Amazon ↗</span></a>)}
        </div>
      </section>
      {physical.length > 0 && <section className="mt-16"><h2 className="section-title mb-6">Products with an Amazon option</h2><div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{physical.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div></section>}

      <section id="faq" className="mx-auto mt-16 max-w-3xl">
        <h2 className="section-title mb-4">Questions parents ask</h2>
        <div className="space-y-3">{faqs.map(([q, a]) => <details key={q} className="card group p-5"><summary className="cursor-pointer list-none font-display text-lg font-bold">{q}<span className="float-right transition group-open:rotate-45">＋</span></summary><p className="mt-2 text-ink-soft">{a}</p></details>)}</div>
      </section>
    </div>
  );
}
