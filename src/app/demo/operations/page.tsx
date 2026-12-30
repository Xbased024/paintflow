import type { Metadata } from "next";
import { Operations } from "@/components/operations";
import { PageHeading } from "@/components/ui";

export const metadata: Metadata = { title: "Demo Operations" };

export default function OperationsPage() {
  return <section className="shell interior-section"><PageHeading title="Demo operations.">See the request Raymond could receive, followed by the proposed steps from estimate to scheduled work.</PageHeading><Operations/></section>;
}
