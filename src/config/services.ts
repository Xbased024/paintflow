import { assetPath } from "./site";

export const services = [
  {
    id: "residential-painting",
    title: "Interior and Exterior Residential Painting",
    short: "Residential painting",
    description: "Refresh a single room or rethink the whole home's color, from walls and trim to siding and doors.",
    image: assetPath("/images/residential.webp"),
    alt: "Illustrative white stucco residence with an olive tree and charcoal window frames",
    question: "Which areas need painting?",
    options: ["Interior", "Exterior", "Interior and exterior"],
    considerations: ["Rooms, surfaces and exterior materials", "Existing paint condition", "Colors, sheen and finish preferences"],
  },
  {
    id: "hoa-painting",
    title: "HOA Painting",
    short: "HOA painting",
    description: "Plan a coordinated refresh for association properties, community spaces and shared exteriors.",
    image: assetPath("/images/hoa.webp"),
    alt: "Illustrative row of coordinated contemporary townhomes",
    question: "What is the HOA project focused on?",
    options: ["Building exteriors", "Common areas", "Both"],
    considerations: ["Building count and shared spaces", "Association standards and approvals", "Resident access and project timing"],
  },
  {
    id: "commercial-painting",
    title: "Interior and Exterior Commercial Painting",
    short: "Commercial painting",
    description: "Refresh the spaces your team and customers use, with scope shaped around your property and its schedule.",
    image: assetPath("/images/commercial.webp"),
    alt: "Illustrative commercial building with extensive storefront glazing",
    question: "Which areas need painting?",
    options: ["Interior", "Exterior", "Interior and exterior"],
    considerations: ["Interior and exterior surfaces", "Hours of operation and access", "Property manager or tenant coordination"],
  },
  {
    id: "new-construction-painting",
    title: "New Construction Painting",
    short: "New construction",
    description: "Give a newly built property a cohesive finish, from the first primer coat to the final color details.",
    image: assetPath("/images/construction.webp"),
    alt: "Illustrative modern California new construction residence",
    question: "Where is the build in its timeline?",
    options: ["Still planning", "Under construction", "Ready for paint"],
    considerations: ["Construction schedule", "New surfaces and prep requirements", "Finish specifications and coordination"],
  },
  {
    id: "cabinet-refinishing",
    title: "Cabinet Refinishing",
    short: "Cabinet refinishing",
    description: "Explore a new color and sheen for your existing cabinets, from a subtle refresh to a deeper change.",
    image: assetPath("/images/cabinets.webp"),
    alt: "Illustrative dusty navy kitchen cabinets with brass hardware",
    question: "Which cabinet finish interests you?",
    options: ["Painted finish", "Clear or stained finish", "Help me decide"],
    considerations: ["Cabinet material and condition", "Doors, drawers and exposed panels", "Color, sheen and durability preferences"],
  },
  {
    id: "floor-coating",
    title: "Floor Coating",
    short: "Floor coating",
    description: "Explore coating and epoxy finishes for a garage, gym or other suitable concrete floor.",
    image: assetPath("/images/floor.webp"),
    alt: "Illustrative garage interior with a speckled epoxy floor",
    question: "Where will the floor coating go?",
    options: ["Garage", "Gym", "Other concrete floor"],
    considerations: ["Concrete condition and existing coating", "How the space is used", "Color, texture and finish preferences"],
  },
] as const;

export type ServiceId = (typeof services)[number]["id"];

export function getService(id: string) {
  return services.find((service) => service.id === id);
}
