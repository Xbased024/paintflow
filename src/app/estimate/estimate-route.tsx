"use client";

import { useSearchParams } from "next/navigation";
import { Estimate } from "@/components/estimate";
import { getService } from "@/config/services";

export function EstimateRoute() {
  const service = useSearchParams().get("service");
  const selected = service ? getService(service)?.id : undefined;
  return <Estimate key={selected ?? "estimate"} initialService={selected}/>;
}
