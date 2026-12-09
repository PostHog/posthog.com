---
title: Paid ads
sidebar: Handbook
showTitle: true
---

Paid ads sit with the <SmallTeam slug="demand-gen" />. They have two jobs: capture demand that already exists and introduce PostHog to people our brand and content do not reach on their own.

We're putting more weight behind awareness: getting useful, distinctive work in front of more product engineers who don't already know us. Search still matters because it helps people who are already looking for a tool find us.

Ads are expensive, so we typically only advertise individual tools once they are generally available, have pricing, and have a feature set broadly on par with the main competitors.

Unlike most demand gen teams, we do not optimize for demo bookings. PostHog is self-serve, so our ads should help someone understand the product and start using it without talking to sales. We're very much a PLG company and are proud of it. However, we may add some ABM ad efforts in the future.

## How we run paid campaigns

Every meaningful campaign should move through the same loop:

- **Propose:** Pick one primary objective: awareness or demand capture. Define the audience, problem, hypothesis, budget cap, creative, landing page if needed, success metric, and what we won't be able to measure.
- **Launch:** Use consistent campaign names and unique UTMs, QA the PostHog events and CDP destinations, confirm the budget cap, and set a decision date before spending.
- **Evaluate:** Check delivery and tracking after five days, leading indicators after ten days, and audience and creative quality after two weeks. For demand capture, check conversions in three to four weeks. For awareness, check who we reached and how often.
- **Learn:** Scale, change, or stop the campaign, write a brief postmortem, and share creative and landing page findings in <PrivateLink url="https://posthog.slack.com/archives/C0ALU3889A6">#group-marketing-content-brand</PrivateLink>.

We run experiments on a rolling basis to improve performance, but we work hard to avoid testing paralysis. If something works, we go for it; if it does not, we try something new. We do not fix what is not broken, but no campaign should go more than 30 days without a touch from the <SmallTeam slug="demand-gen">demand gen team</SmallTeam>, and we do not spend budget just because it is available.

## How and when we use LLMs for paid ads

Demand gen is a small team, so using AI to extend our capacity is critical, but we limit it to optimization with a human in the loop. We use a [Scout](/docs/self-driving/scouts) to keep tabs on current campaign and creative performance via messages in Slack, and the Windsor.ai and PostHog MCPs to investigate the data.

All campaign ideation, creative work, strategy, media plans, and monthly Growth Reviews are designed and written by humans.

## How we allocate budget

We don't work to a fixed split. We protect high-intent search and put more of the budget toward reaching new people where we can do that without showing the same ad to the same engineers over and over.

- **Demand capture:** Keep high-intent product search covered. Cap branded search when extra spend is mostly buying clicks we'd have got organically. Check that with a holdout where practical.
- **Awareness:** Put paid distribution behind things product engineers would want to watch or read anyway: a good build demo, a technically interesting post, or something that helps them build a better product. Start with a small budget for unproven creative and channels. Scale when we're reaching more of the right people, not just adding impressions.
- **Experiments:** Start with a smaller budget, a clear goal, and a date to decide whether to keep going.

The <SmallTeam slug="demand-gen" /> and <a href="https://www.heydigital.co/">Hey Digital</a> build the next month's <PrivateLink url="https://docs.google.com/spreadsheets/d/1ArZG48QUZ81y1RMCJ0PrA50DnAqoIyvo2cWmc4l-cYU">media plan</PrivateLink> one week before that month starts, while <TeamMember name="Cory Slater" /> prepares the Growth Review. <TeamMember name="Charles Cook" /> approves the monthly cap at the same time. The media plan is not set in stone, and we update it as reporting comes in.

We label each campaign in the media plan and review it against its own objective. We don't move money from awareness to search just because search gets more credit for signups. The <SmallTeam slug="demand-gen" /> uses that data to reallocate budget within the monthly cap. When spend needs to exceed the cap, the team and Charles work through the increase together, update the media plan, and record the decision in the Growth Review.

## How we measure campaigns

Ad platforms deliver the ads and help us diagnose delivery via CTRs and impressions. Because we do not use their third-party pixels, we're somewhat limited in how effectively we can use their algorithms. The [PostHog CDP](/data-pipelines) sends conversion signals such as click IDs and hashed user emails to support conversion bidding. We still use UTMs to understand the traffic we do get. Neither is how we judge whether awareness worked.

