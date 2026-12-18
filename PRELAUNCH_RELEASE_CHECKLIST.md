# KURO MARKET 24.0 — final pre-launch gate

This release synchronizes the visible version labels and records the exact checks required before any public rollout. A green CI run is not proof that the live service, Telegram configuration, or marketplace operations are ready.

## Automated repository checks
- [ ] Frontend JavaScript syntax validation passes.
- [ ] Every local CSS/JS asset referenced by `index.html` exists.
- [ ] Backend compile and unit/security tests pass.
- [ ] Both repositories have no unintended open release PRs.
- [ ] Review the exact commit deployed to Render; do not rely on a deployment from an older commit.

## Live service checks (operator must verify)
- [ ] Render reports the intended backend commit as **Live**.
- [ ] `/api/live` returns HTTP 200.
- [ ] `/api/ready` returns HTTP 200 and `database_reachable: true`.
- [ ] Telegram bot opens the Mini App using the official Telegram launch button.
- [ ] Test catalog, categories, search, filters, listing details, favorites, profile, seller application, orders, seller tools, referrals, points, and navigation on a small mobile screen.
- [ ] Confirm there is no horizontal overflow, clipped text, duplicate banner, broken action, or console error.
- [ ] Confirm the bot token and database URL are stored only in Render secrets; never expose them in GitHub, client code, screenshots, or chat.

## Marketplace safety defaults
- Keep `PAYMENTS_ENABLED=false`. Do not run live charges, refunds, payouts, or real-money tests as part of this release.
- Treat checkout as unavailable while the server flag is disabled. Do not advertise TON, card, or UAH payments as active.
- KURO Points are non-cash, non-transferable, and not withdrawable.
- Keep demo/test listings clearly marked. Review seller approval, listing moderation, complaint handling, and account access before any wider rollout.
- Do not ask users to share Telegram login codes, passwords, or verification codes. SIM/eSIM listings must never involve transfer of verification codes.
- Restrict admin access and review what personal data is collected, why it is needed, and how it is retained.

## Required independent review before public access
- [ ] Independent security review of authentication, authorization, rate limits, abuse cases, bot configuration, database permissions, and backup/restore.
- [ ] Privacy review of data collection, retention, deletion, and user-facing notices.
- [ ] Marketplace/legal review of seller eligibility, prohibited listings, support, disputes, refunds, and applicable platform rules.
- [ ] Confirm an incident contact and rollback owner.
- [ ] Record the known-good Render deployment and test rollback procedure.

## Payment activation is a separate project
No payment method is activated by this release. Any future payment decision requires a separate supervised review of provider eligibility, Telegram rules, currencies, fees, refunds, disputes, seller payouts, accounting, and applicable law. Never enable live payments merely because this checklist or CI passes.

## Release decision
Passing this checklist supports a controlled technical pre-launch only. It does not automatically authorize public access or real-money transactions.
