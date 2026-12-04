---
title: Which website changes need approval?
---

The <SmallTeam slug="website">website team</SmallTeam> is unusual in that ~60% of the PRs we merge are authored by people outside the team - and that's excluding Docs, Blog, and the Handbook. We try hard to balance shipping our own stuff with not blocking others who also rely on the website to do their job. We have set up some light guardrails because we tend to see AI-generated PRs that are either 'wrong' (not enough context to prompt correctly; LLMs just not great yet at the frontend design-y stuff), or fine but very low impact yet take time to review.

You can open a PR for any change to the website. What changes is who needs to approve it before it merges.

- Adding or changing content? Open a PR - normal review applies
- Anything else, including bugs? Open a PR, but a member of the website team must approve it before it's merged

Specific examples below. These are not exhaustive, so don't get hung up on exact wording - ask us if you're not sure!

## Content changes: open a PR

- Writing or editing a blog post, doc, handbook page, tutorial, customer story, or newsletter.
- Rewriting the copy on an existing page, including product and marketing pages.
- Page details like the title, tags, featured image, or SEO description.
- Adding the page you just wrote to the sidebar.
- Adding a redirect when you move a page you own.
- Adding a customer story, a customer quote, or a row to a comparison table.

See [Developing the website](/handbook/engineering/posthog-com/developing-the-website) for the mechanics and the [style guide](/handbook/content/posthog-style-guide) for how to write it.

## Everything else: get website team approval

These changes need approval from a member of the <SmallTeam slug="website">website team</SmallTeam> before they're merged:

- Any size change that affects the Home or Pricing pages - these are our two most important pages by a long, long way and we very carefully watch metrics there.
- Creating or restructuring an existing page that is linked to from the main nav.
- Anything visual that affects multiple pages. Layout, spacing, sizes, colors, where things sit on the page.
- Anything about how the site behaves. Buttons, menus, dropdowns, windows, forms, search, navigation.
- Bug fixes. The right fix is often not the obvious one LLMs go for (and sometimes there isn't a problem to fix), so we want to check it.
- Removing or hiding a feature that's already live on the site.

Tag the website team for review and don't merge until one of us has approved. The volume of website PRs is well past what the team can review quickly, most of them are AI-generated, and when one gets merged that isn't quite right, it comes back to us later as something to fix. Small, well-described PRs with screenshots get approved fastest.

If you're not sure whether your change needs approval, or you want to check an idea before you build it, ask in <PrivateLink url="https://posthog.slack.com/archives/C01V9AT7DK4">#team-website</PrivateLink>.

## If something's broken

Post in <PrivateLink url="https://posthog.slack.com/archives/C01V9AT7DK4">#team-website</PrivateLink>. A broken pricing page shouldn't wait for review.

## Contributing from outside PostHog

Same rules, and thanks for the help! Content PRs are welcome and we'll review them. For anything else, a member of the website team needs to approve your PR before it's merged.
