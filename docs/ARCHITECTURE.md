# System architecture

Version 1.1 | 31 December 2026 | Follows the decisions in `PRD.md` section 0

## 1. Overview

```mermaid
flowchart LR
  subgraph Phone
    UI[React PWA]
    SP[Browser speech]
    LS[(On-device storage)]
  end
  subgraph Cloudflare
    CDN[Static assets]
    API[Worker API]
  end
  R[(Redis)]
  P[Place search provider]
  U[Uber app]
  W[WhatsApp]
  UI --> SP
  UI --> LS
  UI --> CDN
  UI -->|HTTPS| API
  API --> R
  API --> P
  UI -->|deep link| U
  UI -->|wa.me link| W
```

One Cloudflare Worker serves both the static app and the API, so everything is on one origin. Uber and WhatsApp are opened by the phone itself. Trips and family contacts never pass through our server.

## 2. Technology

| Layer | Choice | Reason |
|---|---|---|
| App | React, TypeScript, Vite, PWA | Small, fast, installable without an app store |
| API | Cloudflare Workers with Hono | Keeps keys off the phone and scales without servers |
| Validation | Zod, schemas shared by app and API | One definition of valid input |
| Cache and limits | Redis on Upstash, Mumbai region if offered | Search cache, rate limits, daily budget |
| Place search | Provider interface: Nominatim for prototype, Google Places for launch | Can be swapped without touching the UI |
| Tests | Vitest, Playwright, axe, k6 | Unit, end-to-end, accessibility, load |

Free limits to remember: Workers allows 100,000 requests a day with 10 ms CPU each; static files are free and unlimited. Upstash allows 500,000 commands a month.

## 3. API

| Endpoint | Purpose | Input | Output |
|---|---|---|---|
| `POST /api/v1/places/search` | Find a destination | `query` (2 to 120 characters), `lang`, optional coarse `lat` and `lng` | Up to 3 places |
| `GET /api/v1/health` | Uptime check | none | Status only, no internals |

- Use POST for search so queries and locations stay out of URLs and logs.
- Round coordinates to 2 decimals (about 1 km) on the phone before sending. Search needs the area, not the doorstep.
- Errors use one shape: `{ "error": { "code", "message", "retryable", "requestId" } }`. Never return stack traces or provider messages.

## 4. Uber handoff

Checked against https://developer.uber.com/docs/deep-linking on 31 December 2026. **Phone results: not tested yet.** Update this section from `docs/PHASE0_RESULTS.md` after phase 0.

**Default: the universal link**, `https://m.uber.com/looking`

| Parameter | What we send |
|---|---|
| `client_id` | Our public client ID |
| `drop[0]` | URL-encoded JSON with `latitude`, `longitude`, `addressLine1` (place name) and `addressLine2` (address) |
| `pickup` | Rider's own phone: not sent. Family link: URL-encoded JSON with the same four keys |

- **Challenger:** `uber://?action=setPickup&pickup=my_location&dropoff[latitude]=...&dropoff[longitude]=...&dropoff[nickname]=...&dropoff[formatted_address]=...`. Keep it only if it is clearly better on the test phone. The `setPickup` action belongs to this link, not to the universal link.
- **Not stated by Uber, so phase 0 must show it:** what pickup is used when none is sent, whether `pickup=my_location` works on the universal link, and which fields are required.
- If the universal link does not use the current location when `pickup` is missing, test it with `pickup=my_location` before considering anything else. Do not send the exact pickup from the rider's own phone without a new decision.
- Uber says that on Android the destination does not appear until the user taps "Set Pickup Location". It does not say which link this applies to.
- If Uber is not installed, Uber says the universal link leads to the app store on Android and iOS. Some browsers show a page offering to open or download the app. Uber describes no such behaviour for a plain `uber://` link.
- When sending to family, always use the universal link. It must contain the rider's actual pickup, because the current location would mean the family member's location. Ask before including it.
- Build and encode every link in one tested module.
- `client_id` is visible in every deep link by design, so it is configuration, not a secret. The Uber client secret and server token are not used. Never add them to this project.
- Never store Uber data, automate Uber, or claim a ride is booked.

