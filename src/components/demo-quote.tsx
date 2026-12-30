"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { brand } from "@/config/brand";
import { getService } from "@/config/services";
import type { DemoRecord } from "@/lib/project";
import { formatQuotePrice, previewQuote, type Quote } from "@/lib/quote";
import { Icon } from "./ui";

export function DemoQuote({ record, quote, update }: {
  record: DemoRecord;
  quote: Quote;
  update: (change: (current: Quote) => Quote) => void;
}) {
  const [showErrors, setShowErrors] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const { draft, stage } = quote;
  const errors = showErrors && stage === "draft" ? previewQuote(draft).errors : undefined;

  useEffect(() => {
    if (focusHeading.current) {
      focusHeading.current = false;
      heading.current?.focus();
    }
  }, [stage]);

  function changeStage(from: Quote["stage"], next: Quote) {
    focusHeading.current = true;
    setShowErrors(false);
    update((current) => current.stage === from ? next : current);
  }

  function showPreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = previewQuote(draft);
    if (result.quote) {
      changeStage("draft", result.quote);
      return;
    }
    setShowErrors(true);
    const target = event.currentTarget.elements.namedItem(result.errors.scope ? "scope" : "price");
    if (target instanceof HTMLElement) target.focus();
  }

  return <section className="panel quote-panel" id="demo-quote" aria-labelledby="demo-quote-heading">
    <h2 ref={heading} id="demo-quote-heading" tabIndex={-1}>
      {stage === "draft" ? "Prepare a quote" : stage === "preview" ? "Quote preview" : "Quote marked as sent"}
    </h2>
    {stage === "draft" ? <>
      <p className="quote-intro">Enter the scope and total price for request {record.reference}.</p>
      <form noValidate className="form-stack" onSubmit={showPreview}>
        <div className="field">
          <label htmlFor="quote-scope">Scope of work</label>
          <textarea id="quote-scope" name="scope" rows={5} required value={draft.scope}
            placeholder="Describe the preparation, materials, and work included."
            aria-invalid={errors?.scope ? true : undefined}
            aria-describedby={errors?.scope ? "quote-scope-error" : undefined}
            onChange={(event) => {
              const scope = event.target.value;
              update((current) => current.stage === "draft" ? { ...current, draft: { ...current.draft, scope } } : current);
            }}/>
          {errors?.scope && <p className="field-error" id="quote-scope-error" role="alert">{errors.scope}</p>}
        </div>
        <div className="field">
          <label htmlFor="quote-price">Total price (USD)</label>
          <input id="quote-price" name="price" type="text" inputMode="decimal" autoComplete="off"
            required value={draft.price} placeholder="0.00"
            aria-invalid={errors?.price ? true : undefined}
            aria-describedby={errors?.price ? "quote-price-error" : undefined}
            onChange={(event) => {
              const price = event.target.value;
              update((current) => current.stage === "draft" ? { ...current, draft: { ...current.draft, price } } : current);
            }}/>
          {errors?.price && <p className="field-error" id="quote-price-error" role="alert">{errors.price}</p>}
        </div>
        <button type="submit" className="button button-primary">Preview quote <Icon name="arrow" size={17}/></button>
      </form>
    </> : <>
      {stage === "preview"
        ? <p className="quote-intro">Review what the customer would see.</p>
        : <p className="quote-sent"><Icon name="check" size={18}/> Simulated send complete. This quote stays in this browser tab.</p>}
      <article className="quote-preview">
        <div className="quote-preview-top"><h3>{brand.name} quote</h3><span>Demo only</span></div>
        <dl>
          <div><dt>Prepared for</dt><dd>{record.draft.firstName} {record.draft.lastName}</dd></div>
          <div><dt>Property</dt><dd>{record.draft.projectLocation}</dd></div>
          <div><dt>Estimate reference</dt><dd>{record.reference}</dd></div>
          <div><dt>Services</dt><dd>{record.draft.serviceIds.map((id) => getService(id)?.title).join(", ")}</dd></div>
        </dl>
        <h4>Scope of work</h4>
        <p className="project-notes">{draft.scope}</p>
        <div className="quote-total"><span>Total (USD)</span><strong>{formatQuotePrice(quote.totalCents)}</strong></div>
      </article>
      {stage === "preview" && <>
        <p className="field-hint quote-send-hint">Marking as sent updates the status in this tab only.</p>
        <div className="quote-actions">
          <button type="button" className="button button-outline" onClick={() => changeStage("preview", { stage: "draft", draft })}>Edit quote</button>
          <button type="button" className="button button-primary" onClick={() => changeStage("preview", { ...quote, stage: "sent" })}>Mark as sent (demo)</button>
        </div>
      </>}
    </>}
  </section>;
}
