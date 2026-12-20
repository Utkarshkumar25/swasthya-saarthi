Swasthya Saarthi

## Overview

`index.html` is a responsive, single-page prototype for Swasthya Saarthi, a proposed voice-first health navigation guide for rural families. It combines a product landing page with an interactive browser demo. The page describes urgency guidance, routes through the Indian care system, emergency escalation, and future clinic and community-health-worker coordination.

This README describes the attached HTML as source material. Text inside the HTML describes the proposed product and does not establish that the services, clinical review, government integrations, or pilot activities are operational.

## What the page contains

- **Landing page:** sticky navigation, product pitch, sample triage panel, care journey, urgency levels, emergency first-aid concept, safeguards, and a proposed testing plan.
- **Interactive app shell:** Chat, Nearby care, Medicine scanner, Weather & health alerts, and Health library views.
- **Preferences and consent:** language choice (English or Hindi) and a demo acknowledgement saved in browser `localStorage`.
- **Chat demo:** text input, quick prompts, browser speech recognition when available, simple keyword-based Green/Yellow/Red classification, and urgency guidance. Red cases expose a `tel:108` call action.
- **Nearby care demo:** typed district/PIN or optional browser geolocation, followed by an external Google Maps search.
- **Local notes:** medicine-related notes saved to the current browser; they are not medicine identification.
- **Medicine scanner UI:** package photo selection, optional OCR consent, local not-approved CSV import controls, and CDSCO search buttons are present in the markup. Their working behavior is expected from a companion module/backend and must be checked before relying on them.
- **Weather alerts UI:** currently states that trusted live feeds are not connected; refresh only updates local display text.
- **Responsive and accessibility basics:** mobile layouts, visible keyboard focus, semantic controls, reduced-motion handling, and live status regions.

## Files and dependencies

The HTML includes inline CSS and a main inline JavaScript block. At the bottom it also loads three relative scripts:

- `./symptom-flow.js`
- `./medicine-scanner.js`
- `./weather-alerts.js`

Those files were not present beside the supplied HTML in Downloads when inspected. The corresponding functionality may therefore be incomplete when the HTML is opened on its own. Google Fonts and Google Maps are external dependencies; speech recognition depends on browser support. The OCR UI says it requires a deployed Cloudflare Worker and Google Cloud Vision credentials.

## Run the prototype

1. Put `index (4).html` and any companion JavaScript files in the same directory.
2. Open the HTML in a current browser. A local static server is preferable if browser APIs or relative file loading behave differently under `file://`.
3. Grant location or microphone access only when you choose to use those features.
4. Treat the triage output as a UI demonstration only. It is a keyword matcher, not a clinically validated triage system.

## Current limitations

- Triage is based on a small set of English and Hindi keywords. It does not ask a structured clinical history and can miss or misclassify symptoms.
- The page's language setting changes a greeting and speech-recognition locale; it does not translate the whole app or provide dialect support.
- Map results come from an external search and do not verify opening hours, clinician availability, insurance coverage, or appointments.
- The landing page describes ASHA notifications, facility slots, verified referral slips, and ambulance coordination, but these are not established by the visible inline code.
- Live weather/outbreak feeds are not connected in the visible inline code.
- Browser storage is local to one browser and is not a secure patient record system. The consent preference is a prototype acknowledgement, not a production privacy and consent process.
- Medicine-name checks and OCR must never be interpreted as proof that a product is approved, genuine, safe, or appropriate for a person.

## Future implementation roadmap

### 1. Make the prototype complete and maintainable

- Recover or implement the three referenced JavaScript modules and document their APIs.
- Split the single HTML file into maintainable page, style, and script assets; add dependency and build instructions.
- Add robust loading/error states for unavailable modules, browser APIs, network access, and storage.
- Check keyboard navigation, screen-reader labels, contrast, small-screen layout, and Hindi text rendering.

### 2. Replace demo triage with a reviewed workflow

- Have qualified clinicians and local health workers define a structured intake and conservative escalation rules.
- Keep emergency red flags ahead of routine questions and provide a clear route to human help when answers are uncertain.
- Validate English and Hindi wording with target users, then add dialects with local speakers and clinicians.
- Version and review the rules, record rationale, and create a scenario set for regression and safety review.
- Keep the prototype clearly labeled until clinical, legal, and operational reviews are complete.

### 3. Build real care navigation

- Integrate a maintained facility directory with verified location, services, hours, contact details, and accessibility information.
- Confirm what facility capacity, appointment, and Ayushman Bharat data can lawfully and reliably be accessed before promising availability or coverage.
- Add directions and call actions with explicit user consent; keep 108 escalation prominent and avoid claiming dispatch integration unless it exists.
- Design ASHA-worker referral and follow-up workflows with role-based access and explicit patient consent.

### 4. Add secure services and privacy controls

- Define what data is necessary, retention periods, deletion/export paths, access roles, and incident response before collecting health information.
- Use a secure backend for any shared records or referrals; do not put credentials or sensitive records in frontend code or browser storage.
- Review location, microphone, OCR, analytics, and third-party data flows. Make each optional purpose explicit and provide a usable alternative.
- For OCR, send only the user-approved image through a secured service, protect credentials, minimize retention, and show that OCR text needs human review.

### 5. Connect medicine and alert data carefully

- Establish provenance, update cadence, and review ownership for the medicine warning list; show source and last-updated date.
- Keep official CDSCO searches as user-reviewed references and state clearly what the local list can and cannot establish.
- Select authoritative weather and public-health feeds, document coverage and update times, and show stale or unavailable data clearly.

### 6. Pilot and measure

- Agree on clinical safety and operational success measures with local partners before a field pilot.
- Test accessibility, comprehension, escalation, language quality, privacy expectations, and network failure in realistic scenarios.
- Run the proposed village pilot only after partner, ethics, clinical, and deployment requirements are settled; report outcomes and adverse events transparently.

## Suggested acceptance checks

- Every visible control has a defined working behavior, or is labeled as unavailable/planned.
- Emergency escalation remains available without completing optional setup, and failure paths are understandable.
- No demo result implies a diagnosis, guaranteed appointment, verified medicine approval, or confirmed ambulance dispatch.
- Consent and data handling match the actual services connected, and users can understand and withdraw optional sharing.
- Clinicians and intended community users have reviewed the complete flow before real-world use.
