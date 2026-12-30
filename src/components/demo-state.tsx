"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { emptyDraft, type DemoRecord, type EstimateDraft, type Photo } from "@/lib/project";
import { emptyQuote, type Quote } from "@/lib/quote";

function useDemoStore() {
  const [draft, setDraft] = useState<EstimateDraft>(emptyDraft);
  const [step, setStep] = useState(0);
  const [record, setRecord] = useState<DemoRecord>();
  const [exampleQuote, setExampleQuote] = useState<Quote>(emptyQuote);
  const urls = useRef(new Set<string>());

  useEffect(() => {
    const activeUrls = urls.current;
    return () => activeUrls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function update(patch: Partial<EstimateDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function createPhoto(file: File): Photo {
    const url = URL.createObjectURL(file);
    urls.current.add(url);
    return { name: file.name, url };
  }

  function releasePhoto(url: string) {
    if (urls.current.delete(url)) URL.revokeObjectURL(url);
  }

  function updateRecordQuote(reference: string, updateQuote: (quote: Quote) => Quote) {
    setRecord((current) => current?.reference === reference
      ? { ...current, quote: updateQuote(current.quote ?? emptyQuote) }
      : current);
  }

  function replaceDraft(next: EstimateDraft = emptyDraft()) {
    urls.current.forEach(releasePhoto);
    setDraft(next);
    setRecord(undefined);
    setStep(0);
  }

  return {
    draft, update, step, setStep, record, setRecord, createPhoto, releasePhoto, replaceDraft,
    exampleQuote, setExampleQuote, updateRecordQuote,
  };
}

const DemoContext = createContext<ReturnType<typeof useDemoStore> | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const demo = useDemoStore();
  return <DemoContext value={demo}>{children}</DemoContext>;
}

export function useDemo() {
  const demo = useContext(DemoContext);
  if (!demo) throw new Error("DemoProvider is required.");
  return demo;
}
