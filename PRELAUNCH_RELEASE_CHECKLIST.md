# KURO MARKET 23.0 — Final release checklist

This checklist is the final pre-payment gate. Passing automated checks does not by itself authorize a public launch.

## Automated checks
- [ ] Frontend JavaScript syntax check passes.
- [ ] Every local CSS/JS asset referenced by `index.html` exists.
- [ ] Backend validation workflow passes.
- [ ] Render deploy is confirmed Live for the intended backend commit.
- [ ] `/api/live` returns HTTP 200.
- [ ] `/api/ready` returns HTTP 200 with `database_reachable: true`.

## Telegram Mini App smoke test
- [ ] Open the Mini App from the Telegram bot, not a standalone browser.
- [ ] Home page and category navigation load.
- [ ] Catalog search, category filters, and listing details work.
- [ ] Favorites remain available after reopening the app.
- [ ] Profile and seller application screens load.
- [ ] Orders and order history show clear empty/error states.
- [ ] Referral and KURO Points pages load and do not promise cash value or withdrawals.
- [ ] Back navigation, side menu, and bottom navigation work on a small mobile screen.
- [ ] No horizontal overflow, clipped text, duplicate banners, or console errors.

## Safety and operations gate
- Keep `PAYMENTS_ENABLED=false`. Do not test live charges or refunds during this release.
- Keep test/demo listings clearly identified; review seller approval and moderation before opening to the public.
- Confirm bot token and database credentials exist only in the hosting provider's secret environment, never in the repository or client code.
- Confirm owner/admin access is limited to trusted operators and review what user data the bot records.
- Arrange independent security, privacy, and legal review before accepting real users or money.
- Record the current known-good Render deployment so it can be rolled back.

## Payment decision is separate
Payment providers, currencies, fees, refunds, dispute handling, seller payouts, and applicable legal requirements must be reviewed separately before enabling any payment method.
