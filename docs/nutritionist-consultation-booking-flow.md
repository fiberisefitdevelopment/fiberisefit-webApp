# Nutritionist consultation booking flow

**Goal:** Every customer who buys a Transformation, Ultimate or Elite pack gets a WhatsApp message (AiSensy) with a link to book a consultation with the Fiberise Fit nutritionist. The booking lands on a Google Calendar, and the nutritionist **WhatsApp video calls** the customer at the booked time.

**Status:** Built, in **test mode** (only numbers in `CONSULT_TEST_PHONES`). WebControl page not built yet. Last updated 2026-12-19.

---

## 1. Decisions (agreed)

| # | Topic | Decision |
|---|---|---|
| 1 | Sessions per pack | Transformation (30 days): **1** · Ultimate (90 days): **3** · Elite (120 days): **3** |
| 2 | Call length | **30 minutes** |
| 3 | Call type | **WhatsApp video call.** The nutritionist calls the customer. No Google Meet link. |
| 4 | When to send the invite | Prepaid: when **paid**. COD: when the **order is placed** (to be changed to "on delivery" later; keep this a setting). |
| 5 | Booking deadline | **None.** The link works until all sessions are used or the order is cancelled. |
| 6 | Reschedule | **Allowed**, only into a free slot of the nutritionist. |
| 7 | Products | Read from the Shopify API; see section 3. |
| 8 | Variants | **Every variant / flavour** of Transformation, Ultimate and Elite counts. |
| 9 | Quantity | **Transformation only:** sessions = quantity × 1 (2 packs → 2 sessions). Ultimate / Elite: 3 per order, whatever the quantity (to change later; keep it a setting). |
| 10 | Nutritionists | **1** for now (design allows more later). |
| 11 | Working hours | **Monday–Saturday, 12:00 PM–8:00 PM IST** (to be confirmed: noon, not midnight). Slots 12:00, 12:30 … last slot 7:30 PM = **16 slots a day**. Sunday closed. |
| 12 | Languages | **Hindi, English.** Customer picks on the booking form; shown to the nutritionist. |
| 13 | Google account | Google Workspace **fiberisefit.com**. Testing on **developer@fiberisefit.com**. |
| 14 | Calendar | A dedicated **"Nutritionist Consultations"** calendar (see section 6). |

### Confirmed 2026-12-19

- Working hours are **12 PM (noon) to 8 PM**.
- **Ultimate = 90 days, Elite = 120 days.**
- Mixed orders are not sold; if one ever arrives, sessions add up.
- Testing first with your own order and number; nutritionist details are added later (`CONSULT_NUTRITIONIST_NUMBER`).

---

## 2. The flow at a glance

```text
Customer buys Transformation / Ultimate / Elite (Shopify, via GoKwik)
        │
        ▼
Shopify webhook ──► /api/webhooks/shopify/orders   (exists; we extend it)
        │   prepaid → on orders/paid
        │   COD     → on orders/create   (setting: later "on delivery")
        │
        ├─ Any line item from the eligible products list? no → stop
        ▼
Work out sessions: Transformation qty × 1, Ultimate 3, Elite 3
        ▼
Firestore: consultations/{orderId}
  (name, phone, pack, sessionsAllowed, sessionsUsed = 0, token hash, status)
        ▼
AiSensy WhatsApp template "consult_book_invite"
  [Book my consultation] → https://fiberisefit.com/consultation/book?t=<token>
        ▼
Booking page on our site
  - token checked → name, pack, sessions left
  - short form: language (Hindi/English), goal, age, height, weight,
    diet, health conditions, WhatsApp number for the video call
  - free slots read from Google Calendar
        ▼
Customer picks a slot → our API
  - re-checks the slot is still free
  - creates the event on the "Nutritionist Consultations" calendar
    (title, phone, wa.me link, form answers in the description)
  - Firestore: booking saved, sessionsUsed + 1
        ▼
WhatsApp "consult_booked": date, time, "our nutritionist will video call you
on WhatsApp from +91 XXXXX XXXXX"
        ▼
Reminders: WhatsApp 24 h and 1 h before (scheduled job every 15 min)
        ▼
Nutritionist makes the WhatsApp video call → marks Completed / No-show in WebControl
        ▼
Sessions left > 0 → "book your next session" WhatsApp
```

