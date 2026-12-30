import { getService } from "@/config/services";
import { formatAppointment } from "@/lib/availability";
import type { EstimateDraft } from "@/lib/project";
import { PhotoList } from "./photo-input";
import { StudioSummary } from "./studio";

export function EstimateSummary({ draft, edit }: { draft: EstimateDraft; edit?: (step: number) => void }) {
  function heading(title: string, step: number) {
    return <div className="summary-heading"><h3>{title}</h3>{edit && <button type="button" className="text-link" onClick={() => edit(step)} aria-label={`Edit ${title.toLowerCase()}`}>Edit</button>}</div>;
  }

  return <div className="review-list">
    <section>{heading("Services", 0)}
      <ul>{draft.serviceIds.map((id) => <li key={id}><strong>{getService(id)?.title}</strong>{draft.serviceDetails[id] && <span className="review-detail">{draft.serviceDetails[id]}</span>}</li>)}</ul>
    </section>
    <section>{heading("Project details", 1)}
      <p className="project-notes">{draft.description}</p>
      <dl>{[
        ["Property type", draft.propertyType], ["Approximate size", draft.size], ["Timeline", draft.timeline], ["Budget preference", draft.budgetTier],
      ].filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {draft.studioSelection && <StudioSummary selection={draft.studioSelection}/>}
      <p className="field-hint">{draft.photos.length ? `${draft.photos.length} local ${draft.photos.length === 1 ? "photo" : "photos"}` : "No photos added"}</p>
      <PhotoList photos={draft.photos}/>
    </section>
    <section>{heading("Contact and location", 2)}
      <p><strong>{draft.firstName} {draft.lastName}</strong></p><p>{draft.email}</p><p>{draft.phone}</p><p>{draft.projectLocation}</p>
    </section>
    <section>{heading("Appointment", 3)}
      <p>{draft.appointment ? formatAppointment(draft.appointment) : "Choose a sample appointment."}</p>
      <p className="field-hint">Simulated on-site estimate</p>
    </section>
  </div>;
}
