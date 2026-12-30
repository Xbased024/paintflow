import type { Metadata } from "next";
import { ServiceGrid } from "@/components/marketing";
import { EstimateBanner, PageHeading } from "@/components/ui";

export const metadata: Metadata = { title: "Painting Services", description: "Explore residential and commercial painting, HOA painting, new construction, cabinetry and floor coatings." };

export default function Services() {
  return <>
    <section className="shell interior-section"><PageHeading title="Painting & refinishing services.">From a single room to a shared property, find the right place to start.</PageHeading><ServiceGrid/><p className="image-note">Service images show illustrative spaces.</p></section>
    <EstimateBanner/>
  </>;
}