PostHog's [Context Warehouse](/warehouse) is the data backend. The <PrivateLink url="https://us.posthog.com/project/2/dashboard/2104209">paid marketing dashboard</PrivateLink> is the live view, the <PrivateLink url="https://docs.google.com/spreadsheets/d/1ArZG48QUZ81y1RMCJ0PrA50DnAqoIyvo2cWmc4l-cYU">media plan</PrivateLink> is where we keep budget and pacing, and the monthly <PrivateLink url="https://docs.google.com/document/d/1H20mB0gWrISKZMOBlJ12avlyNC5yGRD3e97BVuABtys/edit?tab=t.p28mbb7wkucv#heading=h.97gmbiax4fyn">Growth Review</PrivateLink> is where we make and record decisions.

### Conversion campaigns

For campaigns whose job is demand capture, we use the following sequence:

- <PrivateLink url="https://us.posthog.com/project/2/insights/EyekVfx2"><strong>Non-freemail org signups</strong></PrivateLink> tell us whether a campaign is attracting people using work emails. They function as a canary for newer tool ad campaigns and validate changes to ad copy and landing pages.
- <PrivateLink url="https://us.posthog.com/project/2/data-management/events/billing%20subscription%20activated"><strong>Billing activation</strong></PrivateLink> is a useful leading indicator, but activating billing does not guarantee that an organization will pay an invoice.
- <PrivateLink url="https://us.posthog.com/project/2/insights/Z0ZA1hLR"><strong>Healthy Orgs</strong></PrivateLink> are the quality indicator.
- **Revenue** is a lagging result and needs roughly three months to mature, so we use it to validate long-term effectiveness, not to judge or pivot ad campaigns month to month.

See the <PrivateLink url="https://us.posthog.com/project/2/insights/EyekVfx2">Google Ads report for non-freemail org signups by product over the last 12 weeks</PrivateLink>.

### Awareness campaigns

Did we reach more of the right engineers? Start with reach in the intended audience and frequency where the channel can report them. Impressions are useful for checking delivery, but they're not unique reach. Don't add up reach across platforms and call it a count of people.

Video completion and Engaged Visits can tell us if the creative held someone's attention. They're useful diagnostics alongside reach, not a requirement to click through. We don't use signups or cost per signup to decide if an awareness campaign worked.

An <PrivateLink url="https://us.posthog.com/project/2/insights/c3lAMFxb">Engaged Visit</PrivateLink> has at least two pageviews, an autocaptured interaction, or 10 seconds on the site. Its purpose is to indicate whether the audience and creative lead someone to engage with PostHog in a way that suggests they are interested in our offering and want to learn more.

### What we cannot measure perfectly

We cannot track people across devices. This means:

- An ad seen on a phone or connected TV will not receive credit when someone later signs up on a computer
- First-visit attribution tends to favor branded search
- Platform-reported conversions and PostHog conversions will not always match

This lack of attribution is a bit of a barrier, but we do have some qualitative data from the <PrivateLink url="https://us.posthog.com/project/2/insights/pnGodI0D">signup referral report</PrivateLink>, based on what people tell us during signup. However, this data is noisy and really only gives us insight into the channel, not the creative or campaign that resulted in the conversion.

Treat awareness metrics as directional. If reach isn't available, say what proxy you used and what it can't tell you.

## Channels

We currently run ads on:

- Google Search – _conversion_ (non-freemail org signups and Healthy Orgs)
- Reddit – _awareness_ (impressions and Engaged Visits)
- Meta/Instagram – _awareness_ (impressions and Engaged Visits, experimental)
- LinkedIn – _awareness_ (impressions and Engaged Visits)
- X – _awareness_ (impressions and Engaged Visits)
- YouTube – _awareness_ (video views and completion rate)
- Connected TV – _awareness_ (video views and completion rate, experimental)

We have previously tried and no longer use ChatGPT ads, Bing, Product Hunt, Carbon Ads, and Google Display because they did not help us meet our goals and distracted us from honing in on our best-performing ad platforms. We may try them again in the future as capacity allows.

Where a channel allows it, we focus on the US, Canada, UK, Germany, and France. We prefer targeting desktop users when the goal is conversion because PostHog is mainly used on desktop.

## Privacy and conversion optimization

We use PostHog and the PostHog CDP instead of third-party trackers or pixels like Google Tag Manager.

We follow these principles:

