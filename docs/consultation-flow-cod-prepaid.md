# Nutritionist Consultation — Complete Flow (COD & Prepaid)

_Last updated: 21 Dec 2026_

## Who gets a consultation

Only orders that contain a pack:

| Pack | Free sessions |
|---|---|
| 30-day **Transformation** | 1 per pack |
| 90-day **Ultimate** | 3 |
| 120-day **Elite** | 3 |

The 7-day trial and single products don't include a consultation.
While `CONSULT_MODE=test`, only numbers listed in `CONSULT_TEST_PHONES` receive anything.

---

## 1. Prepaid order

```
Customer pays online (GoKwik / UPI / card)
  ↓  Shopify "Order creation" webhook → fiberisefit.com
Website sends: ① order_thanks_prepaid       (thank-you)
               ② consultation_invitation    (personal "Book" link)
```

Both messages arrive within seconds of the order.

---

## 2. COD order

```
Customer places COD order
  ↓
AiSensy Ecomm+ sends: COD confirmation  [Confirm Order] [Cancel Order]
  ↓  customer taps a button
Ecomm+ replies (confirmed / cancelled) and tags the Shopify order
```

When the **consultation invite** is sent depends on `CONSULT_COD_TRIGGER` on the server:

| Setting | When the invite is sent |
|---|---|
| `placed` | Right after the order is placed, together with the COD confirmation |
| `delivered` | When the courier marks the order **delivered** (Shopify "Fulfillment update" webhook) |

If the customer **pays online later** (COD → prepaid), the website sends the prepaid thank-you, tags the order `COD to Prepaid`, and sends the invite if it hasn't been sent yet.

> **Recommendation for live: `delivered`.** With `placed`, customers who cancel or refuse delivery (RTO) still get a free consultation. Ecomm+'s **Cancel Order** button most likely only *tags* the order rather than cancelling it in Shopify, so the consultation would not be voided. With `delivered`, only customers who received the pack can book.

---

## 3. Booking (same for COD and prepaid)

The customer taps **Book** in the invite and opens `https://fiberisefit.com/consultation/book`:

1. Fills a short **health form** (goals, conditions, preferred language).
2. Picks a **30-minute slot**: Monday–Saturday, 12:00–8:00 PM IST, from 2 hours ahead up to 30 days ahead. Booked slots are hidden.
3. On confirming:
   - the slot is locked so nobody else can take it,
   - a **Google Calendar** event is created for the nutritionist,
   - WhatsApp **"Consultation Confirmed"** is sent with the date and time.

The same link lets the customer:
- **Reschedule** → WhatsApp "Consultation Rescheduled", calendar event moved.
- **Cancel** → slot freed, calendar event deleted.

---

## 4. Before the call

The **CRM scheduler** runs every 15 minutes and sends WhatsApp **reminders 24 hours and 1 hour before** the call.

> Requires the CRM to be deployed with `CONSULT_SCHEDULER_ENABLED=1`, `CONSULT_CRON_URL` and `CONSULT_CRON_SECRET`. Without it, no reminders or feedback messages are sent.

---

## 5. The call and after

1. The nutritionist sees every booking, with customer details and the health form, on **CRM → Consultations** (`nutritionist@fiberisefit.com`).
2. At the booked time, they call the customer (video or WhatsApp call).
3. After the call they mark **Completed** or **Customer didn't join**, and add notes.
4. The customer receives a **feedback request** on WhatsApp.
5. **Ultimate / Elite:** the same link stays active; the customer books session 2, then 3, until all sessions are used.

---

## 6. Order cancelled in Shopify

The consultation is **voided**, the slot is freed and the Google Calendar event is deleted.

---

## WhatsApp messages in the flow

| Step | Sent by | Campaign / flow |
|---|---|---|
| Prepaid thank-you | Website | `order_thanks_prepaid` |
| COD confirmation + buttons | AiSensy Ecomm+ | COD Order Confirmation flow |
| COD confirmed / cancelled reply | AiSensy Ecomm+ | Confirm Status / Cancel Status flows |
| Consultation invite | Website | `consultation_invitation` |
| Booking confirmed | Website | `consult_booked` |
| Rescheduled | Website | `consultation_rescheduled` |
| Reminders (24 h, 1 h) | Website, triggered by CRM scheduler | `consult_reminder` |
| Feedback request | Website, triggered by CRM scheduler | `consult_feedback` |

Stopped (replaced by Ecomm+): `order_cod_confirm`, `order_cod_confirmed`, `order_cod_cancelled`.

---

## Status

| Part | Status |
|---|---|
| Invite, booking page, calendar, confirm / reschedule messages | ✅ Live and tested (order #6161) |
| Shopify webhooks (Order creation, Order payment, Order cancellation, Fulfillment update) | ✅ Set up |
| Reminders and feedback | ⏳ Needs CRM deployed with the scheduler enabled |
| Nutritionist dashboard | ⏳ Needs CRM deployed |
| `CONSULT_SITE_URL=https://fiberisefit.com` on the website server | ⏳ To check — otherwise booking links point to localhost |
| `CONSULT_COD_TRIGGER` on the server | ⏳ Decide `placed` or `delivered` |
| Real customers | ⏳ Set `CONSULT_MODE=live` when the nutritionist joins, then `pm2 restart <app> --update-env` |
