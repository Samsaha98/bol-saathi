# Phase 0 results

**Status: not tested yet.** Fill this in from real phones only. Never estimate or invent a result.

Phone model: ____ | Android version: ____ | Chrome version: ____ | Uber version: ____ | Date: ____

Release gate 1 in `PRD.md` needs two real Android phones. Copy this page for the second one.

## Uber links

Use the same known destination for every link. Stop at the Confirm screen. Do not book.

| Question | A. `m.uber.com/looking`, no pickup (default) | A2. Same link with `pickup=my_location` | B. `uber://?action=setPickup` |
|---|---|---|---|
| 1. Does the Uber app open, or the website? | | | |
| 2. Is the drop correct, with its name shown? | | | |
| 3. Is the pickup my current location? | | | |
| 4. How many taps until the Confirm screen? | | | |
| 5. What happens when Uber is not installed? | | | |
| Did "Set Pickup Location" have to be tapped before the drop appeared? | | | |

A2 matters only if A does not use the current location. Link B always sends `pickup=my_location`, as Uber documents it. Do question 5 last, because Uber has to be uninstalled for it.

**Decision:** keep A unless B is clearly better. Link kept: ____ Reason: ____

## Other checks

| Check | Works? | Notes |
|---|---|---|
| `hi-IN` speech recognition, 10 place names | __ of 10 | |
| Spoken Hindi is clear | | |
| Location permission and accuracy | | |
| WhatsApp opens with the message filled in | | |
| WhatsApp opens the saved family chat | | |
