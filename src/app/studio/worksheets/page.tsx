import type { Metadata } from "next";
import { Suspense } from "react";
import { WorksheetStudio } from "./studio";
export const metadata: Metadata = { title: "Worksheet Creator" };
export default function Page() { return <Suspense><WorksheetStudio /></Suspense>; }
