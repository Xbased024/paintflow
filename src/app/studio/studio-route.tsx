"use client";

import { useSearchParams } from "next/navigation";
import { Studio } from "@/components/studio";
import { isScene } from "@/config/studio";

export function StudioRoute() {
  const scene = useSearchParams().get("scene") ?? undefined;
  const initial = isScene(scene) ? scene : undefined;
  return <Studio key={initial ?? "default"} initialScene={initial}/>;
}
