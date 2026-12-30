"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useRef, useState } from "react";
import { brand, estimateLabel, navigation } from "@/config/brand";
import { ButtonLink, Icon, Wordmark } from "./ui";

export function SiteHeader() {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const [openAt, setOpenAt] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = useId();
  const open = openAt === pathname;
  const active = (href: string) => href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  const links = navigation.map(({ href, label }) => <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} onClick={() => setOpenAt(null)}>{label}</Link>);

  return <header className="site-header" onKeyDown={(event) => {
    if (event.key === "Escape" && open) {
      setOpenAt(null);
      toggle.current?.focus();
    }
  }}>
    <div className="demo-bar"><span/><strong>{brand.status}</strong><span className="demo-divider"/>An interactive preview by {brand.studio}</div>
    <div className="shell nav-row">
      <Wordmark/>
      <nav className="desktop-nav" aria-label="Main navigation">{links}</nav>
      <div className="desktop-cta"><ButtonLink href="/estimate" icon="calendar">{estimateLabel}</ButtonLink></div>
      <Link href="/estimate" className="button button-primary mobile-cta" aria-label={estimateLabel} onClick={() => setOpenAt(null)}>Free estimate</Link>
      <button className="icon-button mobile-toggle" ref={toggle} type="button" aria-expanded={open} aria-controls={id} aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpenAt(open ? null : pathname)}><Icon name={open ? "close" : "menu"}/></button>
    </div>
    <nav id={id} className="shell mobile-nav" hidden={!open} aria-label="Mobile navigation">
      {links}
      <Link href="/estimate" className="button button-primary" onClick={() => setOpenAt(null)}>{estimateLabel}<Icon name="calendar" size={17}/></Link>
    </nav>
  </header>;
}
