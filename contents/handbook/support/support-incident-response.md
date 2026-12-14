---
title: Support team incident response
sidebar: Handbook
showTitle: true
---

When things break, users need to know what's happening and feel supported. This page covers how the <SmallTeam slug="support">support team</SmallTeam> handles incidents, and how we stay aligned with [engineering](/handbook/engineering/operations/incidents), [marketing](/handbook/marketing/incident-comms), and [sales](/handbook/growth/sales/communications-templates-incidents).

## Raising an incident

Anyone can raise an incident, including <SmallTeam slug="support">support team</SmallTeam> members. When in doubt, raise one. It's better to declare something that turns out not to be an incident than to miss a real one.

Declaring an incident doesn't trigger any external notifications. It creates an incident channel and alerts the right people internally.

If you're seeing multiple tickets about the same issue, or if something seems seriously broken, type `/incident` in any Slack channel to declare one. See the [full guide on raising an incident](/handbook/engineering/operations/incidents#raising-an-incident).

Then raise your hand to watch it for support, or hand it over to someone else on the team.

## Your role during an incident

- If you suspect an incident, raise one with `/incident` in any Slack channel
- When an incident is declared, a workflow posts to #team-support asking for someone to raise their hand
- Whoever raises their hand owns watching that incident from a support perspective:
  - Monitor the incident channel for updates, and ensure the status page has clear messaging
  - Respond to new and existing tickets related to the incident, creating a standardized response as needed
  - Keep the team updated in #team-support with anything relevant
  - Hand over to the next timezone if the incident runs long
- Don't duplicate comms. Coordinate with the Comms Lead and TAMs/CSMs as needed

## When an incident is declared

When an incident is declared, our <PrivateLink url="https://app.incident.io/posthog/settings/workflows/01J90ZX25Z3TR822JJCDKD572S">incident.io workflow</PrivateLink> posts to #team-support and asks for someone from support to raise their hand and watch it. Everyone on the <SmallTeam slug="support">support team</SmallTeam> is responsible for making sure each incident has a Support Watcher during business hours.

Members of the <SmallTeam slug="support">support team</SmallTeam> aren't added to incident channels automatically. Watch #incidents to see what's open. When you raise your hand in #team-support, join the incident channel from the link in the workflow post.

When you join the incident channel, you'll be <PrivateLink url="https://app.incident.io/posthog/settings/workflows/01KBG1T8DHEFQXQQ0KJ1AVR002">automatically assigned</PrivateLink> the <PrivateLink url="https://app.incident.io/posthog/settings/incident-roles">Support Watcher role</PrivateLink> in incident.io. This shows the <SmallTeam slug="support">support team</SmallTeam> and the incident team who's watching for support.

If nobody from support joins the incident channel, the Incident Lead gets a <PrivateLink url="https://app.incident.io/posthog/settings/nudges/01KBG0YDAFEEHBW1PGNPJX09TC/edit">nudge</PrivateLink> to assign the Support Watcher role, with a note that support only watches incidents during business hours.

If you're online during your working hours, raise your hand on that thread. It's informal: whoever can, does. If nobody responds after a few minutes, volunteer, even if you're in the middle of something else.

**We don't have on-call support coverage.** You only raise your hand during your working hours. Outside them, tickets wait until support is back, or the @on-call-global engineer handles them.

Once you've raised your hand and joined the incident channel, you'll be assigned the Support Watcher role. You own:

- Following the incident channel and keeping up with status updates
- Ensuring the status page has clear, customer-friendly messaging about the impact
- Looking through existing tickets in the queue to see if any were opened because of this incident
- Creating a standardized response (if appropriate) for responding to customers about the incident
- Checking for new tickets coming into the support queue during the incident
- Passing along relevant updates or highlights to the rest of the <SmallTeam slug="support">support team</SmallTeam> in #team-support
- Understanding the user impact so the team can respond to tickets accurately

Your job isn't to fix the incident. Your job is to be the bridge between the incident response and the <SmallTeam slug="support">support team</SmallTeam>, and to make sure users opening tickets get accurate information.

## Using the status page

The status page is our source of truth during incidents. The Incident Lead keeps it updated. As the Support Watcher, make sure the messaging is clear and customer-friendly.

When it's updated, check that:
- The impact is described in terms customers will understand (not just "elevated errors" or technical jargon)
- The affected components are marked correctly
- Users can tell what's broken and how it affects them

