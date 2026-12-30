"use client";

import { useState } from "react";
import { defaultSelection } from "@/config/studio";
import { StudioScene } from "./studio-scene";

const before = defaultSelection("kitchen");
const after = { ...before, surfaces: { ...before.surfaces, Cabinets: "Harbor Blue" }, finish: "Satin" };

export function StudioTeaserPreview() {
  const [showAfter, setShowAfter] = useState(true);

  return <figure className="teaser-preview">
    <StudioScene selection={showAfter ? after : before}/>
    <figcaption>
      <span>Cabinet finish preview</span>
      <div className="segmented" aria-label="Cabinet finish comparison">
        <button type="button" aria-pressed={!showAfter} onClick={() => setShowAfter(false)}>Before</button>
        <button type="button" aria-pressed={showAfter} onClick={() => setShowAfter(true)}>After</button>
      </div>
    </figcaption>
  </figure>;
}
