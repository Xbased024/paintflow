const SHEET_NAME = "Bookings";
const HEADER_ROW = 5;
const FIRST_COLUMN = 2;
const SERVICES = Object.freeze({
  "residential-painting": "Interior and Exterior Residential Painting",
  "hoa-painting": "HOA Painting",
  "commercial-painting": "Interior and Exterior Commercial Painting",
  "new-construction-painting": "New Construction Painting",
  "cabinet-refinishing": "Cabinet Refinishing",
  "floor-coating": "Floor Coating",
});

function doGet() {
  return reply_({ ok: true, mode: "paintflow-test" });
}

function doPost(event) {
  const contents = event && event.postData && event.postData.contents;
  if (typeof contents !== "string" || contents.length > 12000) return reply_({ ok: false, code: "invalid" });

  let reference;
  let values;
  try {
    const input = JSON.parse(contents);
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("payload");
    reference = required_(input.reference, 11, /^PF-[A-F0-9]{8}$/);
    values = bookingRow_(input, reference);
  } catch (_) {
    return reply_({ ok: false, code: "invalid" });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return reply_({ ok: false, code: "busy" });
  try {
    const id = PropertiesService.getScriptProperties().getProperty("BOOKING_SPREADSHEET_ID");
    if (!id) return reply_({ ok: false, code: "configuration" });
    const sheet = SpreadsheetApp.openById(id).getSheetByName(SHEET_NAME);
    if (!sheet || sheet.getRange(HEADER_ROW, FIRST_COLUMN).getValue() !== "Reference") {
      return reply_({ ok: false, code: "configuration" });
    }
    const records = sheet.getLastRow() - HEADER_ROW;
    if (records > 0 && sheet.getRange(HEADER_ROW + 1, FIRST_COLUMN, records, 1)
      .createTextFinder(reference).matchEntireCell(true).findNext()) {
      return reply_({ ok: true, reference });
    }
    const row = HEADER_ROW + records + 1;
    sheet.getRange(row, FIRST_COLUMN, 1, values.length).setValues([values]);
    SpreadsheetApp.flush();
    return reply_({ ok: true, reference });
  } catch (_) {
    return reply_({ ok: false, code: "server" });
  } finally {
    lock.releaseLock();
  }
}

function bookingRow_(input, reference) {
  if (!Array.isArray(input.services) || input.services.length < 1 || input.services.length > 6) throw new Error("services");
  const serviceLabels = input.services.map((service) => {
    if (!service || !Object.prototype.hasOwnProperty.call(SERVICES, service.id)) throw new Error("service");
    const detail = optional_(service.detail, 120);
    return detail ? SERVICES[service.id] + " (" + detail + ")" : SERVICES[service.id];
  });
  if (!input.appointment || input.appointment.timeZone !== "America/Los_Angeles") throw new Error("appointment");
  const date = required_(input.appointment.date, 10, /^\d{4}-\d{2}-\d{2}$/);
  const time = required_(input.appointment.time, 5, /^(09:00|10:00|11:00|13:00|14:30|15:30)$/);
  const today = Utilities.formatDate(new Date(), "America/Los_Angeles", "yyyy-MM-dd");
  const anchor = new Date(today + "T00:00:00Z");
  const visit = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(visit.getTime()) || visit.toISOString().slice(0, 10) !== date) throw new Error("date");
  const distance = (visit.getTime() - anchor.getTime()) / 86400000;
  if (distance < 1 || distance > 21 || visit.getUTCDay() === 0 || visit.getUTCDay() === 6) throw new Error("date");

  const firstName = required_(input.firstName, 80);
  const lastName = required_(input.lastName, 80);
  const phone = required_(input.phone, 35, /^\+?[\d().\s-]+$/);
  if (!/^\d{10,15}$/.test(phone.replace(/\D/g, ""))) throw new Error("phone");
  const email = required_(input.email, 160, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  const address = required_(input.projectLocation, 240);
  const notes = required_(input.description, 2000);
  if (!Number.isInteger(input.photoCount) || input.photoCount < 0 || input.photoCount > 6) throw new Error("photos");

  return [
    reference, "New test request", Utilities.formatDate(new Date(), "America/Los_Angeles", "yyyy-MM-dd HH:mm:ss"),
    date, time, firstName + " " + lastName, serviceLabels.join("; "), phone, email, address, notes,
    optional_(input.propertyType, 60), optional_(input.size, 100), optional_(input.timeline, 60),
    optional_(input.budgetTier, 20), studioText_(input.studioSelection), input.photoCount, "",
  ].map(sheetValue_);
}

function studioText_(selection) {
  if (!selection) return "";
  const scene = required_(selection.scene, 20, /^(living-room|kitchen|garage)$/);
  const finish = required_(selection.finish, 40);
  if (!selection.surfaces || typeof selection.surfaces !== "object") throw new Error("surfaces");
  const surfaces = Object.entries(selection.surfaces);
  if (surfaces.length > 3) throw new Error("surfaces");
  const choices = surfaces.map(([surface, color]) => required_(surface, 30) + ": " + required_(color, 40));
  return [scene, finish, ...choices].join(" / ");
}

function required_(value, limit, pattern) {
  const clean = optional_(value, limit);
  if (!clean || (pattern && !pattern.test(clean))) throw new Error("field");
  return clean;
}

function optional_(value, limit) {
  if (value === undefined) return "";
  if (typeof value !== "string" || value.length > limit) throw new Error("field");
  return value.trim();
}

function sheetValue_(value) {
  return typeof value === "string" && /^[=+\-@]/.test(value) ? "'" + value : value;
}

function reply_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
