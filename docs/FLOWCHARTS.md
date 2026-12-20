# Flowcharts

The following diagrams restate the supplied flowchart document at a high level.

## User journey
```mermaid
flowchart TD
 A[Open app] --> B{Language saved?}
 B -->|No| C[Choose Hindi or English]
 B -->|Yes| D[Consent and informational notice]
 C --> D --> E{Location consent?}
 E -->|Yes| F[Local location lookup]
 E -->|No| G[Choose state/district]
 F --> H[Alerts and home]
 G --> H
 H --> I{Need}
 I --> J[Health alerts]
 I --> K[Symptom chat]
 I --> L[Medicine scanner]
 I --> M[Find care]
 I --> N[Learn]
```

## Symptom safety pipeline
```mermaid
flowchart TD
 A[Typed, voice, or guided symptoms] --> B[Normalise and confirm text]
 B --> C[Map known symptom IDs]
 C --> D{Red flag?}
 D -->|Yes| E[Emergency guidance and call]
 D -->|No| F[Collect profile and exposure]
 F --> G[Deterministic scoring]
 G --> H{Stop rule?}
 H -->|No| I[Ask highest information-gain question]
 I --> F
 H -->|Yes| J[Possible conditions, confidence band, triage]
```

## Deployment
```mermaid
flowchart LR
 A[Push to GitHub main] --> B[CI install, typecheck, tests]
 B --> C{Pass?}
 C -->|No| D[Stop deployment]
 C -->|Yes| E[Build assets]
 E --> F[Apply D1 migrations]
 F --> G[Deploy Worker and assets]
```
