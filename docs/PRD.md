# PRD: Voice ride helper for elderly people in India

Version 1.1 | 31 December 2026 | Working name: **Bol Saathi**

## 0. Project decisions

These are working assumptions chosen so the build can start. Change any of them here first; the other documents follow this table.

| Decision | Value | Why |
|---|---|---|
| Purpose | Portfolio project, built so it can become a public product | Keeps cost and legal exposure low until real people want it |
| Name | Bol Saathi | A quick web search found no identical app. The trade marks register is **not yet checked** |
| First city | Delhi NCR | Uber operates there and Hindi is widely spoken |
| Languages | Hindi first, English second | Matches the first city |
| Main device | Android phone with current Chrome | The most likely phone for this audience |
| Users: test stage | 10 riders aged 60+, plus their caregivers | Enough to find the main usability problems |
| Users: after 6 months | 1,000 a month | First public target |
| Users: after 12 months | 10,000 a month | Design target for load and cost |
| Running budget | ₹0 a month through launch | Free tiers, with hard caps so a bill cannot appear |
| Optional costs | A custom domain and a lawyer's review | Needed only for public launch |
| Demo target | 14 February 2027 | Target for a working portfolio demo. Move it if your weekly hours are limited |
| Public launch | No date; happens when every release gate is closed | Safety before a deadline |

## 1. Problem

Many older people in India can say where they want to go but get stuck in a ride app: small text, English labels, map pins, too many choices. They depend on a son or daughter to book, and that person needs the pickup, the destination and a phone call to sort it out.

## 2. Product in one line

Speak a destination in Hindi, Hinglish or English, confirm it, and reach Uber with the trip filled in, or send the trip to family in one tap.

## 3. First principles

Every feature must pass these five tests. If it fails one, it does not go in.

1. **The user's real goal is the ride, not our app.** Fewer steps beats more features.
2. **Speaking and confirming is easier than typing and searching.** Always repeat back what was understood.
3. **A wrong destination is worse than a slow one.** Never guess silently.
4. **Data we never collect cannot leak or be misused.** Keep it on the phone unless the task needs otherwise.
5. **Build for today's load, design for the next step.** Infrastructure is added when a measured trigger is reached.

## 4. Users

| User | Needs | Limits to design for |
|---|---|---|
| Elderly rider (primary) | Start a trip alone, or get help quickly | Weak eyesight or hearing, shaky taps, low app confidence, budget Android phone, patchy network |
| Family caregiver (secondary) | Set the app up once; complete a booking when asked | Short on time, may live in another city |

## 5. Scope

### Version 1

| ID | Feature | Acceptance criteria |
|---|---|---|
| F1 | Voice destination | Tap mic, speak, see and hear the understood place. Works for `hi-IN` and `en-IN`. |
| F2 | Text fallback | If voice is unsupported, denied or fails twice, a large text box and saved places appear. |
| F3 | Place search | At most 3 results, nearest and most relevant first, each with name and area. |
| F4 | Saved places | Up to 6 large buttons (Ghar, Hospital, Mandir and so on), stored on the phone. |
| F5 | Confirmation | "City Hospital, Sector 12. Sahi hai?" Haan or Nahi by voice or tap. Mandatory every time. |
| F6 | Open in Uber | Opens Uber with drop filled in and pickup set to the rider's location. |
| F7 | Send to family | Opens WhatsApp with a ready message to the saved contact. The rider presses Send. |
| F8 | Caregiver setup | Language, saved places, family contact, permission explanations, test run. Under 3 minutes. |
| F9 | Delete my data | One button clears everything stored on the phone. |

### Priorities

| Priority | Meaning | Items |
|---|---|---|
| **P0** | No demo without it | F1 to F7, F9, keys on the server, HTTPS, input validation, error states with retry, delete my data, first-use notice, large accessible design |
| **P1** | No public launch without it | F8, Redis cache, rate limits, budget cap, CSP, legal pages, alerts, load test, link check, 404 page, mobile menu, page titles and descriptions, compressed images |
| **P2** | Only if P0 and P1 are finished | Install prompt, extra saved-place icons, more Hindi phrase variants |

If time runs out, cut P2 first, then delay the public launch. Never cut P0.

### Not in version 1

