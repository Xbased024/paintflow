import type { Metadata } from "next";
import { Suspense } from "react";
import { EstimateRoute } from "./estimate-route";

export const metadata: Metadata = { title: "Book a Free Estimate" };

export default function EstimatePage() {
  return <Suspense fallback={<p className="shell interior-section" role="status">Loading the estimate form…</p>}><EstimateRoute/></Suspense>;
}
