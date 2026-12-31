# Bol Saathi

A voice-first ride helper for older people in Delhi NCR. Speak a destination, confirm it, then open Uber with the trip filled in or send it to family. It never books a ride, and it is not affiliated with Uber.

**Status: phase 0.** The only page so far checks speech, location, Uber links and WhatsApp on a real phone. See [PLAN.md](PLAN.md).

| Command | Does |
|---|---|
| `npm ci` | Installs the tools (Node 24) |
| `npm run dev` | Runs the page locally |
| `npm run check` | Type check, lint, unit, browser and accessibility tests |
| `npx playwright install chromium` | Needed once before the browser tests |

`VITE_UBER_CLIENT_ID` sets the public Uber Client ID at build time. In CI it comes from the GitHub Actions variable `UBER_CLIENT_ID`.

Every push to `main` runs all checks and then deploys the preview. **Rollback:** in GitHub, open Actions, "Rollback preview", Run workflow.
