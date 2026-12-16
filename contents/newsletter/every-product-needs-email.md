---
title: Every product needs email
date: 2026-12-07
author:
  - ian-vanagas
featuredImage: >-
  https://res.cloudinary.com/dmukukwp6/image/upload/steal_these_emails_website_12c7b0f989.png
featuredImageType: full
tags:
  - Product engineers
  - Growth
crosspost:
  - Founders
  - Blog
seo:
  metaTitle: Every product needs email
  metaDescription: >-
    The three types of emails every product needs – onboarding, behavioral, and
    announcements – and how we write them at PostHog, with real performance data.
---

Most developers underestimate email, but you shouldn’t because email is:

1. A direct channel to communicate with users, which is especially important as they do more through agents.[^1]

2. Just as much a part of a product’s experience as any other bit of UI (and just as easy to build).

We sent ~5.5M product emails in the last 30 days. 44% of them were opened and 1.7% got clicks. That’s 1.8M more people reading about PostHog and 70K more visits.

To help you achieve the same, here are three types of emails every product should include and how we use them at PostHog.

## Email 1: Onboarding

Sometimes users don’t reach all the way to the “aha moment”, aka [activation](/newsletter/wtf-is-activation), during onboarding.

Onboarding emails are a way to follow up and encourage users towards it. Someone clicks “sign up,” you trigger a [workflow](/workflows) that sends a series of emails with delays and checks in-between.

Onboarding emails also help with expanding usage. A user might activate one product, but not others. Onboarding emails at PostHog have [long had the goal of helping with this](/blog/how-we-built-email-onboarding), and they work too: people who click are roughly twice as likely to start using a second product within two weeks (8.7% vs 3.7%).

### Writing great onboarding emails

#### 1. They don’t need to start complicated

The first email in our flow literally just encourages people to install PostHog (if they haven’t yet).

![First onboarding email asking users to install PostHog with the wizard](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/every_product_needs_email_onboarding_install_a4b7304c03.png)

#### 2. The first email shouldn’t come right away

Our flow waits an hour. This is because getting an email as soon as you sign up is not what you need. If you’re in the middle of signing up, it doesn’t get in the way. If you drift off, it’s a reminder.

#### 3. Check that users succeeded with the first step first

Only then continue to activate users into the next most important part of your product. For us, this looks like:

1. Have they ingested data?

2. Have they used [PostHog AI](/ai) or the [MCP](/mcp)?

3. Are they using 2+ products? (use case emails by role until they are)

4. Have they invited a teammate?

5. Are they an admin with data who hasn’t added a card?

#### 4. Make sure your data is up-to-date

Delayed or inconsistent data leads to users getting the wrong emails. For example, we sent install reminders to users who already installed before we moved to [PostHog Workflows](/workflows). Our old email platform relied on occasional data syncs that were unreliable due to the amount of data we sent. Mapping our data to theirs also kept breaking, but having our data and emails in the same place solved these problems.

#### 5. Make emails push towards actions that predict retention and paying (or whatever you care about)

For example, we push the MCP or PostHog AI because users who use them in the first 14 days are 3x more likely to adopt 2+ products by day 60 and 1.5x more likely to go paid.

#### 6. Keep the actual emails simple

Use your own voice. We do memes and self-deprecating jokes about email. Teach, don’t sell. Use the good bits of other onboarding emails you’ve got as inspiration. Don’t experiment with headlines or body copy yet.

![A generic selling email next to a PostHog email that teaches](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/every_product_needs_email_selling_vs_teaching_230a130199.png)

<NewsletterForm />

## Email 2: Behavioral

Onboarding emails progressively activate users into your product. Behavioral emails do the next best thing: help them avoid disaster.

Every product has many wrong ways to use it. If you can find and capture the events before they happen, you can send emails to try and prevent them.

For example, people hate surprise bills. We hate them too, and we often [refund them if they happen](/side-project-insurance). Better, we use behavioral emails to try to prevent them from happening. Ones like:

- You’re at 80% of your [product] billing limit
- You’ve used 80% of your free allowance
- There’s an issue with your billing limit
- We’ve detected a spike in your usage

![Behavioral email warning that a user has used 80% of their free allowance](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/every_product_needs_email_free_allowance_42ad287a87.png)

Users can also use the product in the "wrong" way and behavioral emails can nudge them towards the "right" way. For example, after someone creates a workflow manually, they get an email encouraging them to try the MCP next time instead.

![Behavioral email nudging users who built a workflow manually to use PostHog AI or the MCP instead](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/every_product_needs_email_hard_way_def0c520ab.png)

