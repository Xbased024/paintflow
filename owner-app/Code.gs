const BOOKING_HEADERS = [
  "Reference", "Status", "Received (Pacific)", "Visit date (Pacific)", "Visit time (Pacific)",
  "Customer", "Services", "Phone", "Email", "Project address", "Project notes", "Property type",
  "Approximate size", "Timeline", "Budget", "Paint Studio choices", "Local photo count", "Owner notes",
];
const QUOTE_HEADERS = [
  "Booking reference", "Status", "Scope of work", "Total (USD)", "Updated (Pacific)", "Updated by", "Revision",
];
const REFERENCE_PATTERN = /^PF-[A-F0-9]{8}$/;
const PAGE_SIZE = 25;

function doGet() {
  try {
    requireOwner_();
  } catch (_) {
    return HtmlService.createHtmlOutput(
      "<main style='font:16px system-ui;max-width:32rem;margin:4rem auto;padding:1rem'>" +
      "<h1>PaintFlow owner access</h1><p>This account does not have dashboard access. " +
      "Switch to an approved Google account or contact your PaintFlow administrator.</p></main>"
    ).setTitle("PaintFlow owner access").addMetaTag("viewport", "width=device-width, initial-scale=1");
  }

  return HtmlService.createHtmlOutputFromFile("Index")
    .setTitle("PaintFlow Owner Dashboard")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

function listBookings(query, page) {
  const owner = requireOwner_();
  const workbook = openWorkbook_();
  const sheet = bookingSheet_(workbook);
  const last = sheet.getLastRow();
  const rows = last > 5 ? sheet.getRange(6, 2, last - 5, 7).getDisplayValues() : [];
  const search = typeof query === "string" ? query.trim().toLowerCase().slice(0, 120) : "";
  const results = rows
    .filter(([reference, , , , , customer, service]) => REFERENCE_PATTERN.test(reference) &&
      [reference, customer, service].some((value) => value.toLowerCase().includes(search)))
    .sort((left, right) => right[2].localeCompare(left[2]));
  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const selected = Number.isSafeInteger(page) ? Math.min(pages, Math.max(1, page)) : 1;
  const offset = (selected - 1) * PAGE_SIZE;
  const quotes = quoteSheet_(workbook);
  const quoteStates = quotes && quotes.getLastRow() > 1
    ? new Map(quotes.getRange(2, 1, quotes.getLastRow() - 1, 2).getDisplayValues())
    : new Map();

  return {
    account: owner,
    total: results.length,
    page: selected,
    pages,
    bookings: results.slice(offset, offset + PAGE_SIZE).map((row) => ({
      ...summary_(row),
      quoteStatus: quoteStates.get(row[0]) || "",
    })),
  };
}

function getBooking(reference) {
  requireOwner_();
  requireReference_(reference);
  const workbook = openWorkbook_();
  const booking = bookingRow_(bookingSheet_(workbook), reference);
  const quote = readQuote_(quoteSheet_(workbook), reference);
  return { booking, quote };
}

function saveQuote(reference, input) {
  const owner = requireOwner_();
  requireReference_(reference);
  const { scope, cents, action, revision } = validateQuote_(input);

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) throw new Error("The quote is busy. Try saving again.");
  try {
    const workbook = openWorkbook_();
    bookingRow_(bookingSheet_(workbook), reference);
    const sheet = quoteSheet_(workbook, true);
    const row = findRow_(sheet, 1, 2, reference);
    const previous = row ? quoteFromRow_(sheet.getRange(row, 1, 1, QUOTE_HEADERS.length).getValues()[0]) : null;
    if (previous?.status === "Sent (demo)" && action === "send" && previous.scope === scope && previous.cents === cents) {
      return previous;
    }
    if ((previous?.revision ?? 0) !== revision) throw new Error("This quote changed. Reopen the booking before saving.");
    if (previous?.status === "Sent (demo)") throw new Error("This quote has already been marked as sent.");

    const status = action === "send" ? "Sent (demo)" : "Draft";
    const updatedAt = Utilities.formatDate(new Date(), "America/Los_Angeles", "yyyy-MM-dd HH:mm");
    const next = { reference, status, scope, cents, updatedAt, updatedBy: owner, revision: revision + 1 };
    sheet.getRange(row || sheet.getLastRow() + 1, 1, 1, QUOTE_HEADERS.length).setValues([[
      reference, status, sheetText_(scope), cents / 100, updatedAt, sheetText_(owner), next.revision,
    ]]);
    SpreadsheetApp.flush();
    return next;
  } finally {
    lock.releaseLock();
  }
}

function requireOwner_() {
  const email = Session.getActiveUser().getEmail().trim().toLowerCase();
  const configured = PropertiesService.getScriptProperties().getProperty("ALLOWED_OWNER_EMAILS") || "";
  const approved = configured.toLowerCase().split(/[\s,;]+/).filter(Boolean);
  if (!email || !approved.includes(email)) throw new Error("This account does not have PaintFlow owner access.");
  return email;
}

