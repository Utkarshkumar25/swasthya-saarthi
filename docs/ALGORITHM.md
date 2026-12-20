# Algorithm Blueprint

This document captures the supplied Swasthya Saathi algorithm requirements. It is a product specification, not clinical guidance. All medical rules and sample thresholds require qualified review before public use.

## Safety and product principles

- Guidance only, never a diagnosis. Deterministic red flags run before any model and are available offline.
- Any AI may only normalise language, extract structured symptoms, or reword a fixed question. It must not rank diseases or invent advice.
- Never suggest starting, stopping, or changing a medicine or dose. Never invent clinical, facility, or helpline data.
- Keep chat and precise location on device; round saved coordinates to two decimals; explicit consent; provide data deletion.
- First aid is limited to safe actions, rest, shade/warmth, and clean water sips when appropriate. Escalate emergencies.
- Every medical record carries its source, URL, retrieval date, and reviewer. Sample data remains visibly marked.

## Location and alerts

Use browser geolocation only with consent. If denied, let users choose state, district, or PIN. Resolve coordinates using local district geometry, falling back to a visibly approximate state centre. Store coordinates rounded to 0.01 degrees. Weather is fetched from Open-Meteo and cached by 0.1-degree cell for 60 minutes. If the service fails, show cached data with its age; do not imply a fresh forecast.

Calculate three-day max/min temperature, humidity, heat index, previous 14-day and next 7-day rain, AQI, UV, and flood flag. Match editable D1 weather rules. An outbreak in the selected district during the previous 28 days raises the alert one level; data older than 30 days is ignored with a notice. Sort by severity and show at most five. Rules and thresholds in this project are sample placeholders pending epidemiologist review.

## Symptom intake and scoring specification

State is client-held and stateless at the API: language, district, month, profile (age, sex, pregnancy, conditions, medicines, allergies, exposures), present/absent/unknown symptoms, asked questions, and turn count. Normalisation output must be schema validated and confirmed by the user. Match dialect terms and synonyms first; optional embedding matches require cosine similarity at least 0.72. Unmapped phrases prompt a guided picker; never guess.

Run deterministic red flags before scoring. If clear, return emergency guidance and 112/108 call actions. Otherwise collect age, sex, pregnancy, long-term conditions, allergies, exposures, and illness duration. For each condition, score `ln(prior) + sum(ln(LR+)) + sum(ln(LR-))`; `LR+ = 1 + 9w`, and core symptoms use `LR- = 1 - 0.6w`. Include a non-specific/low-concern bucket. Priors may reflect curated prevalence, season, outbreak, exposure, demographics, and comorbidities. Select the next symptom by expected information gain over the leading candidates.

Stop at high confidence, eight questions, negligible information gain, or three unknown answers. High confidence requires top probability >= 0.55, lead >= 0.20, and at least three matching symptoms; medium >= 0.30; otherwise low concern. Never show raw percentages. Triage escalates for red flags, severity, fever over three days, infant fever, pregnancy, older age, and comorbidities. Medical calibration and all thresholds require clinician approval; until implemented, the app must not imply this engine is active.

## Remaining feature specifications

- Chat: typed/voice/guided input, user confirmation, pure deterministic scoring, result with three possible conditions, triage, why, safe actions, return signs, facility link, and shareable summary. Voice is optional and must fall back to typing.
- Medicine scanner: on-device barcode/OCR; hidden CSV only in private R2; fuzzy score 0.60 brand + 0.25 generic + 0.15 strength. >=0.85 match; 0.60–0.85 ask user to confirm top three; below 0.60 not found. Display source-backed facts only; never advise use.
- Map: India-only PMTiles, range support, layers and sourced facility records; no invented facility coordinates. Follow Survey of India boundary requirements.
- Library: searchable, reviewed source-backed disease content. Helplines show verification date and require rechecking before launch.
- Admin/updater: scheduled fetches must respect licences/robots, store raw inputs privately, stage and validate changes, and require human approval before they become live.
- Extras: first-aid cards, schemes, ASHA mode, referral/booking only after real facility partnerships and consented operational data exist.

## Worked example from supplied blueprint

Roman-Hindi “4 din se bukhar hai, sar mein bahut dard aur jodon mein dard” is normalised and shown for confirmation. Fever, severe headache, and joint pain are mapped; red flags run first. Profile, season, district outbreak, and exposure influence priors. The engine chooses a separating question by information gain. The illustrative blueprint suggests a PHC assessment within 24 hours for fever over three days in an outbreak area, and emergency escalation for bleeding, severe abdominal pain, repeated vomiting, or drowsiness. This example is not validated clinical content and must not be enabled as advice until reviewed.

## Required human review before launch

Clinician review of every symptom, red flag, weight, triage rule, alert precaution, and first-aid instruction; verified helplines and facilities; source licences and commercial terms; privacy/legal review; district-specific testing with ASHA workers; and map boundary review.
