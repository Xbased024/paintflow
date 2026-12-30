import { bookingsEndpoint } from "../config/site";
import type { DemoRecord } from "./project";

export function bookingPayload({ reference, draft }: DemoRecord) {
  const { photos, serviceDetails, serviceIds, ...details } = draft;
  return {
    ...details,
    reference,
    services: serviceIds.map((id) => ({ id, detail: serviceDetails[id] ?? "" })),
    photoCount: photos.length,
  };
}

export async function saveTestBooking(record: DemoRecord) {
  const response = await fetch(bookingsEndpoint, {
    method: "POST",
    body: JSON.stringify(bookingPayload(record)),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("The booking service did not respond.");
  const result = await response.json();
  if (result.ok !== true || result.reference !== record.reference) {
    throw new Error(result.code === "busy" ? "The booking service is busy. Try again." : "The booking service could not save this request.");
  }
}
