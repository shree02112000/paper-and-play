import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito, Comfortaa } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const display = Fredoka({ subsets: ["latin"], variable: "--font-display", weight: ["400", "500", "600", "700"] });
const logo = Comfortaa({ subsets: ["latin"], variable: "--font-logo", weight: ["700"] });
const body = Nunito({ subsets: ["latin"], variable: "--font-body", weight: ["400", "600", "700", "800"] });

export const metadata: Metadata = {
  title: { default: "Paper & Play — Stickers, Colouring Books & Learning Activities", template: "%s • Paper & Play" },
  description: "Create personalised stickers, colouring books, worksheets and activity books for kids aged 2–12. Print at home or shop printed favourites.",
};
export const viewport: Viewport = { themeColor: "#F7B718" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable} ${logo.variable}`}>
      <body className="min-h-screen flex flex-col">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
