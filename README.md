# Swasthya Saarthi

## Open the website

The root `index.html` is the immediately viewable one-page website. GitHub Pages can serve it from the repository root. The fuller Preact app source is under `apps/web` and can be built with `npm ci` then `npm run build`.

## Cloudflare

The symptom chat calls `POST /api/chat` on the same Cloudflare Worker that serves the app. The Worker invokes Cloudflare Workers AI using the `AI` binding and the multilingual `@cf/zai-org/glm-4.7-flash` model. There is no API key in the browser or source code; the binding is configured in `wrangler.jsonc`.

Before deploying, sign in to Cloudflare with Wrangler (`npx wrangler login`) and replace the `<PASTE_...>` resource IDs in `wrangler.jsonc` with IDs from your account. Workers AI inference runs on Cloudflare even during local development and may incur usage charges. The chat sends symptom text and the recent conversation turns to Cloudflare Workers AI only after the user checks the consent box. The Worker does not save chat messages. The assistant is constrained to general symptom information, follow-up questions, and care-seeking guidance; it must not diagnose or recommend medicines. Code-based emergency phrase checks return emergency instructions without calling the model.

To deploy after configuring the resource IDs: `npm ci`, `npm run typecheck`, `npm run build`, then `npx wrangler deploy`. The GitHub Actions deployment also needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets. Never commit either credential.

The root HTML is a standalone demo. It does not connect to the Worker APIs by itself. Use the full app source/build for its API-backed flows.

## Medicine name reference

The app's medicine name search reads the user-provided `data/Worldwide_Medicines_500plus.csv` catalogue, bundled as `data/medicines.json`, and matches generic names, listed brands, drug classes, and listed uses. The CSV says status varies by country; its Rx/OTC labels are not proof that a medicine is approved in India or suitable for an individual. The screen is a reference only and must not be used to choose or take medicine. No barcode lookup or photo recognition is performed.

