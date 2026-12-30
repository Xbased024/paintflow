import { basePath } from "./site";

export const brand = {
  name: "PaintFlow",
  descriptor: "Painting & Refinishing",
  tagline: "Thoughtful finishes for the spaces you live in.",
  status: basePath ? "Public test site" : "Private concept demo",
  serviceArea: "Service area to be confirmed",
  contact: null,
  credentials: [],
  studio: "JX Labs",
};

export const navigation = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Paint Studio", href: "/studio" },
  { label: "Our Work", href: "/work" },
  { label: "About", href: "/about" },
];

export const estimateLabel = "Book a Free Estimate";
