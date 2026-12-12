import type { Metadata } from "next";
import { Suspense } from "react";
import { ActivityStudio } from "./studio";
export const metadata: Metadata = { title: "Activity Books" };
export default function Page() { return <Suspense><ActivityStudio /></Suspense>; }
