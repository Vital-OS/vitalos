# VitalOS · Smart Logging demo

This standalone browser demo shows how a free-text journal entry can be tagged and mapped into the VitalOS skill stack: Journal, Fitness, Nutrition, Relax, Habits and Planner.

## Run locally

Requires Node.js 20.9 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000.

## Demo boundaries

- This is a public demo, not the integrated VitalOS shell or a private journal.
- Entries are saved in this browser's local storage only. They are not synced to a VitalOS account or server.
- Do not enter sensitive health information.
- Skill suggestions use local keyword/tag rules. Gemini or Vertex AI analysis is not implemented here.
- The Observe free-tier limit is simulated in this browser and resets with the demo's local data; it is not an account entitlement.