function openWorkbook_() {
  const id = PropertiesService.getScriptProperties().getProperty("BOOKING_SPREADSHEET_ID");
  if (!id) throw new Error("The owner dashboard has not been connected to a spreadsheet.");
  try {
    return SpreadsheetApp.openById(id);
  } catch (_) {
    throw new Error("Google Sheets access is unavailable. Use an approved account with access to the booking log.");
  }
}

function bookingSheet_(workbook) {
  const sheet = workbook.getSheetByName("Bookings");
  if (!sheet || !matchingHeaders_(sheet.getRange(5, 2, 1, BOOKING_HEADERS.length).getDisplayValues()[0], BOOKING_HEADERS)) {
    throw new Error("The Bookings tab has an unexpected column layout.");
  }
  return sheet;
}

function quoteSheet_(workbook, create) {
  const sheet = workbook.getSheetByName("Quotes");
  if (sheet) {
    if (!matchingHeaders_(sheet.getRange(1, 1, 1, QUOTE_HEADERS.length).getDisplayValues()[0], QUOTE_HEADERS)) {
      throw new Error("The Quotes tab has an unexpected column layout.");
    }
    return sheet;
  }
  if (!create) return null;
  const created = workbook.insertSheet("Quotes");
  created.getRange(1, 1, 1, QUOTE_HEADERS.length).setValues([QUOTE_HEADERS])
    .setBackground("#e8eff6").setFontColor("#10243d").setFontWeight("bold").setWrap(true);
  created.setFrozenRows(1);
  [140, 140, 365, 125, 167, 200, 80].forEach((width, index) => created.setColumnWidth(index + 1, width));
  created.getRange("C2:C").setWrap(true).setVerticalAlignment("top");
  created.getRange("D2:D").setNumberFormat("$#,##0.00");
  return created;
}

function matchingHeaders_(actual, expected) {
  return expected.every((label, index) => actual[index] === label);
}

function findRow_(sheet, column, start, reference) {
  const count = sheet.getLastRow() - start + 1;
  if (count < 1) return 0;
  const found = sheet.getRange(start, column, count, 1).createTextFinder(reference).matchEntireCell(true).matchCase(true).findNext();
  return found ? found.getRow() : 0;
}

function summary_(row) {
  const [reference, status, received, visitDate, visitTime, customer, service] = row;
  return { reference, status, received, visitDate, visitTime, customer, service };
}

function bookingRow_(sheet, reference) {
  const index = findRow_(sheet, 2, 6, reference);
  if (!index) throw new Error("The booking could not be found.");
  const row = sheet.getRange(index, 2, 1, BOOKING_HEADERS.length).getDisplayValues()[0];
  const [phone, email, address, notes, propertyType, size, timeline, budget, studio, photoCount, ownerNotes] = row.slice(7);
  return { ...summary_(row), phone, email, address, notes, propertyType, size, timeline, budget, studio, photoCount, ownerNotes };
}

function readQuote_(sheet, reference) {
  const index = sheet ? findRow_(sheet, 1, 2, reference) : 0;
  return index ? quoteFromRow_(sheet.getRange(index, 1, 1, QUOTE_HEADERS.length).getValues()[0]) : null;
}

function quoteFromRow_(row) {
  const [reference, status, scope, total, updated, updatedBy, revision] = row;
  const updatedAt = updated instanceof Date ? Utilities.formatDate(updated, "America/Los_Angeles", "yyyy-MM-dd HH:mm") : String(updated);
  return { reference, status, scope, cents: Math.round(Number(total) * 100), updatedAt, updatedBy, revision: Number(revision) };
}

function requireReference_(reference) {
  if (typeof reference !== "string" || !REFERENCE_PATTERN.test(reference)) throw new Error("Choose a valid booking.");
}

function validateQuote_(input) {
  const scope = typeof input?.scope === "string" ? input.scope.trim() : "";
  if (!scope || scope.length > 4000) throw new Error("Enter a scope of work with up to 4,000 characters.");
  const price = typeof input?.price === "string" ? input.price.trim() : "";
  const match = /^\$?\s*(?:(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?|\.(\d{1,2}))$/.exec(price);
  const [, dollars = "0", fraction, centsOnly] = match || [];
  const cents = Number(dollars.replace(/,/g, "") + (fraction ?? centsOnly ?? "").padEnd(2, "0"));
  if (!match || !Number.isSafeInteger(cents) || cents <= 0 || Math.round(cents / 100 * 100) !== cents) {
    throw new Error("Enter a positive USD price with up to two decimal places.");
  }
  const { revision, action } = input;
  if (!Number.isSafeInteger(revision) || revision < 0 || !["save", "send"].includes(action)) {
    throw new Error("Reopen the booking before saving this quote.");
  }
  return { scope, cents, action, revision };
}

function sheetText_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}
