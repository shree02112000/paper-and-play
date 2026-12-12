import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy & Child Safety" };
export default function Privacy() {
  const items = [
    ["👨‍👩‍👧 Parent-managed accounts", "Only adults (parents, guardians, teachers) can create accounts. Children use the site with a grown-up and never need their own login, email or password."],
    ["🧒 Minimal child data", "The only thing we ever ask about a child is an optional first name for a cover or sticker. It's stored only inside the design you choose to save, and you can delete it anytime."],
    ["🖼️ Uploaded photos", "Photos you add to stickers stay in your browser until you save the design to your private account. They're never shown publicly or used to train AI."],
    ["🤖 Safe AI", "Every AI request is checked against a kid-safety filter and a copyrighted-character filter, before and after generation. Daily limits apply. If AI isn't available you get our original template library instead."],
    ["🎨 Original artwork only", "All illustrations are original. We don't offer branded or copyrighted characters."],
    ["🛒 Payments & Amazon", "Payments are processed by Razorpay; we never see or store card details. Amazon purchases happen on Amazon, under Amazon's privacy policy."],
    ["🗑️ Your controls", "You can delete individual designs, unsubscribe from emails, or delete your whole account (and everything in it) from My Account → Profile."],
    ["⚖️ Laws we design for", "We follow the principles of India's Digital Personal Data Protection Act 2023 (verifiable parental consent for children's data), and COPPA/GDPR-K style data minimisation for families elsewhere."],
  ];
  return (
    <div className="container-x max-w-4xl py-10">
      <h1 className="section-title">Privacy &amp; child safety 🔒</h1>
      <p className="mt-2 text-lg text-ink-soft">Paper & Play is built for families and classrooms. Here&apos;s how we keep little ones safe.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">{items.map(([t, d]) => <div key={t} className="card p-6"><h2 className="font-display text-lg font-bold">{t}</h2><p className="mt-1 text-ink-soft">{d}</p></div>)}</div>
    </div>
  );
}
