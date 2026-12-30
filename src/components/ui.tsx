import Link from "next/link";
import type { ReactNode } from "react";
import { brand, estimateLabel } from "@/config/brand";

type IconName = "arrow" | "up-right" | "calendar" | "layers" | "image" | "check" | "menu" | "close" | "chevron" | "pin" | "upload" | "back" | "brush" | "file";

const paths: Record<IconName, ReactNode> = {
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
  "up-right": <path d="M6 18 18 6M8 6h10v10"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m4 0h2"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2"/><path d="m3 17 5-5 4 4 3-3 6 6"/><circle cx="15" cy="8" r="1"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  chevron: <path d="m9 5 7 7-7 7"/>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2"/></>,
  upload: <path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4"/>,
  back: <path d="M20 12H5m6-6-6 6 6 6"/>,
  brush: <path d="M5 21h14M7 21v-6m10 6v-6M4 15h16v-3H4v3Zm2-3V4h12v8M10 4v4m4-4v3"/>,
  file: <path d="M6 3h8l4 4v14H6V3Zm8 0v5h4M9 12h6m-6 4h6"/>,
};

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function Wordmark() {
  return <Link href="/" className="wordmark">
    <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M11 12h18v6H11zM27 18v4h-7v7" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M20 27v4" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg></span>
    <span>{brand.name}<small>{brand.descriptor}</small></span>
  </Link>;
}

export function ButtonLink({ href, children, variant = "primary", icon = "arrow" }: {
  href: string; children: ReactNode; variant?: "primary" | "outline" | "gold" | "ghost"; icon?: IconName;
}) {
  return <Link href={href} className={`button button-${variant}`}>{children}<Icon name={icon} size={17}/></Link>;
}

export function PageHeading({ title, children }: { title: string; children: ReactNode }) {
  return <div className="page-heading"><h1>{title}</h1><p>{children}</p></div>;
}

export function EstimateBanner() {
  return <section className="estimate-banner">
    <div className="shell banner-inner">
      <div><h2>Let’s talk about your space.</h2><p>Tell us what you have in mind and choose a time for a free on-site estimate.</p></div>
      <ButtonLink href="/estimate" variant="gold">{estimateLabel}</ButtonLink>
    </div>
  </section>;
}
