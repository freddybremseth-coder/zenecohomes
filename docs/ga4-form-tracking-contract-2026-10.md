# GA4 form submissions — implementation and reporting contract

## Key event
- Event name: `form_submission_unique`
- Trigger: one server-confirmed accepted lead with a nonempty server-issued submission ID, not a click, page view, failed request, or a thank-you page view.
- Event parameters: `form_type` (categorical form intention), `form_language` (language of the form: `no`, `en`, `de`, `es`), `submission_id` (technical duplicate-control identifier; do **not** register as a GA4 custom dimension).
- `form_language` is derived from the localized route prefix (`/en`, `/de`, `/es`); routes without one are Norwegian (`no`). The shared conversion helper applies it consistently to every tracked submission form. It is independent of `form_type`.
- Implemented by `src/lib/form-conversion.ts`. Uses gtag where present or pushes to dataLayer otherwise. If GTM is used, it must have an explicit Custom Event trigger and GA4 event tag; don't also emit a second event from a separate form listener.

## Agreed consumer-facing form_type dictionary (30 October 2026)
| Value | Form | Placement / tracking |
| --- | --- | --- |
| `boligmatch` | Buyer match | BuyerMatchQuiz (homepage or property listing placement) |
| `boligprat` | Advisor conversation booking | BookingTimeRequest on /booking; translated booking forms also report boligprat |
| `kontakt` | General contact | GeneralContactForm on /kontakt-oss; generic ContactForm on other pages |
| `visningstur` | Viewing trip | Dedicated ViewingTripForm on /visningstur |
| `salgsoppgave` | Property details / brochure | Shared ContactForm on individual property pages, across locales |
| `infomote` | Information meeting | ContactForm on /booking?type=infomote |

CRM `request_type` is deliberately separate from reporting `form_type`. Existing lead-routing values (including `booking`, `booking_request` and translated property brochure labels) are preserved. Do not mutate historical GA4 events.

Other tracked submission types retain their existing `form_type` values, including corporate enquiries, portal signup, and chatbot qualified leads. Form components that are not active on the site, guide-download components, inland-profile components, and account/login controls are outside this change.

`form_name` can be added later as a stable, low-cardinality placement label when measuring the same form on distinct pages. Do not send user-entered data or dynamic URLs as analytics dimensions.

## GA4 configuration steps (manual, GA4 Admin)
1. Keep `form_submission_unique` marked as a key event.
2. Admin → Custom definitions → Create custom dimension: Dimension name **Skjematype**, Scope **Event**, Event parameter `form_type`. Exact spelling/case is important.
3. Create custom dimension: Dimension name **Skjemaspråk**, Scope **Event**, Event parameter `form_language`.
4. Use Reports or Explore to view `form_submission_unique` broken down by **Skjematype** and **Skjemaspråk**; allow GA4 normal processing latency. Custom dimensions are typically not retroactive.
5. Use DebugView and the network tag inspector to verify one event per successful test for Norwegian, English, German and Spanish forms. Test with appropriate analytics consent.
6. Confirm GTM and direct gtag aren't both configured to record the same conversion; do not count /takk or /takk-for-henvendelsen page views as an additional submission conversion.

## Buying guide pilot (proposed 26 November 2026)
The early buyer-guide CTA includes a fixed `guide_origin=buying_guide` marker. On successful, server-confirmed booking submission, the existing consent-gated GA4 event may include the allowlisted `guide_origin` value. No extra event, raw referrer, dynamic URL, CRM field, new cookie or customer data. UTM handling stays unchanged; the marker does not claim organic acquisition or session landing page. Ordinary or unknown booking links have no marker. Register an event-scoped custom dimension **Guidehenvisning**, parameter `guide_origin`, in GA4 only after approved production deployment. Verify DebugView using an authorized test submission and analytics consent; verify decline sends no event. This marker is navigation evidence (URL can be copied), not proof of a qualified enquiry or causal impact. No historical backfill. Do not enable automatic transfer to Visibility. Pilot PR #414 must be reviewed first.