---

## 3. Eligible products (from the Shopify Admin API, 2026-12-19)

Match on **`line_item.product_id`**, not SKU: SKUs overlap between Ultimate and Elite (both use `Ultimate Pack-3`), and Assorted variants have no SKU. All variants of these products count.

| Pack | Days | Sessions | Shopify product | Handle | Status | Product ID |
|---|---|---|---|---|---|---|
| Transformation | 30 | 1 × qty | Transformation Pack | `transformation-pack` | Active | `10283632427283` |
| Transformation | 30 | 1 × qty | Transformation pack | `transformation-pack-pd` | Unlisted | `10454310781203` |
| Transformation | 30 | 1 × qty | Transformation Pack | `transformation-pack-1` | Unlisted | `10466280997139` |
| Transformation | 30 | 1 × qty | Transformation Pack Discount | `transformation-pack-discount` | Unlisted | `15391334596883` |
| Ultimate | 90 | 3 | Ultimate Pack | `ultimate-pack` | Active | `15385220350227` |
| Ultimate | 90 | 3 | Ultimate Pack Discount | `ultimate-pack-discount` | Unlisted | `15432226898195` |
| Ultimate | 90 | 3 | Ultimate Pack 4999 | `ultimate-pack-4999` | Unlisted | `15539528270099` |
| Elite | 120 | 3 | Elite pack | `elite-pack` | Active | `10454311239955` |
| Elite | 120 | 3 | Elite pack Discount | `elite-pack-discount` | Unlisted | `15391334269203` |
| Elite | 120 | 3 | Elite pack 4999 | `elite-pack-4999` | Unlisted | `15539530367251` |

**Not eligible:** Starter Pack (`starter-pack`, ₹699).

**When a new pack product is created** (new offer page, new price), add its product ID to `lib/consultation/eligibility.ts`. As a safety net, the code also matches by handle prefix (`transformation-pack*`, `ultimate-pack*`, `elite-pack*`) and logs a warning when a product is matched by handle only.

Session rule in code:

```ts
sessions =
  sum(qty of Transformation lines) * 1
  + (has Ultimate line ? 3 : 0)
  + (has Elite line ? 3 : 0)
// mixed-order rule pending confirmation (section 1, "Still open")
```

---

## 4. Order events

| Payment | Trigger | Shopify webhook topic |
|---|---|---|
| Prepaid | Paid | `orders/paid` |
| COD | Placed | `orders/create` (when `financial_status` is `pending` and gateway is COD) |
| COD (later) | Delivered | `fulfillments/update` with `shipment_status = delivered` |
| Any | Cancelled / refunded | `orders/cancelled`, `refunds/create` → set entitlement to `void`, delete any upcoming calendar event, tell the nutritionist |

A setting `CONSULT_COD_TRIGGER=placed|delivered` switches the COD behaviour without code changes.

**No duplicates:** an order can arrive on both `orders/create` and `orders/paid`, and Shopify retries webhooks. Firestore doc ID = order ID, created in a transaction; if it exists, do nothing.

---

## 5. Data (Firestore)

As built (types in `lib/consultation/service.ts`):

- **`consultations/{shopifyOrderId}`** — one per eligible order: name, phone, pack, `sessionsAllowed`, `status` (`not_booked` / `booked` / `completed` / `void`), `paymentType`, `mode` (test / live), `inviteSentAt`, `inviteError`, `intake` (goal, age, height, weight, diet, conditions) and a **`bookings` array** (each: start, end, status, `calendarEventId`, `callPhone`, language, `rescheduleCount`, reminder flags).
- **`consultation_slot_locks/{startMillis}`** — one per taken slot, so two people can't book the same time.

Sessions used = bookings that are not cancelled. The booking link token is signed from the order ID (`CONSULT_TOKEN_SECRET`), so it is never stored. Hours and slot length are in `lib/consultation/config.ts` for now; moving them to WebControl comes with the admin page.

---

## 6. Google Calendar setup (step by step)

