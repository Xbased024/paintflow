import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, services } from "@/config/services";
import { estimateLabel } from "@/config/brand";
import { ButtonLink, Icon } from "@/components/ui";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return services.map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = getService((await params).slug);
  if (!service) notFound();
  return { title: service.title, description: service.description };
}

export default async function ServiceDetail({ params }: Props) {
  const service = getService((await params).slug);
  if (!service) notFound();
  return <section className="shell interior-section">
    <Link className="text-link back-link" href="/services"><Icon name="back" size={17}/> All services</Link>
    <div className="detail-grid">
      <div><h1>{service.title}</h1><p className="lede">{service.description}</p><h2>What we’ll discuss on site</h2>
        <ul className="check-list">{service.considerations.map((topic) => <li key={topic}><Icon name="check" size={19}/>{topic}</li>)}</ul>
        <ButtonLink href={`/estimate?service=${service.id}`}>{estimateLabel}</ButtonLink>
      </div>
      <figure><div className="detail-image"><Image src={service.image} alt={service.alt} fill sizes="(max-width: 700px) 92vw, 48vw"/></div><figcaption>Illustrative service concept</figcaption></figure>
    </div>
  </section>;
}
