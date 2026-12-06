# Contact spam protection rollout

The shared POST /api/contact verifies Cloudflare Siteverify before calling RealtyFlow or recording conversion metrics. The token must have action contact and a ZenEcoHomes hostname. A failed check is a non-2xx response. The GeneralContactForm requires a purpose and a message of at least ten trimmed characters.

## Configuration
- Create a managed Cloudflare Turnstile widget for zenecohomes.com, www.zenecohomes.com and care.zenecohomes.com (if Care uses the same widget).
- NEXT_PUBLIC_TURNSTILE_SITE_KEY: public build-time key.
- TURNSTILE_SECRET_KEY: server-only key. Do not commit it.
- CONTACT_TURNSTILE_REQUIRED: keep false/unset during rollout; set true only after EVERY public caller including external Care has been migrated. With true, no token means no CRM submission, regardless of source. Deploy matching keys together.
- Check CSP for challenges.cloudflare.com script and frame access. Update if necessary.
- Separate preview testing from production; production host checks deliberately reject other hosts. Use isolated tests/mocked Siteverify rather than weakening hostname checks.

## Release gate
- Run typecheck/build and existing form conversion tests.
- Test missing, malformed, expired, reused, wrong-host and wrong-action tokens; provider outage and cancellation; all must produce no CRM record and no conversion.
- Test valid submissions on all locales, contact, bookings, property, viewing trips, buyer match, guide, portal, chatbot, corporate and partner. Check exactly one CRM record and expected analytics; check mobile, keyboard and retry.
- Inspect and migrate external Care client and any legacy PHP/API callers, and check direct RealtyFlow endpoint authentication. These are not covered by the Next.js client changes.
- Do not turn enforcement on until verified; rollback by removing enforcement and coordinating the public key/server configuration. The existing per-instance IP limiter is not a distributed limiter. Add shared rate limiting and CRM review routing separately.