### Writing great behavioral emails

#### 1. Trigger emails when behavior change is needed

Too many are sent without good reason. Things like congratulating you for completing a task are worthless and encourage users to ignore future emails. Use [user interviews](/newsletter/user-interviews) and [session replays](/session-replay) to find pitfalls, instrument an event before they happen, and trigger a behavioral email on this event.

#### 2. Make copy specific

It should connect to the trigger. For example:

- The first line says what happened like “Your usage jumped. Here’s where to look.”
- Personalize with related data like a summary of which products spiked and by what percent.
- End with a specific solution like “look at your usage dashboard.”

#### 3. Avoid fake personalization

Automatically adding someone’s first name to an email is fine, but pretending you are best friends is not. We also experimented and found tailored emails converted the same as generic ones for MCP users. The right content at the right time matters more than adjusting the copy to be perfectly personalized.

#### 4. Set messaging limits

They ensure emails help, not hurt, your overall product experience. The idea that “all emails are spam” comes from missing this. We recommend:

1. Project-wide [frequency caps](/docs/workflows/sending-rules#frequency-cap), meaning each person can get at most one marketing email every 2 days.

2. Workflow limits, so the same person cannot get the same behavioral emails multiple times.

3. Avoiding sending behavioral emails during onboarding as they can be especially overwhelming for new users.

#### 5. Don’t worry too much about the stats

Number sent, open rate, and clicks can lie. While researching, my agents found a bunch of “clicks” on emails were from scanners for example. Email stats don’t capture the brand and product impact that’s more important anyways.

## Email 3: Announcements

Announcements are what most people think of when they think of emails: you have a new feature so you email users telling them about it.

They’re a type of email we send a lot, nearly 1.9 million in the last month.

This doesn’t mean we spam them whenever possible though. The average person only got two. This restraint matters because developers are allergic to marketing. Sending too many will cause them to unsubscribe, or worse, hurt your brand. You need to find a balance.

### Writing great announcement emails

#### 1. Start with alpha and beta announcements

Our engineers send these all the time to small groups of users and get much higher engagement and reply rate than the average email. They basically say:

1. What the feature is

2. How to get started

3. Limitations (since it’s early)

4. Please give us feedback

![Alpha announcement email for the Autoresearch preview](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/every_product_needs_email_alpha_announcement_bd3b0ba66c.png)
<Caption>An alpha announcement from our engineer Andy</Caption>

#### 2. Make your audience narrow (like beta users)

This means your email can be more specific and even personalized. For example, our MCP analytics announcement:

- Was titled “MCP analytics is moving out of beta” with the subtitle “Your bill won’t change though.” These are the two things users really care about.
- Included a recap of their org’s MCP server activity like tool calls, biggest day, and most called tool.
- Performed nearly twice as well as a general self-driving announcement at the same time (2.3% vs 1.2% clickthrough).

#### 3. Create guidelines on what launches get announcement emails

We [release dozens of features per week](/changelog), only a very small number of launches actually get announcements. We split them into four tiers to decide which get emails:

1. Tier 1, new product: Gets an email announcement, “or multiple, if you want to segment users and personalize your message”.

2. Tier 2, major change: “A noticeable impact on the experience of most users, or require specific action from affected users”. Also gets an email. Examples are the surveys beta and the analytics pricing change.

3. Tier 3, medium change: Affects some users and needs no action from them. It goes into the changelog email, not its own send.

4. Tier 4, minor change: Gets a changelog note only.

![Self-driving is out of beta announcement email](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/every_product_needs_email_tier1_announcement_1ac1d52f4b.png)
<Caption>An example of a tier 1 new product announcement</Caption>

#### 4. Use templates

As you can see from the two emails above, quality can vary dramatically, especially when non-designers are doing them. [Templates](/docs/workflows/email/library) go a long way in maintaining brand consistency.

#### 5. Split subscription topics

We have [different lists](/docs/workflows/sending-rules#opt-outs) for marketing, product announcements, and newsletters. Users can then unsubscribe from the ones they don’t want without unsubscribing from everything. They get fewer unwanted emails while you keep the ability to reach them.

<NewsletterForm />

[^1]: Doesn’t AI make email irrelevant? Our data doesn’t show that yet. The open rate for our onboarding email remains the same (~40%) throughout 2025 and 2026. Users who sign up via Claude have roughly the same open rate as “normal” signups (37% vs 36.7%). We’re monitoring the situation, but not worrying yet.
