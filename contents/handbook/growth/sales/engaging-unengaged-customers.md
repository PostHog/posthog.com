---
title: Engaging unengaged customers
sidebar: Handbook
showTitle: true
---

Some customers never reply. They pay, they ship, and they self-serve happily without us. That is fine until something goes wrong, a bill spikes, a champion leaves, or a renewal comes up, and we have no relationship to lean on.

This page is for everyone who talks to customers, whether you are a CSM, a TAM, an AE, or on onboarding. It picks up where [Getting people to talk to you](/handbook/growth/sales/getting-people-to-talk-to-you) leaves off. Start there. Come here when the usual openers have not worked.

The idea behind everything below is simple. Every touch should give the customer something useful even if they never reply. If they get value from your messages without answering, you have still done your job, and you have earned the reply for when they need you.

## Start with the usual hooks

Most first contact works best when it is tied to something real in the account.

- **Introduce yourself with a reason.** Open with something about their account, not about you.
- **Flag strange behavior.** A sudden drop in events often means a broken deploy or a lost SDK call. A big spike often means a bug, a bot, or a new feature sending more than they meant to. Either way, they want to know.
- **Save them money by fixing their setup.** Junk events, duplicate tracking, and replay on pages nobody watches are all easy wins.
- **Save them money with a commitment.** Prepaid credits come with a discount. This works better as a follow-up than as an opener.

If they reply, great. If they don't after a couple of tries, keep going with the ideas below.

## When they still don't engage

### Time your message to what they are doing

A message about something they shipped yesterday gets read. A message about nothing in particular does not.

Bookwatch watches the public web for every account in your book (product launches, pricing changes, funding, hiring, news, and changelogs) and sends you a daily digest in Slack. To set it up, ask your PostHog agent in project 2 to run the `cs-bookwatch-setup` skill.

Use what it finds to send a short, timely note that connects their news to something PostHog does for them.

> Congrats on launching [feature] this week. If you want to see how people are using it, here's a funnel from first use to [outcome] built on the events you already send. [link]

### Point out what their own analysis is missing

Customers already tell us what they care about through the insights, funnels, and dashboards they build. Use that.

Blindspot crawls a customer's public site, checks which events their PostHog setup actually sends, and compares that with what their funnels need. It lists the steps they can't measure today, the exact event that would fill each one, and a one-click link to the funnel they could have once it lands. Run the `blindspot` skill in Claude Code for a scan. Set up `cs-blindspot-watch-setup` to get notified when they add new insights or events, so you can follow up when their tracking changes.

> Your signup funnel goes from landing page to account created, but there's no event for the pricing page or plan selected, so you can't see where people drop before checkout. Adding `plan_selected` with the plan name would fill that gap. Here's the funnel you'd get once it's in. [link]

This works because it is about their goal, not ours, and it is specific enough to act on without a call.

### Lead with something that is broken

Broken things get the fastest replies. Before every outreach, check for:

- Batch exports or data warehouse syncs that are failing.
- Billing limits that are about to cut off data mid-month.
- Queries or API calls that keep failing.
- Outdated SDK versions, or SDKs missing features they would use.
- Deprecations and migrations that affect them, with the date and what they need to do.

Lead with the problem and the fix, not with a request to meet.

### Reach the person who cares about the bill

Engineers who chose PostHog may not care what it costs. Someone in finance, procurement, or operations usually does, and they may not use PostHog at all.

Find them through the billing contact on the account, whoever signed the last order form, or LinkedIn. Send them a short note with a real number, for example how much they could save each month by cleaning up unused events, or what a prepaid credit discount would come to at their current spend. Then ask them to introduce you to the people who run PostHog day to day who could help with implementation fixes, etc.

Keep it additive. The message is "here is money you could keep", never "your engineers set this up wrong."

### Reach the people who read the data

The engineers who installed PostHog are often not the people who use it most. PMs, marketers, founders, and analysts who open dashboards every week are better contacts, and they are more likely to want help.

