# Data sources and review status

| Source | Use | Licence / status |
| --- | --- | --- |
| Open-Meteo | Weather and air-quality inputs | Confirm current terms and commercial eligibility before use. |
| `data/helplines.json` | Tap-to-call directory | Supplied seed data; verification date is null. Recheck all numbers and scope before launch. |
| `migrations/0003_weather_rules.sql` | Health alert thresholds | Sample placeholders only; epidemiologist review required. |
| District geometry | Location lookup | Not supplied; coordinates and district mappings must come from a licensed authoritative source. |
| WHO, NCVCDC, NCDC, IDSP | Future reviewed public-health content | Not currently imported. Check source-specific reuse terms before collection or redistribution. |
| ABDM/NHFR, PM-JAY, PMBJP, OpenStreetMap | Future facility layers | Not currently imported. Confirm current dataset access, attribution, licence, and verification process. |

Every future content row should retain source name, source URL, retrieval date, reviewer, and review date. No source should become live guidance without human review.
