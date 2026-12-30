import { test } from "node:test";
import assert from "node:assert/strict";
import { appointmentZone, formatAppointment, isAvailable, mockAvailability } from "../src/lib/availability.ts";
import { demoAdapter, emptyDraft, fictionalDraft, maxPhotoBytes, photoError, validateStep } from "../src/lib/project.ts";
import { formatQuotePrice, previewQuote } from "../src/lib/quote.ts";

test("availability follows the Pacific date, excludes past days and skips weekends", () => {
  const now = new Date("2026-12-31T03:00:00Z");
  const days = mockAvailability(now);
  assert.equal(days[0].date, "2026-12-31");
  assert.equal(days.length, 15);
  assert.ok(days.every(({ date, times }) =>
    date > "2026-12-30" && times.length > 0 && ![0, 6].includes(new Date(`${date}T12:00Z`).getUTCDay()),
  ));
});

test("appointments require a generated Pacific date and time, including around daylight saving", () => {
  const now = new Date("2026-03-08T09:30:00Z");
  const [{ date, times }] = mockAvailability(now);
  const appointment = { date, time: times[0], timeZone: appointmentZone };
  assert.equal(date, "2026-03-09");
  assert.equal(isAvailable(appointment, now), true);
  assert.equal(isAvailable({ ...appointment, time: "03:00" }, now), false);
  assert.equal(isAvailable({ ...appointment, date: "2026-03-07" }, now), false);
  assert.match(formatAppointment(appointment), /Monday, March 9 at \d+:\d+ [AP]M Pacific/);
});

test("required fields reject missing or malformed input and accept the fictional draft", () => {
  const draft = emptyDraft();
  assert.deepEqual(Object.keys(validateStep(draft, 0)), ["services"]);
  assert.deepEqual(Object.keys(validateStep(draft, 1)), ["description"]);
  assert.deepEqual(Object.keys(validateStep(draft, 2)), ["firstName", "lastName", "email", "phone", "projectLocation"]);
  assert.deepEqual(Object.keys(validateStep(draft, 3)), ["appointment"]);
  const sample = fictionalDraft();
  for (const step of [0, 1, 2, 3]) assert.deepEqual(validateStep(sample, step), {});
  assert.ok(validateStep({ ...sample, phone: "310-555-0142 x" }, 2).phone);
});

test("photo validation admits common preview formats within the limit and rejects HEIC", () => {
  assert.equal(photoError({ type: "image/webp", size: maxPhotoBytes }), undefined);
  assert.match(photoError({ type: "image/heic", size: 30 }) ?? "", /Convert HEIC/);
  assert.match(photoError({ type: "image/png", size: maxPhotoBytes + 1 }) ?? "", /10 MB/);
  assert.match(photoError({ type: "image/jpeg", size: 0 }) ?? "", /1 byte/);
});

test("the demo adapter creates independent local references and preserves handoff details", () => {
  const draft = fictionalDraft();
  const first = demoAdapter.submit(draft);
  const second = demoAdapter.submit(draft);
  assert.match(first.reference, /^PF-[A-F0-9]{8}$/);
  assert.notEqual(first.reference, second.reference);
  assert.deepEqual(first.draft.studioSelection, draft.studioSelection);
  assert.equal(demoAdapter.example().reference, "PF-EXAMPLE");
});

test("a quote preview keeps the approved scope and formats the exact USD amount", () => {
  const result = previewQuote({ scope: "  Prep the slab.\nApply epoxy coating.  ", price: "$1,250.05" });
  assert.deepEqual(result.quote, {
    stage: "preview",
    draft: { scope: "Prep the slab.\nApply epoxy coating.", price: "$1,250.05" },
    totalCents: 125005,
  });
  assert.equal(formatQuotePrice(125005), "$1,250.05");
  assert.equal(formatQuotePrice(Number.MAX_SAFE_INTEGER), "$90,071,992,547,409.91");
  assert.equal(previewQuote({ scope: "Sample", price: ".5" }).quote?.stage, "preview");
});

test("a quote preview requires scope and a positive price in dollars and cents", () => {
  const blank = previewQuote({ scope: "   ", price: "" });
  assert.ok(blank.errors?.scope);
  assert.ok(blank.errors?.price);
  for (const price of ["0", "-25", "19.999", "1,20.00", "9e3", "90071992547409.92"]) {
    assert.ok(previewQuote({ scope: "Sample", price }).errors?.price, price);
  }
});