Look at who views dashboards and insights most often, then send one of them a specific improvement to a dashboard they already use, like a breakdown that would answer the question it is built around, or a filter that removes internal traffic.

### Send the work, not the offer

"Want to hop on a call?" asks them for time. A finished piece of work gives them something.

- A funnel or insight spec with a one-click link to create it.
- A short Loom walking through something you found in their data.
- A savings breakdown by product with the change behind each number.

Build it in their project when it can't harm anything. An insight, dashboard, or notebook changes nothing for the customer and takes one click to delete, and a finished insight they can open beats instructions for building it. Anything that changes their data, tracking, billing, or what their users see still needs their go-ahead.

### Use dates they already care about

Some dates matter to the customer whether or not they talk to you. Credits running out, a renewal coming up, a billing limit about to hit, or a product trial ending. Reach out a few weeks ahead with what will happen and what they can do about it.

### Practice unreasonable hospitality

The touches above are useful. This one is memorable. Unreasonable hospitality means doing something for a customer that no reasonable person would expect from their account manager, because you noticed something about them as a person.

One of our account managers had been working on an annual deal for months. On a call she noticed her champion had three books from the same series on the shelf behind him, so she ordered him the fourth. Nobody expects their account manager to buy them a book, much less notice which one they need next. That kind of gesture gets noticed.

It works because it is specific to them. A generic gift is marketing. A gift that shows you were paying attention is a relationship. Some ideas to get you started:

- **Notice what's around them.** Books on a shelf, a team jersey, a dog that walks through every call, a guitar on the wall. Send the next book, a toy for the dog, or tickets to the game.
- **Feed the office.** Send cakes, donuts, or lunch to their office on launch day, after a big release, or for no reason at all. A box of donuts with a hedgehog on it gets the whole team asking who sent it.
- **Bribe them, openly.** Offer a [merch code](/handbook/company/merch-store#customers) in exchange for a 15-minute chat, and say it like the joke it is. People reply to a message that makes them smile.
- **Celebrate their wins.** A funding round, a launch, a big hire, or a year on PostHog is a reason to send something, a handwritten card, or a shout-out on social.
- **Welcome their new people.** When someone new joins their team, send them merch on their first week.
- **Be their customer.** Sign up for their product, give real feedback, upvote their launch, or leave them a review.
- **Make introductions.** Connect them with someone who could become their customer, partner, or hire. Few things build goodwill faster than helping their business grow.
- **Show up.** If you are in their city, offer coffee, or invite them to a [cohort dinner](/handbook/customer-success/cohort-dinners) with other founders or engineers nearby.

Keep gifts modest and personal, follow our [spending money](/handbook/people/spending-money) guidance, and check whether the customer's company has gift rules (public sector and some large companies do). Creativity counts for more than cost.

### Last resort, ask for help from higher up

At PostHog, the person closest to the customer drives the relationship. Only bring in someone senior when everything above has failed on a large account. A short note from a PostHog exec to theirs can sometimes open a door you can't. Keep it to one or two lines about their business, and make sure you are copied so you can take it from there.

## Keep a rhythm, and know when to stop

- **Change the person, the channel, and the angle.** Don't send the same kind of message to the same person three times. Try a new contact, Slack instead of email, or a different hook.
- **Log what you sent.** Never send the same finding twice. Blindspot keeps a log of its scans for this.
- **Space it out.** A useful message every few weeks is plenty. More than that turns into noise.
- **It's fine if they never reply.** If usage is healthy and they keep getting value, a quiet account is not a failing account. Keep Bookwatch and Blindspot watching, and reach out when something real comes up.

## What not to do

- Don't send generic check-ins "to see how things are going."
- Don't mention specific settings or pages you saw them change in their account unless you've already discussed it with them. It can feel like we are watching them.
- Don't send group emails. Message people one at a time.
- Don't use clickbait or invent urgency. If there is no real reason to write, wait until there is.
