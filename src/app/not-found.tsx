import { ButtonLink, PageHeading } from "@/components/ui";

export default function NotFound() {
  return <section className="shell interior-section"><PageHeading title="This page couldn’t be found.">Return home to explore services or start a demo estimate.</PageHeading><ButtonLink href="/">Back to home</ButtonLink></section>;
}