## 5. Caching

| What | Where | Rule |
|---|---|---|
| Hashed JS, CSS, fonts, images | Browser and CDN | One year, immutable |
| HTML | Browser | Revalidate every time |
| App shell | Service worker | Offline use, versioned, old caches removed |
| API responses | Browser | `no-store` |
| Nominatim results | Redis | 30 days, keyed by normalised query and coarse area |
| Google Places results | Redis | Place IDs per Google's documentation; latitude and longitude at most 30 days; do not store names or addresses unless the current terms allow it |

Redis keys use an HMAC of the query, not the raw text. No name, phone number or IP address is stored in readable form.

Saved places on the phone: prefer a location captured by GPS during setup with a label typed by the user. For places from Google, store the place ID and refresh coordinates that are older than 30 days.

## 6. Provider rules

**Nominatim is for the prototype only.** Its policy (https://operations.osmfoundation.org/policies/nominatim/) allows at most 1 request per second for the whole app, not per user. It also forbids autocomplete, asks for caching, attribution and an identifying User-Agent, forbids sending personal data, and gives no availability guarantee. Enforce the global limit in Redis and add a switch to turn it off without a new release.

**Before public launch, switch to Google Places** or another contracted provider. Show the required attribution, never use its data on a non-Google map, restrict the key to the Places API, keep it in Worker secrets, and set quota caps in the Google console.

## 7. Security

- Secrets live only in Worker secrets. A CI secret scan blocks commits containing keys. Nothing secret is prefixed `VITE_`.
- HTTPS everywhere, HSTS, and redirect HTTP.
- CSP: `default-src 'self'`, no inline scripts, no `eval`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`. Add other origins only with a written reason.
- `Permissions-Policy` allows only microphone and geolocation, for our own origin.
- `nosniff`, a strict `Referrer-Policy`, and no wildcard CORS.
- Reject API requests with a wrong `Origin` or a content type other than JSON. Limit bodies to 2 KB.
- Rate limits: 10 searches a minute and 100 a day per client, using a keyed hash of the IP that rotates daily.
- Daily cap of 1,100 paid searches (section 11). If Redis is unreachable, caching is skipped, but paid search is refused, so an outage cannot create a bill.
- Bot challenge only when traffic looks abusive, and only an accessible one.
- Dependency scanning and automatic update pull requests.

## 8. Reliability

- Outbound calls time out after 3 seconds and retry at most twice, with exponential backoff and jitter, only for network errors, 429 and 5xx responses.
- After repeated provider failures, a circuit breaker stops calls for 30 seconds and the app falls back to saved places.
- Identical searches in progress share one request. A new search cancels the old one.
- React error boundaries around the app and each main screen, with Retry and Home.
- Structured logs contain request ID, route, status, latency and error code. Never log queries, coordinates, phone numbers or full IP addresses, except in the restricted security log described in `LEGAL_CHECKLIST.md`.
- Alerts: uptime failure for 2 minutes, error rate above 2% for 5 minutes, and 50%, 80% and 100% of the daily search budget.
- Separate preview and production environments, one-command rollback.

## 9. Your engineering checklist, applied

"Now" is built in version 1. "Later" has a trigger. "Not needed" says why. Number 24 was missing from the original list.

| # | Item | Status | Decision or trigger |
|---|---|---|---|
| 1 | Browser caching | Now | Section 5 |
| 2 | Parallel API calls | Now | Independent startup work runs in parallel |
| 3 | Virtual scrolling | Not needed | No list exceeds 6 items. Add it for any list over 100 |
| 4 | Prevent duplicate requests | Now | Section 8 |
| 5 | Error states with retry | Now | Every failure in PRD section 7 |
| 6 | Button feedback | Now | Visual change within 100 ms, plus text or speech |
| 7 | Design tokens | Now | One token file; no hard-coded colours or spacing |
| 8 | Colour contrast | Now | At least 4.5:1, aim for 7:1 |
| 9 | Keyboard navigation | Now | Logical order and visible focus |
| 10 | Reduced motion | Now | Honour the system setting |
| 11 | Keep scroll position | Now | On back navigation |
| 12 | CSRF protection | Now, light | No login cookies exist, so an Origin check is enough. Add tokens with accounts |
| 13 | CSP headers | Now | Section 7 |
| 14 | Server validation | Now | Zod on every endpoint |
| 15 | Rotate refresh tokens | Later | When accounts are added |
| 16 | Upload type and size checks | Not needed | There are no uploads. Required if one is added |
| 17 | Single-use reset links | Later | When accounts are added. Prefer phone OTP or passkeys, without passwords |
| 18 | Force HTTPS | Now | Section 7 |
| 19 | Autoscaling | Now | Built into Workers |
| 20 | Read replicas | Later | Database CPU above 60% for a week, mostly from reads |
| 21 | Exponential backoff | Now | Section 8 |
| 22 | Object storage | Later | When users upload files, or for security-log archives |
| 23 | Partition large tables | Later | A table passes about 50 million rows or has time-based deletion |
| 25 | Graceful shutdown | Now, adapted | Workers have no long-running server. Finish work with `waitUntil` and use timeouts |
| 26 | Error boundaries | Now | Section 8 |
| 27 | Dead-letter queue | Later | When a background queue is added |
| 28 | Uptime alerts | Now | Section 8 |
| 29 | Versioned migrations | Later | From the first database table |
| 30 | Load test | Now | Section 12 |

## 10. Databases

Version 1 has **no database**, because it has no server-side user data. That is a feature: lower cost, less legal exposure, less to break.

When family accounts are added:

- Use managed Postgres in an Indian region as the only source of truth. Redis stays a disposable cache.
- One module owns each database, and other modules reach it only through that module's API. No shared tables and no cross-database joins.
- Add a second database only when one has a clearly different workload, security need or owning team.
- Use migrations, backups with a tested restore, encryption, least-privilege users and deletion jobs from the first day.

## 11. Capacity and cost

Assumptions: 8 trips per user per month, 1.5 searches per spoken trip, and 60% of trips started from saved places, which need no search. Replace these with real numbers after testing.

| Monthly users | Searches a month | Google Places Text Search Pro at India pricing | Workers and Redis |
|---|---|---|---|
| 10 testers | about 50 | Use Nominatim | Free |
| 1,000 | about 4,800 | Free (35,000 a month included) | Free |
| 7,000 | about 33,600 | Close to the free limit | Free |
| 10,000 | about 48,000 | About 13,000 paid searches, roughly $125 a month | Close to the free Redis limit |

If nobody used saved places, 10,000 users would need about 120,000 searches, roughly $816 a month. Saved places are therefore a cost control as well as an easier way to start a trip.

- **Daily paid-search cap: 1,100.** That is at most 34,100 in a 31-day month, below the free 35,000. Set the same cap in the Google console as a second lock.
- At the cap, the app says search is resting for today and offers saved places and family share.
- Keep Redis to 6 commands or fewer per search.
- India pricing depends on billing eligibility. Confirm it, and the current prices, before adding a card: https://developers.google.com/maps/billing-and-pricing/pricing-india

## 12. Growth path

| Stage | Trigger | Change |
|---|---|---|
| 1. Prototype | 10 riders and their caregivers | Free tiers and Nominatim |
| 2. Public launch | Legal gates closed | Contracted place search, paid log storage in India if required |
| 3. Growth | 70% of any free limit for 3 days | Paid Workers and Redis plans |
| 4. Family accounts | Users ask for remote approval | Postgres, login, queue with dead-letter queue |
| 5. Scale | Database trigger in section 9 | Read replicas, then partitioning |

**Load test:** 50 requests a second for 10 minutes against staging with a mocked place provider. Pass if p95 is under 300 ms and errors are under 0.5%. Never load test Uber, WhatsApp, Google or Nominatim.
