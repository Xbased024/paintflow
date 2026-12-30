"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { colorFor, defaultSelection, sceneIds, scenes, swatches } from "@/config/studio";
import { tiers, type Photo, type SceneId, type StudioSelection } from "@/lib/project";
import { useDemo } from "./demo-state";
import { PhotoInput } from "./photo-input";
import { StudioScene } from "./studio-scene";
import { Icon } from "./ui";

export function StudioSummary({ selection }: { selection: StudioSelection }) {
  return <div className="studio-summary">
    <strong>{scenes[selection.scene].name} · {selection.finish}</strong>
    <ul>{Object.entries(selection.surfaces).map(([surface, color]) => <li key={surface}><span style={{ backgroundColor: colorFor(color) }}/>{surface}: {color}</li>)}</ul>
  </div>;
}

export function Studio({ initialScene }: { initialScene?: SceneId }) {
  const { draft, update, setStep, setRecord } = useDemo();
  const router = useRouter();
  const [selection, setSelection] = useState(() => draft.studioSelection && (!initialScene || initialScene === draft.studioSelection.scene) ? draft.studioSelection : defaultSelection(initialScene ?? "living-room"));
  const [surface, setSurface] = useState(() => Object.keys(selection.surfaces)[0]);
  const [before, setBefore] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const localUrls = useRef(new Set<string>());
  const scene = scenes[selection.scene];

  useEffect(() => {
    const active = localUrls.current;
    return () => active.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function changeScene(id: SceneId) {
    setSelection({ ...defaultSelection(id), budgetTier: selection.budgetTier });
    setSurface(Object.keys(scenes[id].surfaces)[0]);
    setBefore(false);
  }

  return <>
    <div className="studio-grid">
      <div>
        <div className="segmented scene-switch" aria-label="Sample scene">{sceneIds.map((id) => <button key={id} type="button" aria-pressed={id === selection.scene} onClick={() => changeScene(id)}>{scenes[id].name}</button>)}</div>
        <figure className="studio-figure">
          <StudioScene selection={before ? defaultSelection(selection.scene) : selection}/>
          <figcaption><span>Illustrative sample scene</span><div className="segmented comparison" aria-label="Finish comparison"><button type="button" aria-pressed={before} onClick={() => setBefore(true)}>Before</button><button type="button" aria-pressed={!before} onClick={() => setBefore(false)}>After</button></div></figcaption>
        </figure>
        <p className="studio-note">{scene.note}</p>
      </div>
      <div className="studio-controls panel">
        <div className="control-heading"><h2>Choose your finish</h2><button type="button" className="text-link" onClick={() => { setSelection(defaultSelection(selection.scene)); setBefore(false); }}>Reset</button></div>
        <fieldset><legend>Surface</legend><div className="segmented">{Object.keys(selection.surfaces).map((name) => <button type="button" key={name} aria-pressed={surface === name} onClick={() => setSurface(name)}>{name}</button>)}</div></fieldset>
        <fieldset><legend>Color <span className="current-color">{selection.surfaces[surface]}</span></legend>
          <div className="swatches">{swatches.map(({ name, color }) => <button type="button" key={name} aria-label={name} title={name} aria-pressed={selection.surfaces[surface] === name} onClick={() => {
            setSelection({ ...selection, surfaces: { ...selection.surfaces, [surface]: name } }); setBefore(false);
          }}><span className="swatch-chip" style={{ backgroundColor: color }}>{selection.surfaces[surface] === name && <Icon name="check" size={16}/>}</span><span>{name}</span></button>)}</div>
        </fieldset>
        <fieldset><legend>Finish</legend><div className="segmented">{scene.finishes.map((finish) => <button type="button" key={finish} aria-pressed={selection.finish === finish} onClick={() => { setSelection({ ...selection, finish }); setBefore(false); }}>{finish}</button>)}</div></fieldset>
        <fieldset><legend>Budget preference <span className="optional">Optional</span></legend><div className="segmented">{tiers.map((tier) => <button type="button" key={tier} aria-pressed={selection.budgetTier === tier} onClick={() => setSelection({ ...selection, budgetTier: selection.budgetTier === tier ? undefined : tier })}>{tier}</button>)}</div><p className="field-hint">Illustrative preferences. Pricing is discussed after a walkthrough.</p></fieldset>
        <StudioSummary selection={selection}/>
        <button type="button" className="button button-primary full-button" onClick={() => {
          const serviceIds = draft.serviceIds.includes(scene.service) ? draft.serviceIds : [...draft.serviceIds, scene.service];
          update({ studioSelection: selection, serviceIds, budgetTier: selection.budgetTier ?? draft.budgetTier });
          setRecord(undefined);
          setStep(0);
          router.push("/estimate");
        }}>Apply to My Estimate <Icon name="arrow" size={17}/></button>
      </div>
    </div>
    <section className="studio-upload panel">
      <div><h2>Bring your own inspiration.</h2><p>Preview a photo from your device. The Studio recolors sample scenes only. Add photos to your <Link href="/estimate" className="text-link">estimate</Link> to include them in the demo request.</p></div>
      <PhotoInput photos={photos} setPhotos={setPhotos} limit={1} createPhoto={(file) => {
        const url = URL.createObjectURL(file);
        localUrls.current.add(url);
        return { url, name: file.name };
      }} releasePhoto={(url) => {
        if (localUrls.current.delete(url)) URL.revokeObjectURL(url);
      }}/>
    </section>
  </>;
}
