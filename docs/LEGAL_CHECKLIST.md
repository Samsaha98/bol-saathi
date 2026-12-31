# Legal and compliance checklist (India)

Checked 31 December 2026. This is engineering guidance, not legal advice. The project starts as a portfolio demo with known, invited testers; the "Before launch" section applies before it is opened to the public. Privacy notice, consent and deletion apply from the first tester. No checklist can guarantee that nobody will sue. Have an Indian technology lawyer review it before public launch, especially the items marked **Lawyer**.

## 1. What applies

| Area | Position today | What we do |
|---|---|---|
| **DPDP Act 2023 and Rules 2025** | Main duties start 13 May 2027: notice, consent, security, breach reporting, erasure, user rights | Build to this standard from the first day |
| **IT Act section 43A and SPDI Rules 2011** | Continue until 13 May 2027 | Publish a privacy policy, use reasonable security, name a grievance contact |
| **CERT-In Directions 2022** | Specified cyber incidents reported within 6 hours; system logs kept 180 days in India | Incident runbook and security log plan. **Lawyer:** confirm whether this applies to you as an individual or only once you run it as an organisation |
| **Motor Vehicles Act and Aggregator Guidelines 2025** | An aggregator is a digital intermediary that connects passengers with drivers and needs a state licence | We only open Uber. We never match drivers, set fares, take payment or dispatch rides. **Lawyer:** confirm for your state |
| **Consumer Protection Act and Dark Patterns Guidelines 2023** | Deceptive design is an unfair trade practice; 13 patterns are listed | No fake urgency, hidden cost, forced action, confusing choices or disguised advertising |
| **RPwD Act 2016 and IS 17802** | Accessibility duties reach private establishments. 2026 amendment rules were still a draft when checked | Meet WCAG 2.1 AA and IS 17802, and publish an accessibility statement |
| **Constitution, Article 21** | The Supreme Court has recognised privacy and digital access as part of this right | Privacy and accessibility are release requirements, not extras |

## 2. Uber terms

From the developer terms, last updated March 2026. The terms focus on Uber's API services and do not clearly address consumer deep links, so follow the stricter reading.

- [ ] No "Uber" in the app name, domain, logo, social handle or advertising keywords. Use the name only to say which app opens.
- [ ] Do not use the Uber logo without written permission.
- [ ] Show this near the Uber button and in the terms: "This app is independent and is not affiliated with, sponsored by or endorsed by Uber."
- [ ] Do not show Ola, Rapido or other ride services beside Uber, and do not compare prices.
- [ ] Do not scrape, automate or store Uber data, or use it to train AI.
- [ ] Publish a user agreement and a privacy policy before anyone outside the team uses the app.
- [ ] Read the indemnity clause. It can make you responsible for Uber's legal costs arising from your use. The terms use Delaware law and New York courts. **Lawyer**

## 3. Personal data map

| Data | Why | Where it goes | Kept |
|---|---|---|---|
| Voice | Turn speech into text | The phone's browser, which may use its vendor's servers. Never ours | Not stored by us |
| Destination words | Find the place | Our API, then the search provider | Not logged; cached without identity |
| Approximate location (about 1 km) | Find nearby places | Our API, then the search provider | Not logged |
| Exact pickup | Only for a trip sent to family | Phone to WhatsApp, after the rider agrees | Not stored by us |
| Saved places | Faster use | The phone only | Until deleted |
| Family name and number | Open the right WhatsApp chat | The phone only | Until deleted |
| IP address | Security and rate limits | Our API; Redis holds only a keyed, daily-rotating hash | See section 5 |

## 4. Consent and user rights

- [ ] A short notice in simple Hindi and English before first use: what is used, why, who receives it, how to withdraw, how to complain. Keep it separate from the terms.
- [ ] Ask for the mic only when the mic is tapped, and for location only when it is needed. The app must work in a reduced way if either is refused.
- [ ] State clearly that browser speech recognition may process audio on the browser vendor's servers.
- [ ] No pre-ticked boxes. Withdrawing consent is as easy as giving it.
- [ ] The rider agrees for themselves. A caregiver helping with setup does not replace the rider's consent. If a rider has a legally appointed guardian, DPDP has special consent rules. **Lawyer**
- [ ] Ask the caregiver to confirm that the family contact is happy to receive messages.
- [ ] "Delete my data" clears all on-device data.
- [ ] Name a grievance contact with an email address. Answer within 30 days.
- [ ] The app is for adults. Do not market it to children.

## 5. Security incidents and logs

- [ ] A one-page runbook: who decides, how to contain, how to rotate keys, whom to notify.
- [ ] CERT-In within 6 hours for incidents covered by the Directions.
- [ ] From 13 May 2027: tell affected people and the Data Protection Board without delay, and give the Board details within 72 hours.
- [ ] Notify Uber promptly if a breach affects Uber users.
- [ ] **Lawyer:** agree what the 180-day security log must contain. Keep it minimal, encrypted, access-controlled, in an Indian region, and separate from normal application logs. Free hosting plans may not store logs that long.

## 6. Required pages

- [ ] Privacy policy in Hindi and English
- [ ] Terms of use, including: the app does not provide transport, does not book or guarantee rides, and Uber's own terms apply to the ride
- [ ] Contact and grievance page
- [ ] Accessibility statement
- [ ] Data attribution for OpenStreetMap or Google
- [ ] Emergency note: "Emergency mein 112 par call karein." This app is not an emergency service.

Liability wording must be fair and must not claim to remove rights that Indian consumer law gives users. **Lawyer**

## 7. Before launch

- [ ] The working name "Bol Saathi" is searched on the Indian trade marks register. Rename the app if a similar travel or software mark exists
- [ ] Every open-source licence is compatible and listed
- [ ] The place-search provider's current terms are followed, including caching limits
- [ ] Contracts or data terms are accepted with Cloudflare, Upstash and the search provider, and all are named in the privacy policy
- [ ] The privacy policy matches what the code does, checked against network traffic
- [ ] A lawyer has reviewed all items marked **Lawyer**

## 8. Sources

- DPDP timeline: https://www.mirvolegal.com/insights/dpdp-rules-2025-compliance-timeline/
- Section 43A and SPDI until May 2027: https://www.taxmann.com/post/blog/spdi-rules-vs-dpdp-act
- CERT-In Directions: https://natlawreview.com/article/cyber-security-india-revamps-rules-mandatory-incident-reporting-allied-compliances
- Aggregator Guidelines 2025: https://www.scconline.com/blog/post/2025/07/04/motor-vehicle-aggregators-guidelines-pricing-safety-morth-india-2025/
- Dark patterns: https://pib.gov.in/PressReleasePage.aspx?PRID=1983994
- Accessibility: https://www.azbpartners.com/bank/bridging-the-digital-divide-indias-evolving-accessibility-framework/
- Draft accessibility rules 2026: https://law.asia/india-digital-accessibility-rules/
- Uber developer terms: https://developer.uber.com/docs/terms-of-use
- Uber deep links: https://developer.uber.com/docs/deep-linking
- Google Maps service terms: https://cloud.google.com/maps-platform/terms/maps-service-terms
- Nominatim policy: https://operations.osmfoundation.org/policies/nominatim/
