# Bol Saathi: lasting rules

Voice-first ride helper for people aged 60+ in Delhi NCR. The working name lives in one config value.

Sources of truth: `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/LEGAL_CHECKLIST.md`. Phases: `PLAN.md`. Decisions: `docs/DECISIONS.md`. If these conflict with each other or with current official docs, stop and tell the owner. Do not choose silently.

## Never break

1. Never say or imply that a ride is booked. The rider confirms inside Uber.
2. Never open Uber or WhatsApp until the rider has confirmed the destination.
3. Never guess silently. Ask again, or show at most 3 choices.
4. No key or secret in the browser, repository, logs or errors. Nothing secret is prefixed `VITE_`. The Uber `client_id` is public. Never add the Uber client secret or server token.
5. No audio, phone number, saved place or exact location goes to our server. Round search coordinates to 2 decimals on the phone.
6. Never log search text, coordinates or phone numbers.
7. No Ola, Rapido or price comparison. No Uber logo. Show the non-affiliation notice.
8. Do not automate other apps, scrape, or handle OTPs, passwords or payments.
9. If paid search cannot check its budget, refuse the call and fall back to saved places.
10. Do not add a dependency, service, tracker or paid plan without asking the owner.

## Working rules

- Finish one phase, show real test output, and wait for approval before the next.
- Never weaken or skip a test. Never invent test or rider results.
- Read the current official docs before writing code for Cloudflare, Upstash, Uber or place search.
- Never load test Uber, WhatsApp, Google or Nominatim.
- No AI model in version 1. The parser is rule-based.
- All text lives in translation files, simple Hindi first, then English. Never show a technical error.
- Design tokens only. Body text 20 px or larger, touch targets 64 px or larger, contrast 4.5:1 or better.
- Mark legal text "Draft: needs lawyer review". Never claim the app is compliant or certified.
- Secrets are entered by the owner, never pasted into chat.

## Code structure

- `src/app` screens and routing, `src/features` (`voice`, `destination`, `places`, `ride-handoff`, `family-share`, `setup`), `src/ui` components and tokens
- `worker` API, `shared` Zod schemas, `tests` end-to-end, accessibility and load
- Each feature has a small public interface. Place search goes through `PlaceProvider`. Uber links are built only in `ride-handoff`.

Stack: React, strict TypeScript, Vite PWA, Hono on Cloudflare Workers, Zod, Upstash Redis, Vitest, Playwright, axe, k6, GitHub Actions. No database.
