---
title: "AI observability vs evals: Why you need both (with real examples)"
date: 2026-12-01
author:
  - sara-verdi
featuredImage: >-
  https://res.cloudinary.com/dmukukwp6/image/upload/ai_observability_vs_evals_what_s_the_difference_d39feb55a4.png
featuredImageType: full
ogImage: generated
tags:
  - Product engineers
  - AI observability
  - AI evals
seo:
    metaTitle: "AI observability vs evals: what's the difference?"
    metaDescription: "AI observability shows what your AI did. Evals show whether it did it well. Here's how to use both, with real examples from PostHog's own AI agents."
crosspost:
  - Blog
---

Your AI support chatbot has great uptime, fast responses, and zero errors. It also just told someone their package is in Ohio when the package is on their doorstep. Yikes.

That's the awkward thing about AI features. Simply knowing your AI-powered feature or agent is working doesn't tell you that it’s working well. Your dashboards can look perfectly healthy while the model confidently gets things wrong. And you won't find out until a user does.

This happens to us, too. [Vincent Ge has the receipts](/blog/optimizing-agent-cost), but on one particularly memorable (and expensive) run, the PostHog [Wizard](/docs/ai-engineering/ai-wizard), our AI agent that sets up PostHog in your codebase, called in five helper agents and lost touch with two of them. The whole run took about 15 minutes. The actual work, installing the package and making the edits, took about three. If your only check was "did the code get updated?", you'd have given that run a pass.

That's why you need both AI observability and evals. They often look at the same data, but they answer very different questions. In this post, we'll cover what each one tells you, and how to use them together in PostHog.

## What does AI observability actually tell you?

Regular observability tells you your service is up, how long requests take, and when something throws an error. AI observability goes a level deeper into the AI part of the request, like which model it called, which tools it used, what went in and out, and how long and how much each step cost. It's super useful for when you know something's wrong but you don't know where.