If an update is too generic or unclear, work with the Incident Lead to improve it. You can also update it yourself with `/incident statuspage` (`/inc sp`) in the incident channel.

Good status page messaging:
> Feature flags are being returned but with 30-60 second delays instead of the usual <1 second response time. All other PostHog features are operating normally.

Unclear status page messaging:
> Elevated errors in the feature flags service.

Always link to the status page in ticket responses, so users can check it themselves rather than ask us every hour.

## Creating a standardized response for the incident

If the incident is likely to generate multiple support tickets (most incidents do), create a standardized response so the whole team can respond consistently.

The response should include:
- What we currently know about the incident
- The specific impact to users (what's broken, what's working, what's degraded)
- A link to the incident on our status page

Keep it simple and factual.

**If there's a Comms Lead assigned:**
- For major or security incidents, share the draft with them before you use it, so we say the same thing in every channel.
- For minor incidents, share it with them after you create it.

**If there's no Comms Lead assigned:**
Use your judgment to write a clear, factual standardized response. If you think the incident needs coordination with the <SmallTeam slug="developer-marketing" />, say so in the incident channel, but don't let that stop you replying to customers.

If the situation changes a lot, update the standardized response, and tell the Comms Lead if there is one.

When it's ready, tell the team in the incident's #team-support thread, so they use it.

### The customer FAQ

For major and security incidents, one standardized response isn't enough. Support, Sales, CS, and <SmallTeam slug="forward-deployed-engineering">FDE</SmallTeam> all write to customers, and without one source of wording people go off script. Start a customer FAQ on day one, for each incident or in the overview channel:

- Make it the only place these teams take wording from, and pin it in the customer-facing channels.
- Split it into **approved** and **pending** answers. Answer the obvious questions before each email goes out, then add the real ones as they come in.
- The Comms Lead reviews and approves new answers.

Start from this template:

```markdown
# [Incident name]: customer FAQ and approved wording

**Internal only.** Share the wording, never this doc or its links.
Owner: [name] · Last updated: [date]

## How to use this

- **Approved** answers are safe to send as written, or in your own words if the meaning stays the same.
- **Pending** answers aren't approved yet. Use the holding line until they are.
- Support owns these tickets. Don't escalate them to security. If a question isn't here, use the holding line and add it to Pending.
- Don't write your own answers. For the timeline and root cause, link the post-mortem.

Sources: [status page] · [post-mortem] · [security advisory] · [emails sent] · [comms plan]

## Approved: all incidents

### Holding line
> Our security team is still working on this, so we can't share the full details yet. I'll update you as soon as we can.

### "What happened?"
> We've published a full write-up here: [post-mortem link]. If you have questions it doesn't answer, let us know.

### "Why didn't you tell us sooner?"
> We waited until we'd closed every way in that we knew about before we announced it publicly, so we didn't put customers at further risk. You can read the full timeline here: [post-mortem link]

### "Am I affected?"
> We've emailed everyone we've identified as affected. If you haven't had an email from us, there's nothing you need to do. If that changes, we'll contact you directly.

- Never say "you weren't affected". "Not to our knowledge" is as far as we go.

### "How many people were affected?"
> [Figures from the post-mortem, word for word]

### Standard ending
> If we've emailed you, follow the steps in the email. If you have questions, email security@posthog.com.

## Approved: [incident number and name]

Emails sent: [broadcast links]

### "[Question]"
> [Approved answer]

- [What not to say, who approved it and when, an example ticket]

## Pending approval

### [Question]
- Asked in: [ticket or thread]
- Waiting on: [who]
```

When you write answers, stop at what we know. "We have no evidence that…" is fine. "We can rule it out" isn't, unless security confirms it.

## Handling incoming tickets during an incident

As the Support Watcher, you also watch the support queue. Check for tickets raised before the incident was declared, then keep watching for new ones.

Sort tickets by newest, so you spot incident tickets as they arrive.

Don't send generic "we're working on it" messages. Use the standardized response if you created one, or link to the status page, explain what we know about the impact, and give them a real timeline if we have one. If we don't have a timeline, say that too.

Example response:
> Hey - yes, we're seeing this too. There's an incident affecting feature flag requests right now. You can follow updates on our [status page](https://status.posthog.com), but the short version is that flags are returning but with higher latency than normal. The team is working on it and we'll update the status page as we know more. I'll be sure to let you know when it's resolved.

**Important:** Always tag incident-related tickets with `incident/[number]` (e.g. incident/123). This helps us track the user impact. Everyone on the <SmallTeam slug="support">support team</SmallTeam> does this, not only the Support Watcher.

This includes tickets sent to security@posthog.com. For large incidents, share the incident's ticket view in the overview channel on day one, so everyone can see the ticket load.

During a security incident, support owns the tickets sent to security@posthog.com and replies with a holding line, so the <SmallTeam slug="security">security team</SmallTeam> can focus on the fix.

If you see the same issue across several tickets, post in the incident channel, because support sometimes spots patterns before monitoring does. Share it in #team-support too.

## Creating proactive tickets

Sometimes we contact users before they contact us, for example if a specific org caused the incident or was badly affected. Engineering may ask us in #team-support to [create tickets for affected customers](/handbook/engineering/operations/incidents#when-a-customer-is-causing-an-incident).

Before you create them, check with the Incident Lead, and with the Comms Lead so we don't duplicate their comms.

## Keeping the team updated

As the person watching the incident, keep the rest of the <SmallTeam slug="support">support team</SmallTeam> informed in #team-support. Share:

- Major updates about what's happening
- Changes to the user impact
- Patterns you're seeing in tickets
- When the incident is resolved

Don't copy every update from the incident channel. Share what helps someone else answer a ticket about it accurately.

## Restrictions during an incident

If the incident team asks support or CS to stop doing something, such as impersonating users, they should say who lifts the restriction and post in #team-support when it's lifted. If they don't, ask. Without an all-clear, nobody knows if it still applies.

## Working with the Comms Lead

For an incident that needs external comms, the <SmallTeam slug="developer-marketing" /> appoints a [Comms Lead](/handbook/marketing/incident-comms). They own the external comms strategy. We don't.

As the Support Watcher, coordinate with the Comms Lead:
- On the wording of the standardized response (see [creating a standardized response](#creating-a-standardized-response-for-the-incident))
- When patterns in tickets could shape their messaging
- When you need help with a complex or sensitive customer reply
- When you update the standardized response, to tell them what changed

If you think we need external comms and there's no Comms Lead, ask in #team-marketing or tag @all-marketers in Slack.

## Coordinating with TAMs and CSMs

Enterprise customers often have dedicated TAMs (Technical Account Managers) or CSMs (Customer Success Managers) from the Sales/CS team. When these customers ask about an incident, in their Slack channels or in tickets, coordinate our response.

For minor incidents, we can usually reply ourselves, with the standardized response if there is one.

For major incidents, Sales/CS teams may want to handle communication with their customers directly. Check #group-cs-sales-support to see if they're coordinating a response plan. If you're unsure whether to respond to a particular customer:
- Check #group-cs-sales-support to see if there's discussion about the incident
- Message #group-cs-sales-support and ask if they'd prefer to handle the communication with this customer. Attach a private note to the ticket with a link to the conversation.
- If nobody responds and the customer is waiting, respond yourself. It's better than leaving them waiting

TAMs and CSMs work in specific timezones. If an enterprise customer writes while their TAM or CSM is offline or on holiday, answer them, and loop in the TAM or CSM as a heads-up.

## Handing over across timezones

If an incident is still going when you log off, hand over to the person with the most working hours ahead of them. This avoids multiple handovers.

Post in the original incident thread in #team-support with:
- Current status of the incident (what's broken, what's being done about it)
- Roughly how many support tickets we've seen related to it
- Key information the next person needs
- Anything you told users in tickets that the team should be consistent about

If you're on the US West Coast, write detailed notes, because nobody in the EU is online yet. Then they can pick it up when they start their day.

If you pick up an incident from an earlier timezone, read the notes, scan the incident channel for anything newer, and jump in. Raise your hand on the original #team-support workflow post if you haven't already.

## After an incident resolves

When the customer-facing impact is resolved:

- Find all incident-related tickets by filtering for the relevant `incident/xxx` tag in PostHog Support
- Tell those users that the incident is resolved
- Check if any docs or help content need updating. If you can ship a quick fix, do it now while it's fresh

Major incidents get a [post-mortem](/handbook/engineering/operations/post-mortems). Read it, and add support feedback to the post-mortem document or the incident channel, such as information we were missing, comms that didn't work, or patterns in tickets. Support sees the user impact first.