**What we are building:** our website talks to Google Calendar through a **service account** (a robot Google user). Because the fiberisefit.com Workspace is ours, we let the robot act as **developer@fiberisefit.com** for calendar actions only (this is called *domain-wide delegation*). Later we switch it to a `consult@fiberisefit.com` account by changing one setting.

You need: to be signed in as **developer@fiberisefit.com**, and a **Workspace super admin** for step 6.5.

### 6.1 Create the bookings calendar

1. Open **calendar.google.com** as developer@fiberisefit.com.
2. Left side, next to **Other calendars**, click **+** → **Create new calendar**.
3. Name: `Nutritionist Consultations`. Time zone: **(GMT+05:30) India Standard Time**. Click **Create calendar**.
4. Open its settings (hover the calendar name → ⋮ → **Settings and sharing**):
   - **Share with specific people** → **Add people** → the nutritionist's email → **Make changes to events** → Send.
   - Scroll to **Integrate calendar** → copy the **Calendar ID** (looks like `abc123…@group.calendar.google.com`). Send me this ID; it is not secret.
5. The nutritionist adds **leave or breaks** as events on this same calendar. Our booking page treats any event as busy, so those times disappear automatically.

### 6.2 Create a Google Cloud project

1. Open **console.cloud.google.com** as developer@fiberisefit.com.
2. Top bar → project picker → **New project**.
3. Name: `fiberise-consultations`. Organization: **fiberisefit.com**. Click **Create**, then select the project.

### 6.3 Turn on the Calendar API

1. Left menu → **APIs & Services** → **Library**.
2. Search **Google Calendar API** → open it → **Enable**.

### 6.4 Create the service account and key

1. Left menu → **IAM & Admin** → **Service Accounts** → **+ Create service account**.
2. Name: `calendar-booking` → **Create and continue** → skip roles → **Done**.
3. Click the new account. Copy:
   - **Email** (`calendar-booking@fiberise-consultations.iam.gserviceaccount.com`)
   - **Unique ID** (a long number, under *Details*). Needed in 6.5.
4. Tab **Keys** → **Add key** → **Create new key** → **JSON** → **Create**. A `.json` file downloads.

> **If you see "Service account key creation is disabled":** newer Google organizations block keys by default.
> 1. Top bar → switch the picker to the **organization fiberisefit.com** (not the project).
> 2. **IAM & Admin** → **IAM** → **Grant access** → your email → role **Organization Policy Administrator** → Save.
> 3. **IAM & Admin** → **Organization Policies** → search **"Disable service account key creation"** (`iam.disableServiceAccountKeyCreation`; also check `iam.managed.disableServiceAccountKeyCreation`).
> 4. Switch the picker back to the **fiberise-consultations project** → open the policy → **Manage policy** → **Override parent's policy** → rule **Not enforced** → **Set policy**. This unblocks keys for this one project only.
> 5. Wait 2–5 minutes and retry step 4.

**Keep the JSON key secret.** Do not paste it in chat, WhatsApp or email. See 6.6.

### 6.5 Allow the service account to act as developer@ (Workspace admin)

1. Open **admin.google.com** as a super admin.
2. **Security** → **Access and data control** → **API controls** → **Manage Domain Wide Delegation** → **Add new**.
3. **Client ID:** the **Unique ID** from 6.4.
4. **OAuth scopes** (one line, comma separated):
   ```text
   https://www.googleapis.com/auth/calendar.events,https://www.googleapis.com/auth/calendar.readonly
   ```
5. **Authorize.** It can take a few minutes, sometimes up to an hour, to start working.

This only lets the robot read and edit **calendar events**. It cannot read email, Drive or anything else.

### 6.6 Put the settings in the project

1. Move the downloaded JSON file to a safe place **outside** the project folder (it must never be committed).
2. Add to `fiberisefit-webApp/.env` (I can do this for you if you tell me where the file is; I will not print its contents):
   ```bash
   GOOGLE_CALENDAR_SERVICE_ACCOUNT_KEY='{"type":"service_account", ... }'   # the whole JSON on one line
   GOOGLE_CALENDAR_IMPERSONATE=developer@fiberisefit.com
   GOOGLE_CONSULT_CALENDAR_ID=abc123...@group.calendar.google.com
   ```
