import Image from "next/image";
import Link from "next/link";
import { estimateLabel } from "@/config/brand";
import { assetPath } from "@/config/site";
import { Process, ServiceGrid, WorkGrid } from "@/components/marketing";
import { StudioTeaserPreview } from "@/components/studio-teaser-preview";
import { ButtonLink, EstimateBanner, Icon } from "@/components/ui";

export default function Home() {
  return <>
    <section className="home-hero">
      <div className="hero-visual"><Image src={assetPath("/images/hero.webp")} alt="Illustrative living room with deep blue-green walls, arched windows and a linen sofa" fill preload sizes="100vw"/></div>
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="kicker"><span/>Painting &amp; refinishing</p>
          <h1>Reimagine<br className="desktop-break"/> your space.</h1>
          <p className="hero-description">A new color changes how a space feels. Explore finishes for your walls, cabinets, and floors, then book a free on-site estimate.</p>
          <div className="hero-actions"><ButtonLink href="/estimate" variant="gold">{estimateLabel}</ButtonLink><ButtonLink href="/studio" variant="ghost" icon="layers">Explore the Paint Studio</ButtonLink></div>
        </div>
        <p className="hero-caption">Illustrative interior concept</p>
      </div>
    </section>
    <div className="feature-strip"><div className="shell feature-inner">
      <Link href="/services"><Icon name="brush"/><span>Residential, HOA &amp; commercial</span></Link>
      <Link href="/studio"><Icon name="layers"/><span>Try colors in the Paint Studio</span></Link>
      <Link href="/estimate"><Icon name="calendar"/><span>Free on-site estimates</span></Link>
    </div></div>
    <section className="shell section-pad" id="services">
      <div className="section-heading"><div><h2>What we paint.</h2><p>Find the right service for your property and the surfaces you love.</p></div><Link href="/services" className="text-link">View all services <Icon name="arrow" size={17}/></Link></div>
      <ServiceGrid/><p className="image-note">Service images show illustrative spaces.</p>
    </section>
    <section className="shell studio-teaser">
      <StudioTeaserPreview/>
      <div className="teaser-copy"><p className="kicker"><span/>The Paint Studio</p><h2>See the finish before you choose it.</h2><p>Try a new wall color, cabinet finish or floor coating in a sample space. Save your favorites for the estimate.</p>
        <ButtonLink href="/studio" variant="gold">Open the Paint Studio</ButtonLink>
      </div>
    </section>
    <Process/>
    <section className="shell section-pad work-home"><div className="section-heading"><div><h2>Ideas for your next project.</h2><p>Illustrative finish concepts for familiar spaces.</p></div><Link href="/work" className="text-link">Explore all concepts <Icon name="arrow" size={17}/></Link></div><WorkGrid limit={2}/></section>
    <section className="shell walkthrough-callout">
      <Icon name="pin" size={27}/>
      <div><h2>Scope and pricing come from a walkthrough.</h2><p>Raymond reviews the surfaces, their condition, and your finish preferences in person before preparing a quote.</p></div>
      <Link href="/about" className="text-link">About the approach <Icon name="arrow" size={17}/></Link>
    </section>
    <EstimateBanner/>
  </>;
}
