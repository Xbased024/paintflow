# PaintFlow

PaintFlow is a public test site for a painting and refinishing customer journey. The brand, project imagery, appointments, and quotes are illustrative. Use fictional details to test the site.

## What is included

- Six service pages and a three-scene interactive Paint Studio.
- Direct booking and Studio-to-estimate flows, including local photo previews and a sample Pacific-time visit.
- Owner-side demo operations with an estimate handoff and quote drafting, preview, and simulated send.
- A Google-authenticated owner dashboard for reviewing saved bookings and keeping quotes with their booking references.
- A private Google Sheets booking log for the hosted intake. The public endpoint only accepts new requests and returns an acknowledgment. Google Drive controls access to the log.

## Local development

Use Node.js 22.13 or later.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

The local site is at `http://localhost:3000`. A build without the hosted booking configuration uses the in-browser simulator. Use `npm run start` after a normal local build.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` publishes the static export on pushes to `main`. It builds with the `/paintflow` project prefix and uses repository variables for the public intake endpoint and the Google Sheets link:

| Repository variable | Value |
| --- | --- |
| `PAINTFLOW_BOOKINGS_ENDPOINT` | The Apps Script web app’s public `/exec` URL |
| `PAINTFLOW_BOOKINGS_SHEET` | The private Google Sheet’s browser URL, displayed as a link in Demo Operations |
| `PAINTFLOW_OWNER_DASHBOARD` | The separate, authenticated owner web app’s `/exec` URL |

For a local Pages-style export, set `NEXT_PUBLIC_PAINTFLOW_BASE_PATH=/paintflow` before `npm run build`. The generated site is in `out/`.

## Booking log

The Apps Script source is in `apps-script/Code.gs`. In a dedicated project, set the script property `BOOKING_SPREADSHEET_ID` to the private workbook ID. The `Bookings` tab uses row 5, columns B through S as its header. Deploy the script as a web app that executes as the owner and allows anonymous test submissions. The spreadsheet itself keeps its private sharing settings.

The hosted test saves booking details and a count of any previewed photos. Photo files stay in the browser. The current submission can be inspected in Demo Operations in the same tab, and the private booking log retains submitted rows across sessions. The sheet’s Status and Owner notes columns are for the operator. Quotes in Demo Operations stay in tab memory. A test submission does not confirm an actual visit or send a notification.

## Private owner dashboard

The public site links to `/owner/` for sign-in. The dashboard itself runs in a separate Google Apps Script project with the files in `owner-app/`. Deploy it as a web app that executes as the accessing user and requires a Google account. Configure `BOOKING_SPREADSHEET_ID` and a comma-separated `ALLOWED_OWNER_EMAILS` in its Script properties. These values belong in the Apps Script project. Configure the owner URL on GitHub after deploying.

Each read and write checks the signed-in email against the owner list. The Google Sheet stays private and each approved user also needs Google Sheets access. Users who create quotes need edit access to the Quotes tab. The private dashboard searches bookings by reference, customer name, or service. Saved quote drafts and simulated sent status are written to the Quotes tab by booking reference. Marking a quote as sent here does not deliver it.

## Assets

The locally served WebP images are generated project illustrations. The interactive scenes and logo are original SVG artwork. The local Manrope and Fraunces fonts are supplied by their Fontsource packages under the SIL Open Font License.