3. Add the same three values in your hosting environment variables (Vercel → Project → Settings → Environment Variables) before going live.

### 6.7 Quick test

I will add a small script that books a test event tomorrow at 12:00 PM on the calendar and deletes it. If it appears in Google Calendar, setup is done.

**If domain-wide delegation is not possible:** share the calendar from 6.1 directly with the service account email (**Make changes to events**). This works when the Workspace admin allows external sharing of secondary calendars (Admin → Apps → Google Workspace → Calendar → Sharing settings → External sharing options).

---

## 7. Slots and booking rules

- Slots: Mon–Sat, 12:00 PM–8:00 PM IST, every 30 minutes (16 per day). Sundays closed.
- Customers pick a date on a month calendar, up to **30 days** ahead (`BOOK_AHEAD_DAYS`).
- A slot is free when the calendar has **no event** overlapping it (Google `freeBusy`).
- Slots starting less than **2 hours** from now are hidden so the nutritionist has notice (setting).
- **Double booking:** before creating the event, re-check `freeBusy` for that slot inside a short lock (`slotLocks/{start}` in Firestore). If taken, show "This slot was just booked, please pick another".
- One upcoming booking per order at a time. The next session can be booked after the current one is completed or marked no-show.
- **Reschedule:** move to any free slot; the old event is updated (`events.patch`), not duplicated.
- **Cancel by customer:** session returned to their balance.
- **No-show:** session counts as used (nutritionist can give it back from WebControl).

Calendar event created:

```json
{
  "summary": "Consult – Riya S. · Ultimate · 1/3 · Hindi",
  "description": "Order #1234\nWhatsApp video call: +91 XXXXX XXXXX\nhttps://wa.me/91XXXXXXXXXX\n\nGoal: weight loss\nAge 32 · 160 cm · 72 kg · Veg\nConditions: thyroid",
  "start": { "dateTime": "2026-12-22T12:00:00+05:30", "timeZone": "Asia/Kolkata" },
  "end":   { "dateTime": "2026-12-22T12:30:00+05:30", "timeZone": "Asia/Kolkata" },
  "extendedProperties": { "private": { "orderId": "…", "bookingId": "…" } },
  "reminders": { "useDefault": false, "overrides": [{ "method": "popup", "minutes": 10 }] }
}
```

No attendees and no Meet link (WhatsApp video call). The nutritionist gets Google's 10-minute popup on their phone.

---

## 8. WhatsApp templates (AiSensy)

Category **UTILITY**, created as **API campaigns** like `fiberise_login_otp`. English first; Hindi versions can be added as separate templates later and picked by the language the customer chose.

| Campaign name | Sent when | Variables | Button |
|---|---|---|---|
| `consult_book_invite` | Eligible order paid / COD placed | `{{1}}` name, `{{2}}` pack name, `{{3}}` sessions | URL `https://fiberisefit.com/consultation/book?t={{1}}` "Book my consultation" |
| `consult_booked` | Booked or rescheduled | `{{1}}` name, `{{2}}` date, `{{3}}` time, `{{4}}` nutritionist's number | URL same booking link "Reschedule" |
| `consult_reminder` | 24 h and 1 h before | `{{1}}` name, `{{2}}` date, `{{3}}` time, `{{4}}` nutritionist's number | none |
| `consult_book_nudge` | Not booked after 3 and 7 days | `{{1}}` name | URL booking link |
| `consult_feedback` | 1 h after the call ends (`CONSULT_FEEDBACK_DELAY_MINUTES`) | `{{1}}` name | URL `https://fiberisefit.com/consultation/feedback?t={{2}}` "Share feedback" |
| `consult_next_session` | After a completed session, if sessions left | `{{1}}` name, `{{2}}` sessions left | URL booking link |

Draft texts:

```text
consult_book_invite
Hi {{1}}, thank you for choosing the Fiberise Fit {{2}}! 🌿
Your plan includes {{3}} free consultation(s) with our nutritionist on a WhatsApp video call, in Hindi or English.
Tap below to pick a time that suits you.
```

```text
consult_booked
Hi {{1}}, your nutritionist consultation is confirmed ✅
📅 {{2}} at {{3}}
Our nutritionist will WhatsApp video call you from {{4}}. Please save this number so you can pick up.
Need a different time? Tap below.
```

