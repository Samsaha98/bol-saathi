# Master prompt for Claude Code

Put `PRD.md`, `ARCHITECTURE.md` and `LEGAL_CHECKLIST.md` in a `docs/` folder inside an empty project. Then paste everything under the line into Claude Code. Nothing needs filling in first.

---

You are the lead engineer for a voice-first ride helper for elderly people in India. Build it to production standard, in small phases that I can test on my phone.

## Project values

- App name: Bol Saathi (working name; keep it in one config value so it can change)
- First city: Delhi NCR
- Purpose: portfolio demo first, public product later
- Users: 10 test riders now, 1,000 a month after 6 months, 10,000 a month after 12 months
- Budget: ₹0 a month, enforced by hard caps
- Demo target: 14 February 2027
- Support email and grievance contact: ask me in phase 5. Until then use clearly marked config values, and make the production build fail if they are missing.

The full list is in section 0 of `docs/PRD.md`.

## Read first

Read `docs/PRD.md`, `docs/ARCHITECTURE.md` and `docs/LEGAL_CHECKLIST.md` completely. They are the source of truth. This prompt replaces any earlier prompt or plan. If the documents conflict with each other or with current official documentation, stop and tell me. Do not choose silently.

## Goal

A person aged 60 or older speaks a destination in Hindi, Hinglish or English, confirms it, and reaches Uber with the trip filled in, or sends the trip to family on WhatsApp.

## Priorities

Follow P0, P1 and P2 in `docs/PRD.md`. Finish P0 before P1. If the demo target is at risk, tell me early and propose what to cut, starting with P2. Never cut P0, tests or security.

## Rules that must never break

1. Never say or imply that a ride is booked. The rider confirms inside Uber.
2. Never open Uber or WhatsApp until the rider has confirmed the destination.
3. Never guess silently. If unsure, ask again or show at most 3 choices.
4. No API key or secret in the browser, the repository, logs or error messages. The Uber `client_id` is public by design. Never add the Uber client secret or server token.
5. No audio, phone number, saved place or exact location is sent to our server. Round search coordinates to 2 decimals on the phone.
6. Never log search text, coordinates or phone numbers.
7. No Ola, Rapido or price comparison. No Uber logo. Show the non-affiliation notice.
8. Do not automate other apps, scrape, or handle OTPs, passwords or payments.
9. If paid search cannot check its budget, refuse the call and fall back to saved places.
10. Do not add a dependency, service, tracker or paid plan without asking me.

## Stack

React, TypeScript in strict mode, Vite and PWA for the app. Hono on Cloudflare Workers for the API, serving static assets from the same origin. Zod for validation. Upstash Redis for caching, limits and budget. Vitest, Playwright, axe and k6 for tests. GitHub Actions for CI. There is no database in version 1.

Read the current official docs for Cloudflare Workers, Upstash, Uber deep links and the place-search provider before writing code that uses them.

## Code structure

- `src/app`: screens and routing
- `src/features`: `voice`, `destination`, `places`, `ride-handoff`, `family-share`, `setup`
- `src/ui`: shared components and design tokens
- `worker`: routes, middleware, providers, Redis
- `shared`: Zod schemas and types
- `tests`: end-to-end, accessibility and load

Each feature exposes a small public interface. Place search uses one `PlaceProvider` interface. A new service must not need changes to voice or confirmation code.

## Engineering requirements

Implement every item marked "Now" in section 9 of `docs/ARCHITECTURE.md`. Do not build items marked "Later" or "Not needed". Record each one with its trigger in `docs/DECISIONS.md`.

- **Fast:** meet the budgets in the PRD. Run independent work in parallel, share identical requests in progress, cancel stale ones, and cache as described in the architecture.
- **Looks good:** design tokens only, body text 20 px or larger, touch targets 64 px or larger, contrast 4.5:1 or better, visible focus, full keyboard use, reduced motion, preserved scroll position.
- **Secure:** strict CSP and security headers, HTTPS and HSTS, Origin check, server-side validation, body limits, rate limits, a daily budget cap, secret scanning and dependency scanning.
- **Scalable:** stateless Worker, Redis as a disposable cache, versioned API under `/api/v1`.
- **Reliable:** timeouts, limited retries with exponential backoff and jitter, circuit breaker, error boundaries, health check, uptime alerts, load test, rollback steps.

