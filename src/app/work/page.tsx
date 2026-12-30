import type { Metadata } from "next";
import { WorkGrid } from "@/components/marketing";
import { EstimateBanner, PageHeading } from "@/components/ui";

export const metadata: Metadata = { title: "Our Work Concepts" };

export default function Work() {
  return <><section className="shell interior-section">
    <PageHeading title="Finish concepts for real spaces.">These sample transformations are for inspiration. The images depict illustrative concepts.</PageHeading>
    <WorkGrid/>
  </section><EstimateBanner/></>;
}
