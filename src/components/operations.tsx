"use client";

import { useState } from "react";
import { demoAdapter } from "@/lib/project";
import { bookingsEndpoint, bookingsSheet } from "@/config/site";
import { emptyQuote } from "@/lib/quote";
import { DemoQuote } from "./demo-quote";
import { EstimateSummary } from "./estimate-summary";
import { useDemo } from "./demo-state";
import { ButtonLink, Icon } from "./ui";

const workflow = [
  { title: "Intake received", description: "Review the requested services, project notes, photos and finish preferences." },
  { title: "On-site assessment", description: "Walk the property and confirm the scope, condition and materials." },
  { title: "Final quote", description: "Prepare pricing after assessing the project in person." },
  { title: "Agreement", description: "Get customer approval and sign the agreed scope." },
  { title: "Schedule the work", description: "Arrange the painting or refinishing dates after approval." },
  { title: "Invoice and payment", description: "Handle invoicing according to the agreed terms." },
];

export function Operations() {
  const { record, exampleQuote, setExampleQuote, updateRecordQuote } = useDemo();
  const [example, setExample] = useState<ReturnType<typeof demoAdapter.example>>();
  const active = example ?? record;

  return <div className="operations-grid">
    <div className="panel handoff">
      <div className="summary-heading"><h2>Incoming estimate request</h2>{active && <strong className="reference">{active.reference}</strong>}</div>
      <p className="field-hint">{active === record && record ? (bookingsEndpoint ? "Current test request from this tab." : "Current simulated request from this tab.") : "Fictional request for the presentation."}</p>
      {active ? <EstimateSummary draft={active.draft}/> : <p>Open a fictional request to see the details Raymond would review.</p>}
      <div className="operation-actions">
        {active && <a href="#demo-quote" className="button button-primary">Go to quote <Icon name="arrow" size={17}/></a>}
        {bookingsSheet && <a href={bookingsSheet} target="_blank" rel="noreferrer" className="button button-outline">Open private booking log <Icon name="up-right" size={17}/></a>}
        <ButtonLink href="/owner" variant="outline" icon="up-right">Owner sign-in</ButtonLink>
        {example && record
          ? <button type="button" className="button button-outline" onClick={() => setExample(undefined)}>Show current request</button>
          : !example && <button type="button" className="button button-outline" onClick={() => setExample(demoAdapter.example())}>Open fictional request</button>}
        <ButtonLink href="/estimate">Back to estimate</ButtonLink>
      </div>
    </div>
    <div className="operations-side">
      {active && <DemoQuote key={active.reference} record={active} quote={example ? exampleQuote : active.quote ?? emptyQuote}
        update={example ? setExampleQuote : (change) => updateRecordQuote(active.reference, change)}/>}
      <div className="panel workflow">
        <h2>Proposed handoff</h2><p>Jobber is a candidate for production. This demo shows the handoff without connecting to an account.</p>
        <ol>{workflow.map(({ title, description }, index) => <li key={title}><span>{index + 1}</span><div><strong>{title}</strong><p>{description}</p></div></li>)}</ol>
        <p className="operations-note"><Icon name="calendar" size={19}/> The sample appointment is for an estimate. Painting dates would be arranged after approval.</p>
      </div>
    </div>
  </div>;
}
