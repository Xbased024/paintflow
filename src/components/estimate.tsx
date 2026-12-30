"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { getService, services, type ServiceId } from "@/config/services";
import { appointmentZone, formatAppointment, formatDate, formatTime, mockAvailability } from "@/lib/availability";
import { demoAdapter, fictionalDraft, steps, tiers, validateStep, type EstimateDraft } from "@/lib/project";
import { bookingsEndpoint } from "@/config/site";
import { saveTestBooking } from "@/lib/bookings";
import { useDemo } from "./demo-state";
import { EstimateSummary } from "./estimate-summary";
import { PhotoInput } from "./photo-input";
import { StudioSummary } from "./studio";
import { ButtonLink, Icon, PageHeading } from "./ui";

const titles = ["Which services do you need?", "Tell us about your project.", "How can we reach you?", "Choose a date and time.", "Review your demo request."];
const descriptions = [
  "Choose every service that fits your project.",
  "Describe the space and the changes you have in mind.",
  "Use fictional contact and property details for this test.",
  "Demo availability. Times are in Pacific time and come from a sample calendar.",
  "Check your details and make any edits before simulating the request.",
];

type Errors = Record<string, string>;

function Field({ label, id, error, optional, children }: { label: string; id: string; error?: string; optional?: boolean; children: ReactNode }) {
  return <div className="field">
    <label htmlFor={id}>{label} {optional && <span className="optional">Optional</span>}</label>
    {children}
    {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
  </div>;
}

function inputState(id: string, error?: string) {
  return { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined };
}

function SelectField({ id, label, options, value, onChange }: { id: string; label: string; options: readonly string[]; value: string; onChange: (v: string) => void }) {
  return <Field id={id} label={label} optional><select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
    <option value="">Choose an option</option>{options.map((option) => <option key={option}>{option}</option>)}
  </select></Field>;
}

function ServiceFields({ draft, update, error }: { draft: EstimateDraft; update: (patch: Partial<EstimateDraft>) => void; error?: string }) {
  return <>
    <fieldset aria-describedby={error ? "service-error" : undefined}>
      <legend className="sr-only">Services</legend>
      <div className="service-options">{services.map(({ id, title }) => {
        const selected = draft.serviceIds.includes(id);
        return <label className={`service-option${selected ? " selected" : ""}`} key={id}>
          <input type="checkbox" name="services" checked={selected} onChange={() => {
            const serviceIds = selected ? draft.serviceIds.filter((item) => item !== id) : [...draft.serviceIds, id];
            update({ serviceIds });
          }}/><span>{title}</span>
        </label>;
      })}</div>
      {error && <p className="field-error" id="service-error" role="alert">{error}</p>}
    </fieldset>
    {draft.serviceIds.length > 0 && <div className="field-grid service-followups">
      {draft.serviceIds.map((id) => {
        const service = getService(id);
        if (!service) return null;
        return <SelectField key={id} id={`scope-${id}`} label={service.question} options={service.options} value={draft.serviceDetails[id] ?? ""} onChange={(value) => update({ serviceDetails: { ...draft.serviceDetails, [id]: value } })}/>;
      })}
    </div>}
  </>;
}

function ProjectFields({ draft, update, errors }: { draft: EstimateDraft; update: (patch: Partial<EstimateDraft>) => void; errors: Errors }) {
  const { createPhoto, releasePhoto } = useDemo();
  return <div className="form-stack">
    {draft.studioSelection && <div className="saved-studio">
      <div className="summary-heading"><h3>Saved Paint Studio selections</h3><div><Link href="/studio" className="text-link">Edit in Studio</Link><button className="text-link" type="button" onClick={() => update({ studioSelection: undefined })}>Clear</button></div></div>
      <StudioSummary selection={draft.studioSelection}/>
    </div>}
    <Field id="description" label="Project description" error={errors.description}>
      <textarea {...inputState("description", errors.description)} required rows={4} maxLength={2000} placeholder="For example, we’d like to repaint the kitchen cabinets and keep the existing hardware." value={draft.description} onChange={(event) => update({ description: event.target.value })}/>
    </Field>
    <div className="field-grid">
      <SelectField id="property" label="Property type" options={["Single-family home", "Condo or townhome", "HOA or community property", "Commercial property", "Other"]} value={draft.propertyType} onChange={(propertyType) => update({ propertyType })}/>
      <Field id="size" label="Approximate size" optional><input id="size" maxLength={100} placeholder="For example, 2 rooms or 300 sq ft" value={draft.size} onChange={(event) => update({ size: event.target.value })}/></Field>
      <SelectField id="timeline" label="Desired timeline" options={["As soon as possible", "Within 1–3 months", "In 3+ months", "Flexible"]} value={draft.timeline} onChange={(timeline) => update({ timeline })}/>
      <SelectField id="budget" label="Budget preference" options={tiers} value={draft.budgetTier ?? ""} onChange={(budgetTier) => update({ budgetTier: tiers.find((tier) => tier === budgetTier) })}/>
    </div>
    <div><h3>Project and inspiration photos <span className="optional">Optional</span></h3><p className="field-hint">Add up to six photos. Previews stay in this browser tab.</p>
      <PhotoInput photos={draft.photos} setPhotos={(photos) => update({ photos })} createPhoto={createPhoto} releasePhoto={releasePhoto}/>
    </div>
  </div>;
}

const contactFields = [
  { id: "firstName", label: "First name", sample: "Casey", type: "text", max: 80 },
  { id: "lastName", label: "Last name", sample: "Example", type: "text", max: 80 },
  { id: "email", label: "Email", sample: "casey@example.com", type: "email", max: 160 },
  { id: "phone", label: "Phone", sample: "310-555-0142", type: "tel", max: 35 },
  { id: "projectLocation", label: "Property address or project location", sample: "123 Example Lane, Sample City, CA", type: "text", max: 240 },
] as const;

function ContactFields({ draft, update, errors }: { draft: EstimateDraft; update: (patch: Partial<EstimateDraft>) => void; errors: Errors }) {
  return <div className="field-grid contact-fields">{contactFields.map(({ id, label, sample, type, max }) => <Field key={id} label={label} id={id} error={errors[id]}>
    <input {...inputState(id, errors[id])} type={type} placeholder={sample} autoComplete="off" required maxLength={max} value={draft[id]} onChange={(event) => update({ [id]: event.target.value })}/>
  </Field>)}</div>;
}

function Scheduler({ draft, update, error }: { draft: EstimateDraft; update: (patch: Partial<EstimateDraft>) => void; error?: string }) {
  const [days] = useState(() => mockAvailability());
  const pageSize = 5;
  const [page, setPage] = useState(() => Math.max(0, Math.floor(days.findIndex(({ date }) => date === draft.appointment?.date) / pageSize)));
  const [date, setDate] = useState(() => days.find((day) => day.date === draft.appointment?.date)?.date ?? days[0].date);
  const dates = days.slice(page * pageSize, (page + 1) * pageSize);
  const times = days.find((day) => day.date === date)?.times ?? [];

  function browse(next: number) {
    setPage(next);
    if (!days.slice(next * pageSize, (next + 1) * pageSize).some((day) => day.date === date)) {
      setDate(days[next * pageSize].date);
    }
  }

  return <div className="schedule" aria-describedby={error ? "appointment-error" : undefined}>
    <div className="schedule-header"><strong>{formatDate(dates[0].date, { month: "long", year: "numeric" })}</strong>
      <div><button className="icon-button" type="button" aria-label="Previous dates" disabled={page === 0} onClick={() => browse(page - 1)}><Icon name="back" size={17}/></button><button className="icon-button" type="button" aria-label="More dates" disabled={(page + 1) * pageSize >= days.length} onClick={() => browse(page + 1)}><Icon name="arrow" size={17}/></button></div>
    </div>
    <fieldset><legend className="sr-only">Available dates</legend><div className="calendar-days">
      {dates.map((day) => <button type="button" key={day.date} aria-pressed={date === day.date} onClick={() => {
        setDate(day.date);
        if (draft.appointment && draft.appointment.date !== day.date) update({ appointment: undefined });
      }}><small>{formatDate(day.date, { weekday: "short" })}</small><strong>{formatDate(day.date, { day: "numeric" })}</strong><small>{formatDate(day.date, { month: "short" })}</small><span className="sr-only">{formatDate(day.date, { year: "numeric" })}</span></button>)}
    </div></fieldset>
    <fieldset className="slot-field"><legend>Available times <span className="optional">Pacific</span></legend>
      <div className="segmented">{times.map((time) => <button type="button" key={time} aria-pressed={draft.appointment?.date === date && draft.appointment.time === time} onClick={() => update({ appointment: { date, time, timeZone: appointmentZone } })}>{formatTime(time)}</button>)}</div>
    </fieldset>
    {draft.appointment && <p className="appointment-choice" aria-live="polite"><Icon name="check" size={18}/>{formatAppointment(draft.appointment)}</p>}
    {error && <p className="field-error" id="appointment-error" role="alert">{error}</p>}
  </div>;
}

export function Estimate({ initialService }: { initialService?: ServiceId }) {
  const { draft, update: updateDraft, step, setStep, record, setRecord, replaceDraft } = useDemo();
  const [errors, setErrors] = useState<Errors>({});
  const [returnToReview, setReturnToReview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const submission = useRef<ReturnType<typeof demoAdapter.submit>>(undefined);
  const inFlight = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusAfterNavigation = useRef(false);
  const initialApplied = useRef<ServiceId | undefined>(undefined);

  useEffect(() => {
    if (initialService && initialApplied.current !== initialService) {
      initialApplied.current = initialService;
      if (!draft.serviceIds.includes(initialService)) updateDraft({ serviceIds: [...draft.serviceIds, initialService] });
      setStep(0);
      setRecord(undefined);
    }
  }, [draft.serviceIds, initialService, setRecord, setStep, updateDraft]);

  useEffect(() => {
    if (focusAfterNavigation.current) {
      focusAfterNavigation.current = false;
      heading.current?.focus();
    }
  }, [step, record]);

  function update(patch: Partial<EstimateDraft>) {
    updateDraft(patch);
    if (Object.keys(errors).length) {
      const remaining = validateStep({ ...draft, ...patch }, step);
      setErrors(Object.fromEntries(Object.entries(remaining).filter(([field]) => field in errors)));
    }
  }

  function navigate(next: number, fromReview = false) {
    focusAfterNavigation.current = next !== step;
    setErrors({});
    setSaveError("");
    setReturnToReview(fromReview);
    setStep(next);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const toValidate = step === 4 ? [0, 1, 2, 3] : [step];
    for (const current of toValidate) {
      const found = validateStep(draft, current);
      if (Object.keys(found).length) {
        if (current !== step) navigate(current);
        setErrors(found);
        requestAnimationFrame(() => {
          const first = Object.keys(found)[0];
          const target = document.getElementById(first) ??
            document.querySelector<HTMLElement>(first === "services" ? "input[name=services]" : ".calendar-days button[aria-pressed=true]");
          target?.focus();
        });
        return;
      }
    }
    if (step < 4) {
      navigate(returnToReview ? 4 : step + 1);
      return;
    }

    const next = submission.current?.draft === draft ? submission.current : demoAdapter.submit(draft);
    submission.current = next;
    if (!bookingsEndpoint) {
      focusAfterNavigation.current = true;
      setRecord(next);
      return;
    }

    inFlight.current = true;
    setSaving(true);
    setSaveError("");
    try {
      await saveTestBooking(next);
      focusAfterNavigation.current = true;
      setRecord(next);
    } catch {
      setSaveError("We couldn't verify that the request was saved. Your details are still here. Try submitting again.");
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  function reset() {
    focusAfterNavigation.current = Boolean(record || step);
    replaceDraft();
    setErrors({});
    setReturnToReview(false);
    setSaveError("");
  }

  if (record) return <section className="shell interior-section confirmation-wrap">
    <div className="panel confirmation">
      <span className="confirmation-icon"><Icon name="check" size={32}/></span>
      <h1 ref={heading} tabIndex={-1}>{bookingsEndpoint ? "Test request saved." : "Demo request complete."}</h1>
      {bookingsEndpoint
        ? <p>Your test request is in the owner’s booking log. The requested visit is a sample appointment.</p>
        : <p>No request was sent and no real appointment was booked.</p>}
      <dl><div><dt>Demo reference</dt><dd>{record.reference}</dd></div>{record.draft.appointment && <div><dt>Sample on-site estimate</dt><dd>{formatAppointment(record.draft.appointment)}</dd></div>}</dl>
      <div className="confirmation-actions"><ButtonLink href="/demo/operations">View demo handoff</ButtonLink><button type="button" className="button button-outline" onClick={reset}>Start over</button></div>
    </div>
  </section>;

  return <section className="shell interior-section estimate-page">
    <PageHeading title="Book a free estimate.">Tell us about your project and choose a sample on-site appointment.</PageHeading>
    <div className="estimate-layout">
      <aside className="estimate-sidebar">
        <ol className="progress-list" aria-label="Estimate progress">{steps.map((label, index) => <li key={label} aria-current={index === step ? "step" : undefined} className={index < step ? "step-complete" : undefined}>
          <button type="button" disabled={saving || index >= step} onClick={() => navigate(index)}>
            <span>{index < step ? <Icon name="check" size={16}/> : index + 1}</span>{label}
          </button>
        </li>)}</ol>
        <div className="demo-hint"><strong>{bookingsEndpoint ? "Public booking test" : "Private demo"}</strong>
          <p>{bookingsEndpoint ? "Use fictional details. Request details go to the owner’s private booking log. Photos stay in this tab." : "Use fictional details. The demo keeps entries in memory and never sends a request."}</p>
          <button type="button" className="text-link" disabled={saving || draft.email === "casey@example.com"} onClick={() => {
            const example = fictionalDraft();
            replaceDraft(example);
            navigate(0);
          }}>Load fictional example</button><Link className="text-link exit-link" href="/">Exit to home</Link>
        </div>
      </aside>
      <form className="panel estimate-panel" onSubmit={handleSubmit} noValidate autoComplete="off">
        <p className="step-count">Step {step + 1} of {steps.length}</p>
        <h2 ref={heading} tabIndex={-1}>{titles[step]}</h2>
        <p className="step-description">{descriptions[step]}</p>
        {step === 0 && <ServiceFields draft={draft} update={update} error={errors.services}/>}
        {step === 1 && <ProjectFields draft={draft} update={update} errors={errors}/>}
        {step === 2 && <ContactFields draft={draft} update={update} errors={errors}/>}
        {step === 3 && <Scheduler draft={draft} update={update} error={errors.appointment}/>}
        {step === 4 && <EstimateSummary draft={draft} edit={saving ? undefined : (next) => navigate(next, true)}/>}
        {saveError && <p className="field-error" role="alert">{saveError}</p>}
        <div className="form-actions">
          {step > 0 ? <button className="button button-outline" type="button" disabled={saving} onClick={() => navigate(step - 1)}><Icon name="back" size={17}/> Back</button> : <button className="text-link reset-draft" type="button" onClick={reset}>Clear draft</button>}
          <button className="button button-primary" type="submit" disabled={saving}>{step === 4 ? (saving ? "Saving…" : bookingsEndpoint ? "Submit test request" : "Simulate estimate request") : returnToReview ? "Back to review" : "Continue"} <Icon name="arrow" size={17}/></button>
        </div>
      </form>
    </div>
  </section>;
}
