# Plan

**Status: approved 31 December 2026. Phase 0 page is built and deployed; phone results are pending.**

The CI, preview deploy and rollback pipelines were started in phase 0. Pull request previews, the production pipeline and the load test follow in their phases.

Each phase ends with real test output, a preview link, at most 6 phone test steps, and an honest list of gaps. The next phase starts only after approval.

## Order

Demo, target 14 February 2027: phases 0 to 4, then the demo part of phase 5, then rider testing. Public launch: the rest of phase 5, phase 6 and all release gates.

| Phase | Build | Proof |
|---|---|---|
| **0. Risk check** | One deployed page testing Hindi speech, spoken Hindi, location, WhatsApp and three Uber buttons (A, A2, B) | `docs/PHASE0_RESULTS.md` filled in from a real phone. `ARCHITECTURE.md` section 4 and `PRD.md` section 6 updated to match |
| **1. Foundation** | Project, full CI/CD, tokens, layout, error boundaries, security headers, environments | Pipeline green, header tests, no overflow from 320 to 1440 px, rollback tried once |
| **2. Voice and confirmation** | Listening, rule-based parser, confirmation, text fallback | At least 40 parser tests in Hindi, Hinglish and English. Test that nothing opens before confirmation |
| **3. Place search** | API, `PlaceProvider`, Redis cache, rate limits, budget cap, retries, circuit breaker | Tests for Redis down, provider down, 1 request a second across all users, and never more than 1,100 paid searches a day |
| **4. Handoff** | Uber link, family share, every failure in PRD section 7 | Link encoding tests, one end-to-end test per failure |
| **5a. Demo part** | First-use notice, saved places, one family contact, delete my data, draft terms, privacy and contact pages | Deletion test proves storage is empty. Riders are not invited before this passes |
| **Rider test** | One-page script and results sheet | 5 riders aged 60+, fixes, then 5 new riders. Run by the owner |
| **5b. Launch part** | Full caregiver setup, remaining legal pages | Setup takes under 3 minutes |
| **6. Hardening** | Website checklist, performance, security review, alerts, runbook | Load test: 50 requests a second for 10 minutes, p95 under 300 ms, errors under 0.5% |

## CI/CD

GitHub Actions, with actions pinned to a commit and read-only permissions by default.

| Pipeline | Runs on | Does |
|---|---|---|
| **CI** | Every pull request and push to `main` | Type check, lint, unit tests, build, 150 KB JavaScript limit, Playwright, axe, link check |
| **Security** | Same, plus weekly | Secret scan and dependency scan. High severity blocks the merge |
| **Preview** | Pull requests from this repository, after CI passes | Deploys a preview and posts its link. Forks get no secrets |
| **Production** | `main`, after CI passes and the owner approves | Deploys, checks `/api/v1/health`, and rolls back if it fails. Fails if the support or grievance contact is missing |
| **Rollback** | Started by hand | Returns to the previous version |
| **Load test** | Started by hand only | k6 against staging with a mocked place provider |

Dependabot opens weekly update pull requests. The load test is manual because one run is 30,000 requests. At up to 6 Redis commands each, that could use 180,000 of the 500,000 free monthly commands.

## Accounts the owner creates

Never paste a secret into chat.

| Account | Needed for | Steps |
|---|---|---|
| **GitHub** | Phase 0 | Already signed in on this Mac. Run `gh auth refresh -h github.com -s workflow` so pipeline files can be pushed |
| **Cloudflare** (free, no card) | Phase 0 | 1. Sign up at dash.cloudflare.com. 2. Open Workers and choose a `workers.dev` name. 3. In My Profile, API Tokens, create one from the "Edit Cloudflare Workers" template. 4. Save the token and account ID as GitHub Actions secrets named `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` |
| **Uber developer** | Phase 0 | 1. Sign in at developer.uber.com. 2. Create an app without "Uber" in its name. 3. Copy only the Client ID, which is public. Leave the client secret there |
| **Upstash** (free) | Phase 3 | 1. Sign up at upstash.com. 2. Create one Redis database, in Mumbai if offered. 3. Store its REST URL and token as Worker secrets when asked |
| **Google Cloud** (needs a card) | Public launch only | Not now. The prototype uses Nominatim |

## Open items

- Phase 1 must redirect HTTP to HTTPS. The phase 0 preview answers on both.
- To confirm before phase 3: whether Upstash offers Mumbai on the free plan, and how it counts commands inside a Lua script.
- The uptime alert service needs the owner's approval before phase 6.
- Uber's terms restrict using its name without written permission. A lawyer should review the "Uber kholo" button before launch.
- 10,000 users a month need about 48,000 searches, but the cap allows about 34,100. Raise the budget or accept refusals before then.
- Nominatim's policy sets strict limits: https://operations.osmfoundation.org/policies/nominatim/. Prototype only, with attribution, caching and an off switch.