- If it creates third-party cookies for us, do not do it
- All testing must align with [our privacy policy](/privacy)
- Verify what data is collected and how it is used
- Do not share raw user PII contained within PostHog, including IP addresses
- Collect only what is _absolutely_ required
- Be transparent with users about what we collect
- Click IDs are considered safe to send back to the relevant ad platform
- Unless someone has opted out through [our privacy policy](/privacy), signup and newsletter email addresses are hashed and considered safe to send back to the relevant ad platform

## Creative and landing pages

We change up campaigns frequently, but generally advertise the PostHog brand, self-driving, and individual products. All current copy can be found in the <PrivateLink url="https://docs.google.com/spreadsheets/d/1uO8dxflZfHbBLN1OlHdNZrl7WuiklhYO3DQ0U4naGxM">search ad copy sheet</PrivateLink>, and it is updated regularly.

We test both unhinged and enterprise coded ads. More and more, we find that enterprise coded ads perform just as well as, or slightly better than, our unhinged versions, but we feel experimenting with unhinged copy and ads is important for the brand.

For static creative, request artwork from the <SmallTeam slug="graphics" /> using the [art request process](/handbook/brand/art-requests), or, if it is generated by [Hey Digital](https://www.heydigital.co/), submit it in <PrivateLink url="https://posthog.slack.com/archives/C09ARM6LBLZ">#design-review</PrivateLink> to be checked by <TeamMember name="Lottie Coxon" />. For video, start with <PrivateLink url="https://posthog.slack.com/archives/C01R387F6H5">#team-video</PrivateLink>. For UGC, we get most of our content from <PrivateLink url="https://posthog.slack.com/archives/C0B7MH0M02Y">#influence-wrangling</PrivateLink> via <TeamMember name="Adlet Smykov" />. We run ads from 6 to 60 seconds and from 9:16 to 16:9 because Shorts, Reels, YouTube, and connected TV have different completion rates and placement requirements.

We sometimes spin up landing pages for tests. Simplified versions of our docs outperformed previous product pages, but <SmallTeam slug="website" /> has now designed the existing product pages to use a similar format. When a landing page teaches us something useful, we pass the result to the <SmallTeam slug="website">website team</SmallTeam> rather than maintaining a permanent fleet of ad-only pages that may become out of sync with products as we ship new and better features.

## Partners and roles

We work with [Hey Digital](https://www.heydigital.co/) to set up campaigns, lightly modify existing content for ads, help with some web design, and provide a second pair of eyes on pacing and spend. We share a Slack channel for day-to-day communication, and the <SmallTeam slug="demand-gen" /> has a monthly check-in with them.

We also have monthly calls with partner teams at Google, Reddit, and LinkedIn. Their advice can help diagnose performance. We use platform delivery data to understand awareness and PostHog data to assess demand capture.

The <SmallTeam slug="demand-gen" /> owns the relationship with Hey Digital, ad platform partner teams, budget, channel strategy, analytics, and reporting. Within the team:

- <TeamMember name="Jonah Svihus" /> writes copy and develops creative across platforms, including video scripts
- <TeamMember name="Charles Cook" /> reviews copy, approves the monthly media plan cap, and joins the monthly Growth Review

## Growth review

<TeamMember name="Cory Slater" /> runs a monthly Growth Review with the <SmallTeam slug="demand-gen" /> and <TeamMember name="Charles Cook" />. It is shared in <PrivateLink url="https://posthog.slack.com/archives/C0ALU3889A6">#group-marketing-content-brand</PrivateLink> and <PrivateLink url="https://posthog.slack.com/archives/C06LMMS3YP4">#team-blitzscale</PrivateLink>. We use it to reflect on the previous month's performance and plan the next one using leading indicators, while also checking longer-term performance through lagging results. It covers our broader marketing funnel, including organic, paid ads, and influencer spend. We review awareness and demand capture separately so a single cost-per-signup number doesn't decide both.

See the <PrivateLink url="https://docs.google.com/spreadsheets/d/1ne0JMRKb_okluvrDiNV1H6h7EybRjMF2pg8JjrX6ZFU/edit?usp=sharing">Growth Review source sheet</PrivateLink> and <PrivateLink url="https://docs.google.com/document/d/1H20mB0gWrISKZMOBlJ12avlyNC5yGRD3e97BVuABtys/edit?tab=t.p28mbb7wkucv#heading=h.97gmbiax4fyn">monthly commentary</PrivateLink>.
