import Image from "next/image";
import { assetPath } from "@/config/site";
import Link from "next/link";
import { services } from "@/config/services";
import { Icon } from "./ui";

export function ServiceGrid() {
  return <div className="service-grid">
    {services.map((service) => <Link key={service.id} href={`/services/${service.id}`} className="service-card">
      <div className="service-image"><Image src={service.image} alt={service.alt} fill sizes="(max-width: 600px) 92vw, (max-width: 900px) 46vw, 29vw"/></div>
      <div className="service-copy"><div><h3>{service.title}</h3><p>{service.description}</p></div><span className="action-dot"><Icon name="up-right" size={17}/></span></div>
    </Link>)}
  </div>;
}

const process = [
  { title: "Describe your project", copy: "Choose a service, tell us about your space and add inspiration or current-condition photos if you have them.", icon: "file" },
  { title: "Choose an appointment", copy: "Select a date and time for a free on-site estimate. The demo uses sample availability.", icon: "calendar" },
  { title: "Meet at your property", copy: "In the proposed workflow, Raymond walks through the space with you before confirming scope and pricing.", icon: "pin" },
] as const;

export function Process() {
  return <section className="process-section">
    <div className="shell">
      <div className="section-heading"><div><h2>From idea to on-site estimate.</h2><p>Start with a few details about your space.</p></div></div>
      <ol className="process-grid">{process.map((item, i) => <li key={item.title}>
        <div className="process-icon"><Icon name={item.icon} size={22}/><span>0{i + 1}</span></div>
        <h3>{item.title}</h3><p>{item.copy}</p>
      </li>)}</ol>
    </div>
  </section>;
}

const concepts = [
  { title: "A softer cabinet palette", image: "/images/cabinets.webp", alt: "Navy cabinetry with brass hardware", initial: "Natural wood or a dated painted finish", change: "Muted blue with a soft satin sheen", studio: "/studio?scene=kitchen" },
  { title: "A brighter exterior", image: "/images/residential.webp", alt: "California home with pale stucco and black trim", initial: "Weathered siding or faded trim", change: "Warm white with contrasting dark trim", studio: "/services/residential-painting" },
  { title: "A refreshed garage floor", image: "/images/floor.webp", alt: "Light gray illustrative garage floor", initial: "Bare or worn concrete", change: "A speckled gray coating with a satin finish", studio: "/studio?scene=garage" },
];

export function WorkGrid({ limit }: { limit?: number }) {
  return <div className="work-grid">
    {concepts.slice(0, limit).map((concept) => <article className="work-card" key={concept.title}>
      <div className="service-image"><Image src={assetPath(concept.image)} alt={concept.alt} fill sizes="(max-width: 600px) 92vw, 40vw"/></div>
      <div className="work-copy">
        <h3>{concept.title}</h3><dl><div><dt>Starting point</dt><dd>{concept.initial}</dd></div><div><dt>Finish concept</dt><dd>{concept.change}</dd></div></dl>
        <Link className="text-link" href={concept.studio}>Explore this finish <Icon name="up-right" size={16}/></Link>
      </div>
    </article>)}
  </div>;
}
