# Safety

Swasthya Saathi is an unfinished informational app. The current release is not a symptom checker and must not be used to diagnose, treat, or rule out illness. Seek qualified care when concerned; emergencies require local emergency services.

- Never start, stop, or change medicines based on this app. No medicine doses are provided.
- Weather alert thresholds and any sample health data are unvalidated placeholders.
- Red-flag checking, clinically reviewed scoring, and validated first-aid flows are not yet implemented.
- Sample content must remain visibly labelled. Never invent a facility, phone number, medical fact, or source.
- Keep health chats and photos out of server storage. Get explicit consent for location, microphone, and camera.
- The AI symptom chat sends the user's messages and up to the recent conversation turns to Cloudflare Workers AI only after explicit in-app consent. The Worker does not store chat messages. Model output can still be wrong; it is limited to general symptom information and care-seeking guidance and must not diagnose or recommend medicines.
- The international medicine CSV is searchable as a name reference only. Its country-dependent Rx/OTC status is not local regulatory approval and must never be used to recommend a medicine or decide whether a person should take it.
- Before public launch: clinician review of every medical rule and translation; verify helplines and facilities; review data licences, privacy, and applicable law; test with rural users and ASHA workers.

