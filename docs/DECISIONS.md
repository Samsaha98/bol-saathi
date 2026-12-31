# Decisions

| Date | Decision | Status |
|---|---|---|
| 31 Dec 2026 | `https://m.uber.com/looking` is the default Uber link. `uber://` is kept only if clearly better on the owner's phone | Decided by owner |
| 31 Dec 2026 | Save one family contact in the demo, on the phone only | Approved with the plan |
| 31 Dec 2026 | Public GitHub repository | Approved with the plan |
| 31 Dec 2026 | Draft terms, privacy policy and grievance email move ahead of rider testing (`LEGAL_CHECKLIST.md` section 2) | Approved with the plan |
| 31 Dec 2026 | Redis cache, rate limits and budget cap are treated as P0, because Nominatim's 1 request a second is a limit for the whole app | Approved with the plan |
| 31 Dec 2026 | One free Upstash database, with a key prefix per environment. CI uses a mock | Approved with the plan |
| 31 Dec 2026 | TypeScript 6, because `typescript-eslint` does not support 7 yet | Engineering choice |
| 31 Dec 2026 | `ws` pinned to 8.23.4 or later to fix high-severity advisories in Wrangler's dependency | Remove when Wrangler updates |

## Not built in version 1

From `ARCHITECTURE.md` section 9.

| Item | Trigger |
|---|---|
| Virtual scrolling | A list over 100 items |
| Refresh token rotation, single-use reset links | Accounts are added |
| Upload checks | Uploads are added |
| Read replicas | Database CPU above 60% for a week, mostly from reads |
| Object storage | User uploads, or security-log archives |
| Table partitioning | A table passes about 50 million rows or has time-based deletion |
| Dead-letter queue | A background queue is added |
| Versioned migrations | The first database table |
