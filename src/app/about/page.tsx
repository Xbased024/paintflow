import type { Metadata } from "next";
import Image from "next/image";
import { assetPath } from "@/config/site";
import { brand, estimateLabel } from "@/config/brand";
import { ButtonLink, PageHeading } from "@/components/ui";

export const metadata: Metadata = { title: "About the PaintFlow Concept" };

export default function About() {
  return <section className="shell interior-section">
    <PageHeading title="Thoughtful finishes. Clear next steps.">{brand.name} is a provisional painting and refinishing concept developed by {brand.studio} for Raymond.</PageHeading>
    <div className="detail-grid about-grid">
      <figure><div className="detail-image"><Image src={assetPath("/images/hero.webp")} alt="Illustrative warm contemporary living space" fill sizes="(max-width: 700px) 92vw, 48vw"/></div><figcaption>Illustrative interior concept</figcaption></figure>
      <div><h2>Start with a walkthrough.</h2><p className="lede">The proposed experience starts with an on-site estimate. Share your ideas, photos and finish preferences up front so Raymond can arrive with context and discuss the scope in person.</p>
        <dl className="about-details"><div><dt>Service area</dt><dd>{brand.serviceArea}</dd></div><div><dt>Business information</dt><dd>The business identity, contact details and credentials are pending verification.</dd></div></dl>
        <ButtonLink href="/estimate">{estimateLabel}</ButtonLink>
      </div>
    </div>
  </section>;
}
