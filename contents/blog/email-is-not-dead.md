---
title: The death of email is exaggerated
date: 2026-12-16
author:
  - ian-vanagas
featuredImage: >-
  https://res.cloudinary.com/dmukukwp6/image/upload/email_is_not_dead_3572f2834f.png
featuredImageType: full
tags:
  - Product engineers
  - Growth
crosspost:
  - Founders
  - Blog
---

Email is once again being declared dead. 

[WSJ reported](https://www.wsj.com/business/media/the-newsletter-bonanza-is-slowing-down-32a8ba0a) that "the newsletter bonanza is slowing down" due to Beehiiv missing revenue targets and Substack's growth slowing. The same article said "AI-powered agents and inbox summaries threaten to erode newsletter reading time and hurt click-through rates." 

[Jason Lemkin](https://www.saastr.com/agents-will-finally-kill-email-marketing-as-we-know-it/), [signull](https://x.com/signulll/status/2127145132570902816), and many others have said something similar. Basically, they don't read their email anymore; they just let agents do it for them. And this will kill email.

This isn't the first time email is being declared dead. It's happened in...

- 2021 due to [Apple email privacy changes](https://www.techradar.com/news/fears-grow-apples-new-mail-privacy-protection-could-kill-off-email-newsletters-for-good)
- 2014 due to [the rise of tools like Slack and Asana](https://www.theatlantic.com/technology/archive/2014/08/why-email-will-never-die/375973/) 
- 2009 due to [Facebook and Twitter](https://www.wsj.com/articles/SB10001424052970203803904574431151489408372)
- 2006 because [it was "for old people"](https://www.chronicle.com/article/e-mail-is-for-old-people/)

You might not expect us to come to email's defense, but we are and we'll explain.

## If email was dying, we would see it

1. Our user base of engineers are known to dislike email.
2. We [don't use email internally](/handbook/company/communication#email). Many at PostHog have zero emails sent. 
3. An increasing number of our users [barely use our UI](/blog/how-ai-changes-posthog). They're AI-pilled and interact with PostHog through agents, our [MCP server](/docs/model-context-protocol), and other AI tools instead. It's reasonable to expect these users to do something similar with email. 
4. We have a [Workflows product](/docs/workflows) that's all about sending emails, and it was one of our fastest growing products this quarter. Emails sent went up 113% in November compared to October. Demand for it is _not_ slowing down.

All of this sets us up with a lot of signals to tell if email is dying or not. Based on those signals, it's not. 

## We still rely on email because it works

Although we don't send any internal emails, it's still one of the most important channels we use to communicate with users (and potential users):

- We've roughly doubled the [emails we send](/newsletter/every-product-needs-email) since June, to 5.88M in November. And people actually find them useful – 42% were opened and 1.4% were clicked. That's roughly 2.5M more times people read about PostHog and 80K more visits.
- It reaches people who have gone quiet. 14,166 email clickers hadn't opened the app in the previous 30 days.
- It's not single team or flow either. 241 different workflows sent emails from teams like marketing, [error tracking](/docs/error-tracking), [data warehouse](/docs/data-warehouse), billing, and support. Emails are a part of a [product engineer's toolkit](/product-engineer/skills). 
- [build mode](/newsletter), our newsletter, remains a key channel for our content with its 85K subscribers. Posts got 1.42M views over the year. 

Email is one of the only direct communication channels products have with their customers. Social media and search require constant upkeep while being inconsistent and opaque. An algorithm or product change like AI summaries can take your reach away from you. Ads require paying all the time for access. Text messages are expensive and limited. Email remains special as an owned communication channel. 

## AI hasn't ruined email (yet)

What's new about the "death of email" this time around is the impact of AI and agents on email, and how they're taking over. As plausible as this sounds, we're not seeing it.

- People who used PostHog's MCP in November opened our emails **more**, not less: 46.9% vs 40.8% for everyone else. They also clicked more: 1.5% vs 1.4%.
- Actually, the more people used the MCP, the more they opened and clicked emails. Users with 100+ tool calls opened 48.2% of emails and clicked 1.7%.
- This is true for other tools too. Claude Code users opened 47.4%, Codex 49.1%, Cursor 48.4%, and [PostHog AI](/docs/posthog-ai) 46.9%. 
- Users who sign up via Claude have roughly the same open rate as “normal” signups (37% vs 36.7%). 
- At a broader level, as AI adoption has increased from 2025 to 2026, our [onboarding email](/blog/how-we-built-email-onboarding) open rate has stayed about the same (~40%). Beehiiv [said basically the same thing](https://www.linkedin.com/posts/tyler-denk_newsletters-are-dead-nobody-wants-to-share-7532991753931489280-InbV/). 
- AI is being used to create more emails. 42% of workflows created in November were created through our MCP server. 

A lot of this is likely just correlation with AI users and MCP users being more active than average, but if agents were taking over email, the correlation might be in the other direction. 

## Bad emails are dead, but they always have been

If any email is dead, it's _bad_ email. It's easy to report or unsubscribe from emails you don't want. There's spam regulations, one-click unsubscribes, and Gmail filters it into separate folders. AI agents aren't going to make a dramatic difference on this. 

But bad email isn't what you should be worrying about anyways. You should aspire write good emails people want to read. If you succeed, people (and agents) will keep reading them. They'll go out of their way to do it.

For example, no one subscribes to a newsletter because they think it is bad. No one is upset about an email that actually is helpful and funny. We know because we get [plenty](https://twitter.com/TheCapHimself/status/2113262014571381172) [of](https://www.linkedin.com/feed/update/urn:li:share:7490418833556586496/) [compliments](https://x.com/_ldsstudio/status/2127447577524068395) about ours. 

If AI and agents are accelerating anything, it's the death of bad email. To this I say: good riddance.

![Always have been](https://res.cloudinary.com/dmukukwp6/image/upload/w_2000,c_limit,q_auto,f_auto/bademails_1fc1fc0246.jpg)
