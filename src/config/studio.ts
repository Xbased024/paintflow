import type { SceneId, StudioSelection } from "@/lib/project";
import type { ServiceId } from "./services";

export const swatches = [
  { name: "Warm Linen", color: "#ddd4c3" },
  { name: "Chalk White", color: "#f1ede4" },
  { name: "Quiet Stone", color: "#a7a6a1" },
  { name: "Sage Leaf", color: "#929b83" },
  { name: "Harbor Blue", color: "#526d87" },
  { name: "Clay Dust", color: "#ab7566" },
  { name: "Deep Navy", color: "#263d52" },
  { name: "Charcoal", color: "#41494c" },
] as const;

export const scenes: Record<SceneId, { name: string; service: ServiceId; surfaces: Record<string, string>; finishes: string[]; note: string }> = {
  "living-room": {
    name: "Living room", service: "residential-painting",
    surfaces: { Walls: "Warm Linen", "Accent wall": "Quiet Stone", Trim: "Chalk White" },
    finishes: ["Matte", "Eggshell", "Satin"], note: "Try a wall color, add contrast to the side wall, or soften the trim.",
  },
  kitchen: {
    name: "Kitchen", service: "cabinet-refinishing", surfaces: { Cabinets: "Quiet Stone", Walls: "Warm Linen" },
    finishes: ["Matte", "Satin", "Semi-gloss"], note: "See how cabinet color and sheen play against the walls and stone counters.",
  },
  garage: {
    name: "Garage", service: "floor-coating", surfaces: { Floor: "Quiet Stone" },
    finishes: ["Smooth satin", "Epoxy flake", "High gloss"], note: "Compare floor colors, sheen and a speckled epoxy flake pattern.",
  },
};
export const sceneIds = Object.keys(scenes) as SceneId[];

export function defaultSelection(scene: SceneId): StudioSelection {
  return { scene, surfaces: { ...scenes[scene].surfaces }, finish: scenes[scene].finishes[0] };
}

export function isScene(value: string | undefined): value is SceneId {
  return sceneIds.some((id) => id === value);
}

export function colorFor(name: string) {
  return swatches.find((swatch) => swatch.name === name)?.color ?? swatches[0].color;
}