```text
consult_reminder
Hi {{1}}, a reminder: your nutritionist consultation is on {{2}} at {{3}}.
Please keep WhatsApp open — the video call will come from {{4}}.
```

The send call follows the existing pattern in `lib/whatsapp-otp.ts` (`campaignName`, `destination`, `templateParams`, and `buttons` with `sub_type: 'url'` carrying the token).

If AiSensy fails, the Shopify webhook still returns 200 (otherwise Shopify retries the whole order). `inviteSentAt` stays empty and the scheduled job retries.

---

## 9. What gets built

### Website (`fiberisefit-webApp`)

| Item | Purpose |
|---|---|
| `lib/consultation/eligibility.ts` | Product ID → pack + sessions (section 3) |
| `lib/consultation/token.ts` | Create / hash / check booking tokens |
| `lib/consultation/google-calendar.ts` | freeBusy, create, update, delete events |
| `lib/consultation/whatsapp.ts` | AiSensy template senders |
| `lib/consultation/store.ts` | Firestore reads and writes |
| `app/api/webhooks/shopify/orders` (extend) | Create entitlement, send invite |
| `app/api/consultation/session` | Token → customer, pack, sessions left, upcoming booking |
| `app/api/consultation/slots` | Free slots for a date |
| `app/api/consultation/book` · `reschedule` · `cancel` | Booking actions |
| `app/api/cron/consultation` | Every 15 min: reminders, invite retries, nudges (protected by `CRON_SECRET`) |
| `app/consultation/book/page.tsx` | Booking page (form, date, slots, confirmation, reschedule) |

### Admin (`WebControl`)

- **Consultations** page: today / upcoming, customer, pack, session x/y, language, form answers, tap-to-WhatsApp button.
- Buttons: Completed, No-show, Reschedule, Cancel, give a session back, notes.
- **Not booked** list (to call customers who ignored WhatsApp) and **Needs manual** list (bad phone numbers, failed messages).
- Settings: hours, slot length, COD trigger.

### Shopify

- Add webhook subscriptions for `orders/paid`, `orders/cancelled`, `refunds/create` (and later `fulfillments/update`) pointing at our webhook URL.

---

## 10. Build order

1. **You:** submit the 3 main AiSensy templates (`consult_book_invite`, `consult_booked`, `consult_reminder`) for approval.
2. **You:** Google setup, section 6. Send me the Calendar ID; put the key in `.env`.
3. **Me:** eligibility + Firestore + invite in the Shopify webhook; test with a Shopify test order.
4. **Me:** booking page, slots, book / reschedule / cancel.
5. **Me:** reminders and nudges (scheduled job).
6. **Me:** WebControl Consultations page.
7. **Together:** end-to-end test with a real ₹ order on your own number, then go live.
8. **Later:** COD trigger → on delivery; Hindi templates; more nutritionists; quantity rules for Ultimate / Elite.

---

## 11. Testing guide

### Code (built)

| File | What it does |
|---|---|
| `lib/consultation/config.ts` | Hours, slot length, mode (off / test / live), test numbers |
| `lib/consultation/eligibility.ts` | Product ID → pack and sessions |
| `lib/consultation/token.ts` | Signed booking link token |
| `lib/consultation/google-calendar.ts` | Google sign-in, freeBusy, create / move / delete events |
| `lib/consultation/slots.ts` | Working days and free slots in IST |
| `lib/consultation/whatsapp.ts` | AiSensy sends (with dry-run) |
| `lib/consultation/service.ts` | Order handling, booking, reschedule, cancel, reminders |
| `app/api/webhooks/shopify/orders/route.ts` | Calls the flow for signed Shopify webhooks |
| `app/api/consultation/process-order` | Manual trigger for one order (needs `CONSULT_ADMIN_SECRET`) |
| `app/api/consultation/session` · `slots` · `book` · `cancel` | Booking page API |
| `app/api/cron/consultation-reminders` | Reminders, every 15 min (needs `CRON_SECRET`) |
| `app/consultation/book/page.tsx` | Customer booking page |

