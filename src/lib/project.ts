import type { ServiceId } from "../config/services";
import { appointmentZone, isAvailable, mockAvailability, type Appointment } from "./availability.ts";
import type { Quote } from "./quote.ts";
import { assetPath } from "../config/site.ts";

export const tiers = ["Economical", "Mid-range", "Luxury"] as const;
export type BudgetTier = (typeof tiers)[number];
export type SceneId = "living-room" | "kitchen" | "garage";

export type StudioSelection = {
  scene: SceneId;
  surfaces: Record<string, string>;
  finish: string;
  budgetTier?: BudgetTier;
};

export type Photo = { name: string; url: string };

export type EstimateDraft = {
  serviceIds: ServiceId[];
  serviceDetails: Partial<Record<ServiceId, string>>;
  description: string;
  propertyType: string;
  size: string;
  timeline: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  projectLocation: string;
  budgetTier?: BudgetTier;
  studioSelection?: StudioSelection;
  appointment?: Appointment;
  photos: Photo[];
};

export function emptyDraft(): EstimateDraft {
  return {
    serviceIds: [], serviceDetails: {}, description: "", propertyType: "", size: "", timeline: "",
    firstName: "", lastName: "", phone: "", email: "", projectLocation: "", photos: [],
  };
}

export const steps = ["Services", "Project details", "Contact", "Appointment", "Review"] as const;

export function validateStep(draft: EstimateDraft, step: number, now = new Date()): Record<string, string> {
  const errors: Record<string, string> = {};
  if (step === 0 && !draft.serviceIds.length) errors.services = "Choose at least one service.";
  if (step === 1 && !draft.description.trim()) errors.description = "Tell us a little about the project.";
  if (step === 2) {
    if (!draft.firstName.trim()) errors.firstName = "Enter your first name.";
    if (!draft.lastName.trim()) errors.lastName = "Enter your last name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) errors.email = "Enter a valid email address.";
    if (!/^\+?[\d().\s-]+$/.test(draft.phone.trim()) || !/^\d{10,15}$/.test(draft.phone.replace(/\D/g, ""))) {
      errors.phone = "Enter a phone number with 10 to 15 digits.";
    }
    if (!draft.projectLocation.trim()) errors.projectLocation = "Enter the project address or location.";
  }
  if (step === 3 && !isAvailable(draft.appointment, now)) errors.appointment = "Choose an available date and time.";
  return errors;
}

export const maxPhotos = 6;
export const maxPhotoBytes = 10 * 1024 * 1024;
export const photoAccept = "image/jpeg,image/png,image/webp,image/gif,image/avif";

export function photoError(file: Pick<File, "type" | "size">) {
  if (!photoAccept.split(",").includes(file.type)) return "Use a JPG, PNG, WebP, GIF or AVIF image. Convert HEIC first.";
  if (!file.size || file.size > maxPhotoBytes) return "Choose an image between 1 byte and 10 MB.";
}

export function fictionalDraft(): EstimateDraft {
  const [{ date, times }] = mockAvailability();
  return {
    ...emptyDraft(),
    serviceIds: ["cabinet-refinishing"],
    serviceDetails: { "cabinet-refinishing": "Painted finish" },
    description: "We'd like to refresh our kitchen cabinet doors in a muted blue with a satin finish.",
    firstName: "Casey", lastName: "Example", phone: "310-555-0142",
    email: "casey@example.com", projectLocation: "123 Example Lane, Sample City, CA",
    propertyType: "Single-family home", timeline: "Within 1–3 months", budgetTier: "Mid-range",
    appointment: { date, time: times[0], timeZone: appointmentZone },
    studioSelection: { scene: "kitchen", surfaces: { Cabinets: "Harbor Blue", Walls: "Warm Linen" }, finish: "Satin", budgetTier: "Mid-range" },
    photos: [{ name: "Illustrative cabinet inspiration", url: assetPath("/images/cabinets.webp") }],
  };
}

export type DemoRecord = { reference: string; draft: EstimateDraft; quote?: Quote };

export const demoAdapter = {
  submit(draft: EstimateDraft): DemoRecord {
    const reference = `PF-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    return { reference, draft };
  },
  example: (): DemoRecord => ({ reference: "PF-EXAMPLE", draft: fictionalDraft() }),
};