Ola or Rapido, price comparison, Swiggy, accounts, payments, live ride tracking, automatic booking, file uploads, iOS App Store or Play Store builds.

**Why no Ola or Rapido beside Uber:** Uber's developer terms bar showing Uber in an aggregated view with competitors. Do not add them without Uber's written permission or legal advice.

## 6. Main journey

1. Home: one large mic button, saved places below.
2. Rider says "Mujhe City Hospital jaana hai".
3. App shows and says the match. If several match, it offers at most 3 choices.
4. Rider says or taps Haan.
5. Two buttons: **Uber kholo** and **Family ko bhejo**.
6. Before Uber opens, the app says: "Uber khul raha hai. Wahan pickup dekh kar Confirm dabaiye. Ride abhi book nahi hui hai."

**Notes on opening Uber** (Uber docs checked 31 December 2026; phone results not tested yet)

- The default is Uber's universal link, `https://m.uber.com/looking`. The `uber://` link replaces it only if it is clearly better on the test phone.
- We send the drop, with its name, and no pickup. Uber does not document which pickup it then uses, so phase 0 must confirm that it is the rider's current location.
- Uber says that on Android the destination does not appear until the user taps "Set Pickup Location". It does not say which link this applies to.
- If Uber is not installed, Uber says this link leads to the app store.
- Phase 0 records five things for each link in `docs/PHASE0_RESULTS.md`: app or website, correct named drop, pickup, taps to the Confirm screen, and what happens without Uber. Then update these notes and the spoken message in step 6 to match.

## 7. Failure behaviour

| Situation | What the rider sees |
|---|---|
| Mic denied or unsupported | Text box and saved places, plus how to allow the mic |
| Speech unclear | "Phir se boliye", then the text fallback after two failures |
| Location denied | Pickup is left to Uber; search asks for the city or area |
| No place found | Try again, choose a saved place, or send the request to family |
| No internet | Saved places stay visible, with a clear offline message and Retry |
| Search provider down | Saved places and family share keep working |
| Uber not installed | Say that Uber will open in the browser or app store, and offer family share |

## 8. Non-functional requirements

- **Speed:** LCP under 2.5 s and INP under 200 ms on a mid-range Android phone on 4G. Initial JavaScript under 150 KB gzipped.
- **Search:** p95 under 800 ms, excluding speech recognition.
- **Accessibility:** WCAG 2.1 AA and IS 17802. Body text 20 px or larger, touch targets 64 px or larger.
- **Reliability:** 99.5% monthly availability for the app shell. Saved places and family share work when search is down.
- **Privacy:** no accounts, no advertising, no third-party trackers, no audio reaching our servers.
- **Browsers:** current Chrome on Android is the primary target. Others must degrade to text input.

## 9. Success measures

Measure through supervised tests, not tracking.

| Measure | Target |
|---|---|
| Riders aged 60+ who reach Uber or family share without help | At least 7 of 10 |
| Correct destination | 80% on the first attempt; at least 95% of trips handed off after confirmation |
| Time from mic tap to handoff | Under 45 seconds |
| Riders who use it a second time within a week | At least 5 of 10 |

## 10. Release gates

1. Phase 0 checks pass on at least two real Android phones.
2. Supervised tests with people aged 60+: 5 after phase 4, then 5 new people after fixes. Together they make the group of 10 in section 9.
3. Every item marked "Before launch" in `LEGAL_CHECKLIST.md` is closed.
4. Load test, accessibility test and security checks pass.

**Demo is done when** gates 1 and 2 are met, all P0 items work on a real phone, and a preview link and a 60-second video exist.

**Public launch is done when** all four gates are met and the P1 items work.

## 11. Main risks

| Risk | Early test | If it fails |
|---|---|---|
| Hindi speech is misheard for older voices | Phase 0, then 5 riders reading 10 place names each | Lead with saved places; use voice as the second option |
| Uber link does not carry the destination clearly | Phase 0 on two phones | Lead with family share and explain the extra tap |
| Place search misses small local places | Test 30 real Delhi NCR places | Caregiver saves the place by standing there or searching once |
| Uber already offers a simpler or voice option | Compare with Uber Simple Mode during rider tests | Focus on the family handoff, which is the main difference |
| Search cost grows | Daily cap from the first day | Saved places keep working when the cap is reached |