Safety: with `CONSULT_MODE=test` an order whose phone is not in `CONSULT_TEST_PHONES` is skipped and nothing is written or sent. Webhook requests are only processed when Shopify's signature checks out.

### Stage 1 — on your laptop, WhatsApp in dry-run

1. Do the Google setup (section 6). In `.env` fill `GOOGLE_CALENDAR_SERVICE_ACCOUNT_KEY` and `GOOGLE_CONSULT_CALENDAR_ID`.
2. In `.env` set `CONSULT_TEST_PHONES=<your 10-digit number>` and `CONSULT_NUTRITIONIST_NUMBER=<any number for now>`.
3. Place an order on fiberisefit.com for a Transformation / Ultimate / Elite pack with your number (prepaid or COD).
4. `npm run dev`, then in a second terminal:
   ```bash
   cd fiberisefit-webApp && set -a && . ./.env && set +a
   curl -s -X POST http://localhost:3000/api/consultation/process-order \
     -H "x-consult-admin-secret: $CONSULT_ADMIN_SECRET" -H "Content-Type: application/json" \
     -d '{"order":"#6157"}'
   ```
   Expect `"action":"created"` and a `bookingLink`. The terminal running the app shows the WhatsApp message it *would* send.
5. Open the `bookingLink`. Fill the form, pick a slot, confirm. Check:
   - the event on the **Nutritionist Consultations** Google Calendar (title starts with `[TEST]`)
   - Firebase console → Firestore → `consultations/<order id>`
6. Open the link again: **Reschedule** (event moves) and **Cancel** (event disappears, session returns).
7. Reminders: set `CONSULT_MIN_NOTICE_MINUTES=0`, restart, book a slot starting within the hour, then:
   ```bash
   curl -s http://localhost:3000/api/cron/consultation-reminders -H "Authorization: Bearer $CRON_SECRET"
   ```
   Expect `"sent1h":1`.

### Stage 2 — real WhatsApp messages

1. AiSensy templates `consult_book_invite`, `consult_booked`, `consult_reminder` approved (section 8). The invite's URL button must be `https://fiberisefit.com/consultation/book?t={{1}}`.
2. Remove `CONSULT_WHATSAPP_DRY_RUN=1` and restart.
3. Re-send the invite: same curl as step 4 with `"resend":true`.
4. The WhatsApp button opens **fiberisefit.com**, so it only works after Stage 3's deploy. Until then, use the link from the curl reply.

### Stage 3 — on fiberisefit.com, still test mode

1. Deploy. In the hosting environment variables add every `CONSULT_*`, `CRON_SECRET` and `GOOGLE_*` value from `.env`, with `CONSULT_SITE_URL=https://fiberisefit.com` and `CONSULT_MODE=test`.
2. Shopify Admin → Settings → Notifications → Webhooks: add **Order creation**, **Order payment**, **Order cancellation** (JSON) to `https://fiberisefit.com/api/webhooks/shopify/orders`. The signing key shown on that page must equal `SHOPIFY_WEBHOOK_SECRET`.
3. Schedule `GET /api/cron/consultation-reminders` every 15 minutes with header `Authorization: Bearer <CRON_SECRET>` (Vercel Cron does this automatically; elsewhere use any URL scheduler).
4. Place an order with your number → the WhatsApp should arrive by itself within a minute.

### Stage 4 — live

Set `CONSULT_MODE=live`, set the real `CONSULT_NUTRITIONIST_NUMBER`, share the calendar with the nutritionist, redeploy.

---

## 12. Feedback after the call (built)

- When a session is booked or moved, `feedbackDueAt` = end of the call + `CONSULT_FEEDBACK_DELAY_MINUTES` (default 60). Cancelling clears it.
- The 15-minute job (`/api/cron/consultation-reminders`) sends `consult_feedback` when it is due, retries failures for up to 24 hours, and skips no-shows and cancelled orders.
- The button opens `/consultation/feedback?t=<token>`: 1–5 stars, "Was the advice helpful?", optional comments.
- Answers are saved on the booking and in Firestore `consultation_feedback/{orderId}_{bookingId}` (for the WebControl page).
- With `CONSULT_GOOGLE_REVIEW_URL` set, 4–5 star ratings are offered a "Leave a Google review" button.
