import Link from "next/link";
import { Art } from "@/components/ui";
export default function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-16 text-center">
      <div><Art name="owl" className="mx-auto w-40 animate-float" /><h1 className="section-title mt-4">Hoo-ops! Page not found</h1><p className="mt-2 text-ink-soft">This page flew away. Let&apos;s get you back to the fun.</p><Link href="/" className="btn-primary mt-6">Go home</Link></div>
    </div>
  );
}