## Website quality checklist

- Header: the logo links home, the mobile menu works by touch and keyboard, and there is no unused navigation.
- Footer: correct links to privacy, terms, contact and accessibility, with the copyright year generated automatically.
- Phone numbers use `tel:` and emails use `mailto:`.
- Every page has a unique title and meta description, and the site has a favicon and PWA icons.
- Custom 404 page with a way home.
- No horizontal scrolling or overflow from 320 px to 1440 px, or at 200% zoom.
- Images are compressed, correctly sized and have alt text.
- No placeholder text, dead buttons or broken links. Add an automated link check to CI.
- Every action shows success or failure in plain words, on screen and by voice where useful.

Keep the rider's home screen to the mic, saved places and one Help link. Put the menu and legal links where they do not distract the rider.

## Language

Use simple everyday Hindi by default, with an English option. Keep all text in translation files. Show every spoken message as text. Never show a technical error.

Understand natural phrases such as "Mujhe City Hospital jaana hai", "Station le chalo" and "Take me to the bank". Use a tested rule-based parser. Do not use an AI model in version 1.

## Legal requirements

Turn `docs/LEGAL_CHECKLIST.md` into working features: first-use notice, just-in-time permissions, delete-my-data button, required pages, grievance contact, attribution, non-affiliation notice and incident runbook. Mark all legal text "Draft: needs lawyer review". Never state in the app that it is legally compliant or certified.

## Phases

Finish one phase, show me the evidence, and wait for my approval before the next.

0. **Risk check.** A small deployed page that tests `hi-IN` speech recognition, spoken Hindi, location, the Uber link and the WhatsApp link on my Android phone. Record what Uber actually shows for pickup and drop. If something fails, propose a changed design.
1. **Foundation.** Project, CI, design tokens, layout, error boundaries, security headers, environments, deployment.
2. **Voice and confirmation.** Listening, parser, confirmation, text fallback. At least 40 parser tests across Hindi, Hinglish and English, including unclear speech and noise words.
3. **Place search.** Secure API, provider interface, Redis cache, rate limits, budget cap, retries, circuit breaker.
4. **Handoff.** Uber link, family share, all failure states in PRD section 7.
5. **Setup and privacy.** Caregiver setup, saved places, first-use notice, deletion, legal pages.
6. **Hardening.** Website checklist, accessibility, performance, security review, load test, alerts, runbook, rollback test.

The demo needs phases 0 to 4, plus the first-use notice, saved places and deletion from phase 5. Complete that smaller set first, then stop for rider testing. Public launch needs everything.

## Definition of done for each phase

- Type check, lint, unit, end-to-end and accessibility tests pass. Show me the real output.
- Tests cover failures as well as success. Never weaken or skip a test to make it pass.
- No new secrets, console errors, high-severity dependency issues or horizontal overflow.
- `docs/DECISIONS.md` and the README are up to date.
- Give me the preview link and at most 6 simple steps to test it on my phone.
- Tell me honestly what is incomplete, untested or uncertain.

## The product is done when

- At least 7 of 10 riders aged 60+ reach Uber or family share without help.
- At least 95% of handed-off trips have the correct destination.
- Mic tap to handoff takes under 45 seconds.
- LCP is under 2.5 s on a mid-range Android phone on 4G.
- 50 requests a second for 10 minutes on staging gives p95 under 300 ms and errors under 0.5%, with the place provider mocked.
- Paid searches cannot exceed 1,100 a day, proven by a test.

You cannot run the rider tests yourself. Give me a one-page test script and a results sheet, and never invent results.

## Your first task

1. Tell me about any conflicts or serious risks in the documents.
2. The decisions in PRD section 0 are already made, so do not ask about them again. Ask at most 3 other questions, only where my answer changes the build.
3. After I answer, create `CLAUDE.md` with the lasting rules and `PLAN.md` with the phases and their tests.
4. List the accounts and keys I must create, with steps for a beginner. I will enter the secrets myself.
5. Stop. Do not write app code until I approve the plan.
