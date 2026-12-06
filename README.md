# BloodBridge — Blood Donor & Bank Connect Platform

Mobile-first, bilingual (English / Full RTL Urdu / Roman Urdu helper) web application connecting patient attendants with nearby eligible blood donors and live hospital blood bank stock in under 90 seconds.

**Course:** Applied Human-Computer Interaction (CS3014)   
**Institution:** FAST-NUCES, Chiniot-Faisalabad

---

## Live Demo & Repository
- **Live Deployed App (Vercel):** [https://bloodbridge-app-two.vercel.app]
- **GitHub Repository:** `https://github.com/zee-ship-it/bloodbridge-hci-app`

---

## Evaluator Walkthrough & Test Credentials

### Passwordless OTP Login (`S3`)
- **Mobile Number:** Enter any valid 11-digit Pakistani mobile number starting with `03` (e.g., `03001234567`).
- **Dynamic OTP Code:** Each `Send OTP` or `Resend` request generates a fresh random 6-digit code displayed in an in-app simulated incoming SMS notification at the top of the screen, complete with a **1-tap Auto-fill** button.
- **Error & Expiry Testing:** Enter any incorrect 6 digits to trigger the inline retry counter (`2 tries left`), or tap **Simulate expired code** to verify the expired state and resend flow.
- **Per-Phone Account Isolation:** Donor profiles are stored per mobile number in browser `localStorage` (`bb_accounts`). Logging out and signing in with a different number starts a clean account with a one-time welcome role prompt.

### Demo Controls Bar (Edge & System States)
A collapsible **Demo Controls** bar above the `390 × 844` phone frame allows instant testing of edge and system states:
- **Network & Loading:** `Offline`, `S4 Loading`, `S8 Empty`, `S8 Error`, `S10 Error`, `S16 Empty`, `S6 Empty History`.
- **Biological Safety Rule:** `90-Day Block` toggle to test cooldown enforcement on `S11` and `S6`.
- **5 App-Wide States:** `Onboarding`, `No Internet State`, `Server Error`, `Session Expired`, and `Permissions Off`.
- Click **Hide Bar (Clean Screenshot)** to view only the clean mobile frame.

---

## Implemented Scope (11 Core Screens + 5 App-Wide States)

- **Authentication & Bilingual Settings (`S3`, `S18`):** Passwordless mobile OTP login, session persistence on refresh, instant English / Full RTL Urdu (`dir="rtl"`, `Noto Nastaliq Urdu`) / Roman Urdu helper switching, SMS fallback toggle, and guarded logout confirmation.
- **T1 — Urgent Blood Request & Live Tracking (`S4 → S9 → S10`):**
  - 3-step tap-tile request wizard (blood group, 1–4 unit cap, hospital list or `Other / Add Current Location` powered by live browser GPS `navigator.geolocation` + OpenStreetMap reverse geocoding).
  - Automatic `localStorage` draft saving, Discard confirmation dialog, and offline SMS fallback.
  - Live `S9 → S16 → S10` sync: submitting a request broadcasts a new `CRITICAL` alert to `S16` and opens `S10` (`Sent → Pending → Accepted`) with masked contact details until acceptance, then unlocks `Call Donor` (`tel:`) and guarded `Cancel Request`.
- **T2 — Blood Bank Stock & Masked Donor Search (`S4 → S7 → S8`):**
  - Segmented toggle (`Blood Bank Stock` / `Eligible Donors`) preserving the selected blood group with dynamic CTA labels.
  - Stock cards with unit counts, update timestamps, amber stale-stock warnings (`>6 hours old`), and expandable `View Details` / `Call Bank` (`tel:`).
  - Privacy-first masked donor listings plus Loading skeleton, Empty (`Nothing found`), and Error (`Network timed out`) states.
- **T3 — Privacy-First Donor Alerts & 90-Day Eligibility (`S5`, `S6`, `S16`, `S11`):**
  - Donor registration (`S5`) with optional name, blood group, city zone, and last donation date (or `I have never donated`), dynamically computing the 90-day resting period on `S6`.
  - Alerts inbox (`S16`) and map-first donor alert screen (`S11`). Tapping `I Can Help` enforces three sequential gates: authentication check, donor profile registration check, and 90-day cooldown verification.
  - Eligible acceptance reveals `Call Requester` (`tel:`) and updates `S10`; `Dismiss` provides a 5-second `Undo` snackbar, and `I Cannot Come After All` reopens the request.

### Intentional Phase 4 Scope Boundaries
Per Section 4 and Table 40 of the Phase 4 report, secondary screens outside the three core tasks—blood bank staff verification (`S13`), Upcoming Donation Drives (`S14`), Donation History (`S15`), and Help/FAQ (`S19`)—are intentionally excluded from this build. Their menu rows on `S6` display `"This feature is coming soon."` feedback. Because this deliverable is frontend-only, persistence uses browser `localStorage` and mock datasets (`src/data/mockData.js`) without a live cloud database or paid cellular SMS gateway.

---

## Tech Stack
- **Frontend:** React 18, Vite 5
- **Styling:** Custom CSS Design Tokens (`src/index.css`) with WCAG 2.2 AA contrast, 48px+ touch targets, and CSS logical properties for RTL support
- **Typography:** Google Fonts (`Inter` and `Noto Nastaliq Urdu`)
- **APIs & Storage:** Browser Geolocation API, OpenStreetMap Nominatim, `tel:` URI links, Browser `localStorage`
- **Deployment:** GitHub + Vercel

---

## How to Install & Run Locally

```bash
git clone [https://github.com/zee-ship-it/bloodbridge-hci-app.git](https://github.com/zee-ship-it/bloodbridge-hci-app.git)
cd bloodbridge-hci-app
npm install
npm run dev
Open http://localhost:5173 in your browser.

To create a production build:

bash
npm run build