![Observability loop](https://res.cloudinary.com/dmukukwp6/image/upload/AI_observability_loop_1x_232b5acf02.png)

Say users start complaining that your support chatbot feels slow. Your service metrics look fine, so you open PostHog's [AI Observability](/docs/ai-observability) and sort the chatbot's [traces](/docs/ai-observability/traces) by latency. The slowest ones all look the same: someone asks "Where's my order?" and waits ten seconds for "It shipped yesterday." That's a slow answer to a very easy question.

Open one of those traces and the waterfall tells you why. The order lookup, which shows up as its own [span](/docs/ai-observability/spans), took nine seconds. The model spent the remaining second writing the reply. Even a model that answered instantly would leave your customer staring at a typing indicator for nine seconds. Now you have somewhere specific to start digging. 

No matter what tipped you off (slow replies, a surprising bill, a spike in support tickets), the move is the same: find the outliers, then read them. That's how we tracked down the Wizard's most expensive habits. AI Observability showed we were spending about $6.67 on inference for every Wizard user, so Vincent plotted every run's cost against how many turns it took. Most runs sat in a tight cluster. Reading the outliers turn by turn explained the rest:

- **The wrap-up step was doing busywork.** The Wizard's last step builds dashboards and a summary from a file the agent has already written. It still averaged about $1.47 and two and a half minutes, because the agent kept re-reading the codebase to double-check that file.
- **Helpers wandered off.** Runs like the one above spent most of their time waiting on helper agents that never came back.

Traces do have blind spots, though. You can only see what you record. If you log a helper agent when it returns, the helpers that never return leave nothing behind. Plenty of teams also turn on privacy mode, which keeps cost, latency, and token counts but drops prompts and outputs. 

You'll know a run was slow and expensive without being able to read what the model said. And sometimes there's no trace at all. For a long time, we didn't capture full Wizard traces, for privacy reasons.

That's one more reason you need [evals](/docs/ai-evals): they let you recreate the problem on inputs you control.

## Okay, but did your fix actually work?

That's a question for evals. Evals are repeatable tests that check whether your AI’s answers are actually right. An eval runs your AI agent or feature against a set of example inputs and scores each response against what you expected it to say.

![Evaluation loop](https://res.cloudinary.com/dmukukwp6/image/upload/AI_evaluation_loop_1x_53c476e869.png)

Back to the slow chatbot. Let's say you fix that nine-second lookup by caching order statuses. Replies now take a second… which is great news right up until the bot tells someone to stay home for a delivery that's been sitting on their porch since this morning.

Here's what an [offline eval](/docs/ai-evals/offline-evals) for that change might look like:

- **Test cases.** Pick a handful of orders whose status just changed, from "in transit" to "delivered" or "out for delivery" to "delayed." Each case pairs the customer's question with the latest order record as the expected answer. You can save them in a dataset so every run uses the same cases.
- **Correctness, scored by an LLM judge.** The bot won't say "delivered" word for word. It might say "it was dropped off at 2:14pm" or "it's on your porch," so matching exact text would fail correct answers. Instead, you can give a judge model the reply and the order record and ask one yes/no question: does this reply give the customer the current status? Then, have it explain its reasoning, so you can check its calls when a score drops.
- **Speed, scored by code.** This one needs no judgment. Did the reply come back in under two seconds? A few lines of code can check the response time against your limit.
- **A comparison.** Run the cases in CI before and after the caching change, then compare the two runs in Experiments with the old one as the baseline. If speed went up and correctness went down, the cache is serving stale statuses.

Correctness and speed are each an item scorer. They grade every test case on its own. You can [combine them into one score per case](/docs/ai-evals/scorers#combine-scores-with-a-composite-scorer), or give the whole run an [experiment score](/docs/ai-evals/scorers#score-a-whole-experiment) to compare versions at a glance. Just don't stop at the headline number. A cache that makes replies ten times faster can keep the overall score steady while correctness slips. When a score moves, it's important to open the run and see which check moved it.

That's an example of a turn-by-turn check, which suits a chatbot. For an agent like the Wizard, one right answer isn't enough. Its eval has to look at the whole run: did it finish the job, how many steps and tool calls did it take, and what did it cost? You should run it several times, too. Why? Because an agent that takes a different path every time can still pass once by pure luck.

A whole-run check also has to be stricter than "did every step pass?" For example, when one of the Wizard's task agents couldn't finish a step, it reported [`not needed`](https://github.com/PostHog/wizard/pull/1195). So an agent that asked the user for a credential and never got one looked exactly like an agent that found nothing to connect. A pass/fail check would score both as fine. But the step that connects data sources almost always applies, so `not needed` was usually a failure in disguise. 

We added a `not_needed_reason` property so the two cases no longer look the same. As with the run from the start of this post, the real test is whether the user walked away with what they came for.

## Why you need both AI observability and evals 🤝

AI observability always works on production, whereas evals work on both sides of a launch. Offline evals test a change before it ships, and online evals score live traffic after. That's why treating them as two stages, evals before launch and observability after, misses half the picture. Once you're live, both are looking at the same requests, and they work as a concurrent loop. Here's how they split the work on our own AI products at PostHog:

| What you're checking | Observability shows you... | Evals let you... |
| --- | --- | --- |
| Cost | What runs actually cost, and how widely that varies | Rerun the same cases after a change to see whether it actually costs less |
| Success rate | How often real runs succeed or fail | Reproduce a failure and iterate on it until it's fixed |
| Tool calls | How many tool calls agents make in production | Refine whether they're calling the right tools, correctly |
| Coverage | The edge cases your tests never thought of | Make sure the basics still work after every change |

> “You need evals for sanity and traces to find the edge cases your evals miss. Humans in production are unpredictable, and agents are only slightly better." – Vincent Ge, Wizard & Docs team

Here's what that loop looks like in PostHog, using the stale order status as the example:

1. **Find the failure in your traces.** You spot a trace where the chatbot says "in transit" for an order that was delivered an hour ago.
2. **Save it as a test case.** Add that trace to a dataset and write down what the right answer was.
3. **Make the next version prove it.** Run the dataset as an offline eval in CI, so any change to the prompt, model, or caching has to pass it before it ships.
4. **Watch for it in production.** Set up an online eval that scores a sample of live conversations for the same mistake. When it flags one, that trace goes into the dataset too.
5. **Keep reading traces.** Including the passing ones, to find the failure that belongs in the next eval.

Step five is the one people often skip, so our PostHog AI team straight up puts it on the calendar. In a regular [Traces Hour](/blog/8-learnings-from-1-year-of-agents-posthog-ai), engineers analyze LLM traces from production together. What's their takeaway after a year of building agents? Evals are most useful when they come out of investigations like these.

## Which traces should you read?

You can't read them all, so start where problems cluster:

- **Outliers.** The slowest, most expensive, or longest runs. That's how we found the Wizard's wrap-up busywork.
- **Errors.** Failed tool calls, timeouts, and retries.
- **Unhappy users.** Conversations where someone rephrased the same question, gave a thumbs-down, gave up halfway, or opened a support ticket afterward.
- **Eval flags.** Anything your online evals scored low.
- **A few random passing ones.** "Passing" only means it passed the checks you thought to write.

## What counts as a win?

AI observability tells you what your AI feature or agent did. Evals tell you whether it should have done it. Traces find the weird stuff, evals make sure the weird stuff doesn't come back, and product data tells you whether anyone noticed you fixed it.

That last part is easy to lose track of, because it's tempting to optimize the number in front of you. We tried giving each Wizard step a fresh start instead of one long conversation. Input tokens dropped 89%, which looked like a big win. But total cost went up about 11% and runs got 21% slower, because writing to the prompt cache costs far more than reading from it. If we'd only tracked tokens, we'd have shipped a regression.

Your chatbot works the same way. The win isn't a higher correctness score. A win looks like fewer customers filing a support ticket to figure out where their package actually is (hopefully not Ohio)