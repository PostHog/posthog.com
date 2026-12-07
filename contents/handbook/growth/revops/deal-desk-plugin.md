---
title: Deal desk plugin
sidebar: Handbook
showTitle: true
---

The deal desk plugin is a Claude plugin that Finance and RevOps use to review a deal when a customer asks for more than the [contract rules](/handbook/growth/sales/contract-rules) allow. It shows the margin on the deal, what happens to that margin at other discounts and event sizes, and which existing accounts cost the most to serve.

It shows costs and margins, so it is for Finance and RevOps only. Reps quote from the contract rules page and don't need the plugin. If a deal needs an exception, the rep asks Finance, and Finance runs the plugin.

Matt (Finance) owns the plugin and publishes every new version. RevOps maintains it with him.

## Getting it

The plugin is shared from Matt's claude.ai account: <PrivateLink url="https://claude.ai/customize/plugins/id/plugin_01CHiDNyPFpVQ57HBV3mRfNV">posthog-deal-desk</PrivateLink>. Ask Matt to share it with you, then turn it on.

A chat keeps the plugin version it started with. After a new version is published, start a new chat to use it. To check which version you have, open the plugin page or ask Claude which version of the deal desk plugin it loaded.

## What it does

Ask Claude to check a deal, for example "Acme wants 40% off a $500k annual commit, check the margin". The plugin then:

1. Pulls the account's usage, what it pays now, and its event size from the PostHog warehouse. It uses the latest complete billing period, the period in progress as a run rate, and the average of the last three periods, and runs the check on each.
2. Reads today's contract rules from `contract-rules.json` in the internal <PrivateLink url="https://github.com/PostHog/deal-desk">PostHog/deal-desk</PrivateLink> repo, and today's list prices from [posthog.com/pricing.md](https://posthog.com/pricing.md).
3. Reads the cost cells it depends on from Finance's events pricing model in Google Sheets, and flags any cell that changed since the plugin's cost data was last updated.
4. Prices the deal under the contract rules, estimates the cost to serve it, and shows the margin against Finance's green line and floor.
5. Shows the margin at a range of discounts, at a smaller event size, and at a different retention period, because those are the levers Finance usually negotiates on.

If a live source can't be reached, the plugin uses its saved copy and says so in the output.

You can also ask it to review a list of existing accounts. It ranks them by margin, lowest first.

### Limits

- Costs are averages across all customers, so a very large or unusual account can cost more or less than the plugin shows.
- Logs has no cost yet, so any margin that includes logs revenue is too high.
- Top-ups, credit rollover and credit expiry aren't modelled.

The plugin's README and its output list the rest.

## Changing it

Where a change goes depends on what changed.

| What changed | Where to change it | New plugin version? |
| --- | --- | --- |
| A contract rule | `contract-rules.json` in <PrivateLink url="https://github.com/PostHog/deal-desk">PostHog/deal-desk</PrivateLink> and the [contract rules](/handbook/growth/sales/contract-rules) page, in the same PR | No. The plugin reads the file on every run. |
| List prices | Nothing. The plugin reads [posthog.com/pricing.md](https://posthog.com/pricing.md) on every run. | No |
| Cost data (a run says `COST DATA CHANGED`) | The plugin's `data/margin/` folder. The README says which cells feed which unit cost. | Yes |
| Anything else: the calculation, the warehouse query, the instructions | The plugin | Yes |

## Publishing a new version

There is one deal desk plugin, and only Matt publishes it. In November and December 2026 two people each uploaded their own copy and built versions in parallel. Both copies were turned on at once, nobody could tell which one a chat had used, and the changes had to be merged by hand. These steps stop that happening again.

1. **Start from the published version.** Download the current version from the <PrivateLink url="https://claude.ai/customize/plugins/id/plugin_01CHiDNyPFpVQ57HBV3mRfNV">plugin page</PrivateLink> and check that `version` in `.claude-plugin/plugin.json` matches the page. Don't build on a copy from your Downloads folder or an older chat.
2. **Say you're working on it.** Post in the deal desk thread with Matt before you start, so two changes don't run in parallel. If someone else is already changing it, wait for their version to be published and start from that one.
3. **Make the change and run the tests:** `python3 skills/posthog-deal-desk/tests/test_deal_check.py`. Add a test for anything new.
4. **Bump the version** in `.claude-plugin/plugin.json` and add a line to the version history in `README.md` that says what changed and why.
5. **Send the zip to Matt.** Matt uploads it as a new version of the same plugin and posts the new version number in the thread.
6. **Don't upload your own copy,** even to test. A second plugin with the same name loads next to the real one, and you can't tell which one ran. To try a change before it's published, ask Matt to publish it, or test the script locally with the command in step 3.

If you find an old copy in your own claude.ai account, check that everything in it is in the published version, then delete it.
