import type { Metadata } from "next";
import { Suspense } from "react";
import { ColouringStudio } from "./studio";
export const metadata: Metadata = { title: "Colouring Book Studio" };
export default function Page() { return <Suspense><ColouringStudio /></Suspense>; }
