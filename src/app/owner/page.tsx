import type { Metadata } from "next";
import { ownerDashboard } from "@/config/site";
import { Icon, PageHeading } from "@/components/ui";

export const metadata: Metadata = { title: "Owner access" };

export default function OwnerPage() {
  return <section className="shell interior-section">
    <PageHeading title="Owner access.">Sign in with your approved Google account to review bookings and prepare quotes.</PageHeading>
    {ownerDashboard
      ? <a className="button button-primary" href={ownerDashboard} rel="noreferrer">Sign in with Google <Icon name="up-right" size={17}/></a>
      : <p>The private dashboard connection is pending setup.</p>}
  </section>;
}
