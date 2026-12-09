# Before launch — fill in and confirm

## Placeholders on the site

- [ ] **ABN** — Footer and Legal page show `[ABN]` / `ABN [to be added]`.
- [ ] **Registered business address** — Legal → Contact.
- [ ] **Date of publication** — Legal page hero ("Last updated").
- [ ] **Overseas storage countries** — Legal → Privacy → "How we store and protect it". List the countries where hosting / email / billing providers store data.
- [ ] **Cookies** — Legal → Privacy → "Cookies". State any analytics or essential cookies once the real site is built.
- [ ] **Download links** — Install page buttons for `warden-os.img`, `warden-os.iso` and the `.deb` package. Add version, size and checksum next to each.

## Email addresses to create or confirm

The site uses these; make sure each mailbox exists:
`sales@clickbit.com.au`, `support@clickbit.com.au`, `privacy@clickbit.com.au`, `security@clickbit.com.au`.

## Links to check

- [ ] App Store: `https://apps.apple.com/app/id6811581709` (from the app's own config).
- [ ] Google Play: `https://play.google.com/store/apps/details?id=com.wardenos.app` — the app config says the Android package name is decided, but it does not confirm the app is live on Play yet. Hide the button or say "coming soon" if it isn't.
- [ ] The phone app and store listings link to `https://clickbit.com.au/privacy/warden`. Publish the Legal page's privacy policy at that address (or update the app), so both say the same thing.

## Claims to confirm

- [ ] **Business pricing** — shown as "On request". Add prices when decided.
- [ ] **"Support from the ClickBIT team in Australia"** — confirm what support Business includes.
- [ ] **"About fifteen minutes"** and per-guide times — estimates.
- [ ] **"A few" free access points** — the free-tier AP limit is still a placeholder in the product plan.
- [ ] **Licence wording.** The code repository's `LICENSE` file is AGPL-3.0, and the docs describe an open-core model. The site no longer mentions AGPL or source code, as asked. If you distribute WardenOS builds, have a lawyer confirm what the AGPL requires of you (it normally means offering the source to people who receive or use the software), and whether you want to relicense.
- [ ] **Error-log shipping.** The router can send warning/error logs to `deploy.clickbit.com.au` when `CLICK_DEPLOY_LOG_ENDPOINT` is set. It is off in the code by default. If release builds turn it on, add it to the privacy policy's "What we collect".
- [ ] **Have a lawyer review** the privacy policy and terms. They follow the Australian Privacy Principles (APP 1.4 topics) and the Australian Consumer Law, but are a draft, not legal advice.

## Screenshots

- [ ] Retake on a clean install (no demo badge, no demo names like "RDP PC").
- [ ] The phone screenshots show a demo "Someone is trying to get into RDP PC" alert — good for marketing, but check you're happy with it.
