# Swasthya Saarthi

## Open the website

The root `index.html` is the immediately viewable one-page website. GitHub Pages can serve it from the repository root. The fuller Preact app source is under `apps/web` and can be built with `npm ci` then `npm run build`.

## Cloudflare

The Cloudflare Worker and deployment instructions are in this project. API keys are not included; keep secrets in Cloudflare Worker secrets. See the existing README and `wrangler.jsonc` for the app/API setup.

The root HTML is a standalone demo. It does not connect to the Worker APIs by itself. Use the full app source/build for its API-backed flows.
