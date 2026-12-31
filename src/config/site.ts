export const basePath = process.env.NEXT_PUBLIC_PAINTFLOW_BASE_PATH ?? "";
export const bookingsEndpoint = process.env.NEXT_PUBLIC_PAINTFLOW_BOOKINGS_ENDPOINT ?? "";
export const bookingsSheet = process.env.NEXT_PUBLIC_PAINTFLOW_BOOKINGS_SHEET ?? "";
export const ownerDashboard = process.env.NEXT_PUBLIC_PAINTFLOW_OWNER_DASHBOARD ?? "";

export function assetPath(path: string) {
  return `${basePath}${path}`;
}
