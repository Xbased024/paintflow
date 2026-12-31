import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/manrope";
import "@fontsource-variable/fraunces";
import "./globals.css";
import { brand, navigation } from "@/config/brand";
import { DemoProvider } from "@/components/demo-state";
import { SiteHeader } from "@/components/site-header";
import { Icon, Wordmark } from "@/components/ui";

export const metadata: Metadata = {
  title: { default: `${brand.name} | ${brand.descriptor}`, template: `%s | ${brand.name}` },
  description: "A private concept for a painting and refinishing website, featuring a finish studio and simulated on-site estimates.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
    <body>
      <a className="skip-link" href="#main">Skip to content</a>
      <DemoProvider>
        <SiteHeader/>
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="site-footer">
          <div className="shell footer-content">
            <div><Wordmark/><p>{brand.tagline}</p></div>
            <nav aria-label="Footer navigation">{navigation.slice(1).map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}</nav>
            <div className="footer-status"><strong>{brand.status}</strong><p>{brand.serviceArea}</p>
              <div className="footer-tools"><Link href="/demo/operations">Demo operations <Icon name="up-right" size={15}/></Link>
                <Link href="/owner">Owner sign-in <Icon name="up-right" size={15}/></Link></div>
            </div>
          </div>
          <div className="shell footer-base"><span>Provisional identity and illustrative imagery.</span><span>Designed by {brand.studio}</span></div>
        </footer>
      </DemoProvider>
    </body>
  </html>;
}
