# Swasthya Saathi: rules for any coding agent (copy kept in AGENTS.md)
Source of truth: docs/ALGORITHM.md and docs/FLOWCHARTS.md (add them from your Word files). Work in phases; test and summarise after each.

HARD RULES
1. Guidance, not diagnosis. Bilingual disclaimers. Red-flag rules are deterministic code, run before any AI, are bundled in the client, and override everything.
2. The LLM may only fix grammar, extract symptoms to a JSON schema, and reword template questions. Disease ranking comes from the scoring engine. Validate LLM output with zod.
3. Never invent medical facts, drug data, hospital data or phone numbers. Seed data is marked is_sample=1 and the SAMPLE banner shows while it is live.
4. Privacy: no accounts, no server-side chats/audio/photos, coordinates rounded to 2 dp, explicit consent, "Delete my data" button.
5. Never suggest any medicine or dose. Only safe first aid, rest, clean water sips, nets, hand-washing and where to seek care.
6. First load under 150 KB gzipped JS. Lazy-load map, OCR, voice.
7. All strings in src/i18n/*.json; keys must match (tested). 48 px touch targets, icon + text.
8. Secrets only via wrangler secrets / GitHub secrets. Never commit data/private.
9. Respect licences and robots.txt. Keep source_name, source_url, retrieved_on, reviewed_by on content.
