import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeading } from "@/components/ui";
import { StudioRoute } from "./studio-route";

export const metadata: Metadata = { title: "Paint Studio", description: "Try paint and finish options on three interactive sample spaces." };

export default function StudioPage() {
  return <section className="shell interior-section studio-page">
    <PageHeading title="The Paint Studio.">Try colors and finishes in a sample space, then bring your choices to your estimate.</PageHeading>
    <Suspense fallback={<p role="status">Loading the Paint Studio…</p>}><StudioRoute/></Suspense>
  </section>;
}
