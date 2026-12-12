"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x grid min-h-[50vh] place-items-center text-center">
      <div><p className="text-5xl">🙈</p><h1 className="section-title mt-2">Oops, something spilled</h1><p className="mt-2 text-ink-soft">Please try again — your saved designs are safe.</p><button onClick={reset} className="btn-primary mt-5">Try again</button></div>
    </div>
  );
}
