---
title: Staying sharp
sidebar: Handbook
showTitle: true
---

Customers should cognitively surrender to agents. We should not.

Our customers are right to let their agents do the work; that's the product we're selling them. Our job is different. The reason a customer takes a call with us is that we understand PostHog and their problem well enough to answer when they put us on the spot. Every quarter, more of our output comes from agents, and if we're not deliberate about it, that understanding atrophies. Then one day a customer asks "why did it do that?" and we don't know.

This page is about protecting the friction that builds mastery. Deliberate practice is when your brain hurts. The tools remove that by default, so we put it back on purpose.

## The bar: the whiteboard test

Before anything an agent produced goes to a customer, you should be able to explain it on a whiteboard without the agent: what it does, what it touches, what the blast radius is if it's wrong, and what the trade-off was against the other way of doing it. If you can't, it isn't ready, and neither are you. Read it until you can, or don't send it.

This is the same bar we hold candidates to in interviews, so it shouldn't be a surprise to anyone who got hired.

## Practices

Pick the ones that work for you, but pick some. The point is that you can feel the difference between work you understood and work you forwarded.

### Learn Socratically, anchored in the docs

When you're learning a product area, don't ask the agent to explain it. Ask it to question you. Open the docs page, tell the agent "ask me questions about this until I can explain it back to you, and tell me where I'm wrong", and work through it. The agent is a tutor with the docs open, not a search engine. Luke's version: explain the topic back to Claude and have it correct you.

### Write before you prompt

Handwrite the agenda before the customer call. Write your hypothesis about an account before you ask the agent to investigate it. Write the recommendation in your own words before you ask for the prompt that goes with it. The agent then checks and extends your thinking instead of replacing it. If the agent's answer surprises you, that's the moment to learn, not to copy.

### Take the long way on purpose, sometimes

Once a week, do one investigation by hand that you could have delegated: write the HogQL, read the session replay, trace the flag evaluation. Not because it's faster (it isn't) but because it's the only way to keep your intuition for what "normal" looks like in a project. You'll catch the agent's mistakes faster for the rest of the week.

### Quiz yourself on the week

The `cs-weekly-recap-quiz` skill in the team skills store pulls your week (Slack messages you sent in customer channels, support tickets you touched, call transcripts) and writes 6–8 questions on the PostHog mechanics you had to learn on the fly. You answer in a markdown file and it grades you in place; the ones you miss come back the next week. Run it on Friday. The questions you get wrong are the things you forwarded without understanding.

### Demo one thing you learned

Sprint planning has a slot for it: one person, one thing they learned the hard way last week, two minutes, live. This started as an experiment in Q4 and we're keeping it. Use the format Steven suggested so it's actionable: what happened, what I thought, what was true, what I'd do differently. A weekly learnings thread in Slack (Veronika's Friday thread is the model) catches the ones that didn't fit in the meeting.

### Explain it to a teammate

The best test of whether you understand a feature is explaining it to someone who does. In account review or a 1:1, take five minutes to explain a product area or a customer's setup to a teammate and ask them to poke holes. Take the feedback. Do this before you're the SME on it, not after.

### Treat SME as a mindset, not an assignment

The [SME program](/handbook/growth/sales/product-enablement) assigns depth on specific products. The mindset applies to everything you touch: the goal is engineer-level confidence in whatever you're recommending, so that a customer's engineer can't tell the difference on the call.

## Red flags

You're sliding when:

- You can't say what the agent changed in a customer's project, only that it "set it up".
- A customer asks a follow-up question and your first move is to ask the agent.
- You've sent the same agent-written recommendation to three customers without editing it.
- There's a dashboard or insight with your name on it that you couldn't rebuild.
- You stop reading the docs because the agent reads them for you.

None of these are failures on their own. All of them together are how skills atrophy quietly.

## For team leads

Ask in 1:1s, at least monthly:

- What did you learn the hard way this week?
- Pick an account. Explain its setup to me without opening anything.
- What's the last thing an agent got wrong for you, and how did you catch it?
- Which product area are you least confident on right now? What's the plan?

In account review, call on people without warning to explain a recommendation they shipped. Keep it kind, keep it short, do it every time. The point isn't to catch people out; it's that everyone knows they might be asked, so they read what they send.

## Related reading

- [How we set up our agents](/handbook/customer-success/how-we-set-up-our-agents)
- [Product enablement and the SME program](/handbook/growth/sales/product-enablement)
- [Using AI to analyze customer issues](/handbook/customer-success/using-ai-to-analyze-customer-issues)
- [Enabling your customers' agents](/handbook/growth/sales/enabling-customer-agents), the customer-side version of this
