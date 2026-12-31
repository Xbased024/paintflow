import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const code = readFileSync(new URL("../owner-app/Code.gs", import.meta.url), "utf8");
const testReference = "PF-1234ABCD";

function fixture() {
  const blocks = {
    bookings: [
      [], [], [], [],
      ["", "Reference", "Status", "Received (Pacific)", "Visit date (Pacific)", "Visit time (Pacific)",
        "Customer", "Services", "Phone", "Email", "Project address", "Project notes", "Property type",
        "Approximate size", "Timeline", "Budget", "Paint Studio choices", "Local photo count", "Owner notes"],
      ["", testReference, "New test request", "2026-12-30 14:00", "2027-01-04", "11:00",
        "Casey Example", "Cabinet Refinishing", "310-555-0142", "casey@example.com", "123 Example Lane",
        "Refinish doors", "", "12 doors", "", "", "", "0", ""],
    ] as unknown[][],
    quotes: [["Booking reference", "Status", "Scope of work", "Total (USD)", "Updated (Pacific)", "Updated by", "Revision"]] as unknown[][],
  };

  function sheet(rows: unknown[][]) {
    return {
      getLastRow: () => rows.length,
      getRange(start: number, column: number, count: number, width: number) {
        const matrix = () => rows.slice(start - 1, start - 1 + count)
          .map((row) => row.slice(column - 1, column - 1 + width));
        return {
          getValues: matrix,
          getDisplayValues: () => matrix().map((row) => row.map(String)),
          setValues(values: unknown[][]) {
            values.forEach((row, index) => rows[start - 1 + index] = [...row]);
          },
          createTextFinder(value: string) {
            return {
              matchEntireCell() { return this; },
              matchCase() { return this; },
              findNext() {
                const index = matrix().findIndex((row) => row[0] === value);
                return index < 0 ? null : { getRow: () => start + index };
              },
            };
          },
        };
      },
    };
  }

  const session = { email: "owner@example.com" };
  let opens = 0;
  const context = {
    Session: { getActiveUser: () => ({ getEmail: () => session.email }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (key: string) => key === "ALLOWED_OWNER_EMAILS" ? "owner@example.com, raymond@example.com" : "fixture-sheet",
    }) },
    SpreadsheetApp: {
      openById: () => {
        opens++;
        return { getSheetByName: (name: string) => name === "Bookings" ? sheet(blocks.bookings) : name === "Quotes" ? sheet(blocks.quotes) : null };
      },
      flush: () => {},
    },
    Utilities: { formatDate: () => "2026-12-30 14:01" },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
  };
  const api = runInNewContext(code + "\n({listBookings, getBooking, saveQuote});", context);
  return { api, session, blocks, get opens() { return opens; } };
}

test("every owner RPC rejects unsigned and unapproved users before touching Sheets", () => {
  const f = fixture();
  for (const email of ["", "outsider@example.com", "notowner@example.com"]) {
    f.session.email = email;
    assert.throws(() => f.api.listBookings("", 1), /does not have PaintFlow owner access/);
    assert.throws(() => f.api.getBooking(testReference), /does not have PaintFlow owner access/);
    assert.throws(() => f.api.saveQuote(testReference, {}), /does not have PaintFlow owner access/);
  }
  assert.equal(f.opens, 0);
});

test("a case-insensitive allowlist grants request search and detail access", () => {
  const f = fixture();
  f.session.email = "Raymond@Example.Com";
  const list = f.api.listBookings("cabinet", 12);
  assert.equal(list.total, 1);
  assert.equal(list.page, 1);
  assert.equal(list.bookings[0].reference, testReference);
  assert.equal(list.bookings[0].email, undefined);
  assert.equal(f.api.listBookings("garage", 1).total, 0);
  assert.equal(f.api.getBooking(testReference).booking.email, "casey@example.com");
  assert.throws(() => f.api.getBooking("PF-00000000"), /could not be found/);
});

test("quotes are tied to bookings, preserve exact cents, resist formulas, and enforce revisions", () => {
  const f = fixture();
  const payload = { scope: "=Fictional cabinet scope", price: "$1,200.05", action: "save", revision: 0 };
  assert.throws(() => f.api.saveQuote(testReference, { ...payload, price: "12.999" }), /two decimal places/);
  assert.throws(() => f.api.saveQuote("PF-00000000", payload), /could not be found/);
  const first = f.api.saveQuote(testReference, payload);
  assert.equal(first.status, "Draft");
  assert.equal(first.cents, 120005);
  assert.equal(first.revision, 1);
  assert.equal(f.blocks.quotes[1][2], "'=Fictional cabinet scope");
  assert.throws(() => f.api.saveQuote(testReference, payload), /changed/);

  const send = { scope: "Prep and refinish 12 doors.", price: "$1,200.05", action: "send", revision: 1 };
  assert.equal(f.api.saveQuote(testReference, send).status, "Sent (demo)");
  assert.equal(f.api.saveQuote(testReference, send).revision, 2);
  assert.equal(f.blocks.quotes.length, 2);
  assert.equal(f.api.getBooking(testReference).quote.cents, 120005);
  assert.throws(() => f.api.saveQuote(testReference, { ...payload, revision: 2 }), /marked as sent/);
});
