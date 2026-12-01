---
title: Sales & CS Tools
sidebar: Handbook
showTitle: true
---

## Sales, CS & Onboarding Tools
Here are the common tools the Sales, CS, and Onboarding teams use daily.

### Our canonical call stack

For customer and sales calls, we've standardized on three tools. Use these by default – keeping to one stack means every recording, transcript, and meeting link stays consistent and searchable for the whole team.

- **[Zoom](https://zoom.com/) for meetings** – every customer and sales call runs on Zoom.
- **<PrivateLink url="https://us-26000.app.gong.io/home?workspace-id=8823646477612786274">Gong</PrivateLink> for meeting recordings** – records and stores every call in a shared, searchable library the whole team can review.
- **[Granola](https://www.granola.ai/) for transcripts** – AI-generated notes and transcripts, created on your laptop while you're in the call.

> [BuildBetter](https://app.buildbetter.app) is where we store historical demos and meetings, and some teams still use it day-to-day. For new calls, Gong is the default.

#### Connecting them together

The three tools layer on top of each other: Zoom hosts the call, Gong records it to our shared library, and Granola gives you your own transcript and notes. Set them up in this order:

1. **Zoom** – Run every customer and sales call on Zoom. You'll also need a Zoom Pro account for Gong recording to work – request one via the `1Password SaaS Manager` Slack app if you don't have it. If you happen to use [Calendly](https://calendly.com/) for scheduling, you can set Zoom as its default location so booked calls land on Zoom automatically, but that's optional.
2. **Gong** – Request access via the `1Password SaaS Manager` Slack app, then connect it to your calls:
   - Download the [Gong Meeting Manager](https://workspace.google.com/marketplace/app/gong_meeting_manager/779001639133) extension, which triggers a user consent page when you join calls.
   - Connect your Calendly link (if you use one) with the Gong consent page <PrivateLink url="https://posthog.slack.com/archives/C01MGUHFH6G/p1770157267662229?thread_ts=1770157176.458439&amp;cid=C01MGUHFH6G">using this guide on Slack</PrivateLink>.
   - Once connected, Gong automatically joins and records your Zoom calls into the shared library.
3. **Granola** – Install the [Granola](https://www.granola.ai/) app and connect it to your calendar. It runs on your laptop and transcribes whatever call you're in (including your Zoom calls), so you get notes and a transcript without adding another bot to the meeting.

#### Customize your Zoom waiting room

You can show a video in your Zoom waiting room, so customers who join early can watch it before the call starts. The 90-second self-driving explainer is a good default.

1. Get a video from the <PrivateLink url="https://drive.google.com/drive/folders/1o7SAm-zthfXJWM_2CRUownnul4qc86lT">PostHog videos folder</PrivateLink>.
2. Compress the video to less than 30 MB. Zoom does not accept larger files. An AI agent or a tool such as [HandBrake](https://handbrake.fr/) can do this for you.
3. Open the [Zoom web settings](https://zoom.us/profile/setting) and go to the **Settings** tab. This is not the Zoom desktop app.
4. Find **Customize Waiting Room** and upload your video.

### Connect your Google account to Customer analytics

In your first week, connect your Google account in <PrivateLink url="https://us.posthog.com/project/2/customer_analytics/configuration">Customer analytics settings</PrivateLink>. This syncs your Gmail and Google Calendar to the accounts in your book:

- **Email** – Your email threads with a customer show on the **Emails** tab of their account. Customer analytics keeps only customer email. It drops internal-only messages.
- **Meetings** – Your customer meetings show on the **Meetings** tab of the account. Meetings sync every hour, and the first sync loads the last 12 months. Customer analytics skips private and internal-only meetings.

The [automated relationship score](/handbook/customer-success/health-tracking#automated-relationship-score) uses this data for its email and meetings signals. If you do not connect your account, the score does not see your emails and meetings with your customers.

### AI investigation tools

The fastest way to dig into an account is an AI agent wired into our tools. Not mandated, but many of us lean on it daily, and setting it up early will speed things up.

- **PostHog Desktop** – PostHog's agent workspace. Runs coding agents on top of product data with PostHog skills built in.
- **Claude Code** – a terminal agent you point at customer data, tickets, and repos. Install the PostHog plugin with `claude plugin install posthog@claude-plugins-official`.
- **MCPs** – connect the following MCPs to your AI agent:
  - PostHog MCP
  - Slack
  - GitHub
  - Granola

### Tools through Google and Single Sign-On (SSO)

- Metabase <PrivateLink url="https://metabase.prod-us.posthog.dev/">US</PrivateLink> and <PrivateLink url="https://metabase.prod-eu.posthog.dev/">EU</PrivateLink>
- PostHog [US](https://us.posthog.com/) and [EU](https://eu.posthog.com/) instances. Login to both as this is needed for admin access
  - <PrivateLink url="https://us.posthog.com/project/2">PostHog App + Website</PrivateLink> reference within PostHog US instance
- <PrivateLink url="https://quote.posthog.net/">QuoteHog</PrivateLink>
- <PrivateLink url="https://posthog.lightning.force.com/">Salesforce</PrivateLink>
- <PrivateLink url="https://posthog.vitally-eu.io/">Vitally</PrivateLink> - once you've logged in once with Google ask your Team Lead to upgrade your role to Team Member
- <PrivateLink url="https://us.posthog.com/project/2/support/tickets">PostHog Support</PrivateLink>
- [Zoom](https://zoom.com/)
- *Note: Add yourself to group emails sent to sales@posthog.com or cs@posthog.com by joining the corresponding Google Group ([sales@](https://groups.google.com/a/posthog.com/g/sales/about) or [cs@](https://groups.google.com/a/posthog.com/g/cs/about)). It's important you don't mark these emails as spam as Google will unsubscribe you from these group emails.*

### Tools requiring approval
You can self-serve access requests to the following tools using the `1Password SaaS Manager` Slack app
- <PrivateLink url="https://us-26000.app.gong.io/home?workspace-id=8823646477612786274">Gong</PrivateLink> - our canonical meeting recorder. You'll need a Zoom Pro account too. See [connecting them together](#connecting-them-together) for setup.
- <PrivateLink url="https://billing.posthog.com">PostHog Billing</PrivateLink>
- [Stripe](https://dashboard.stripe.com/)
- [PandaDoc](https://app.pandadoc.com/)
- [Pitch](https://app.pitch.com/)

### Tools that you may find useful and not required
Unless otherwise indicated, you can self-serve access requests to the following tools using the `1Password SaaS Manager` Slack app
- [BuildBetter](https://app.buildbetter.app) for storing historical demos and meetings – some teams still use it
- [Calendly.com](https://calendly.com/) for shared meeting booking links
- [Clay](https://www.clay.com/) for account and contact enrichment
- [In Your Face](https://www.inyourface.app/) (app) don't miss meeting notifications
- [LinkedIn Sales Navigator](https://www.linkedin.com/sales/home) 
- [Loom](https://www.loom.com/) for short videos 
- [Microsoft Teams](https://teams.microsoft.com) - for linking Slack with Teams when customers only use Teams - ask Simon for access
- [Scratchpad](https://www.scratchpad.com/) for AI agents and a friendlier SFDC UI
- [spark](https://sparkmailapp.com/) (app) AI powered inbox
- [Superhuman](https://superhuman.com/) (app) AI powered inbox
- [Wappalyzer](https://www.wappalyzer.com/) for identifying tech stack on customer sites (also as a Chrome/Firefox extension). Credentials in 1Password
- [Alfred](https://alfred.app/) / [Raycast](https://www.raycast.com/) for automated workflows. - Just download and install.
- An IDE, like VS Code, Zed, or Cursor. It will come in handy for coding and development tasks.
- Your next favorite tool!

### Useful Slack channels

- <PrivateLink url='https://posthog.slack.com/archives/C08M011SBCM'>#team-customer-success</PrivateLink> - the Customer Success team.
- <PrivateLink url='https://posthog.slack.com/archives/C09677WV1GW'>#team-new-business-sales</PrivateLink> - the New Business sales team.
- <PrivateLink url='https://posthog.slack.com/archives/C093XHYMGBE'>#team-product-led-sales</PrivateLink> - the Product-led sales team.
- <PrivateLink url='https://posthog.slack.com/archives/C098D86DZDZ'>#team-onboarding</PrivateLink> - the Onboarding team.
- <PrivateLink url='https://posthog.slack.com/archives/C090RCG671C'>#group-cs-sales-support</PrivateLink> - cross-team discussion for everyone who owns customers.
- <PrivateLink url='https://posthog.slack.com/archives/C01MGUHFH6G'>#sales</PrivateLink> - for general sales topics.
- <PrivateLink url='https://posthog.slack.com/archives/C03V7SP3Z3K'>#incidents</PrivateLink> - for notifications of incidents which may impact customers.  Make sure you set this to alert you for every message so that you know when something is up.
- <PrivateLink url='https://posthog.slack.com/archives/C071PGWKBQS'>#sales-alerts</PrivateLink> - automated notifications, for example [overdue invoice alerts](/handbook/growth/sales/billing#failedlate-payments).
- <PrivateLink url='https://posthog.slack.com/archives/C054BJSHG82'>#sales-leads</PrivateLink> -  automated notifications for new sales leads.
- <PrivateLink url='https://posthog.slack.com/archives/C08MYQX74KH'>#legal</PrivateLink> - for requests from our legal folks.
- <PrivateLink url='https://posthog.slack.com/archives/C08UNFX75ST'>#closed-won</PrivateLink> - yay!
- <PrivateLink url='https://posthog.slack.com/archives/C096DC85NH5'>#closed-lost</PrivateLink> - boo!
- <PrivateLink url='https://posthog.slack.com/archives/C09HKF565MZ'>#customer-churn</PrivateLink> - discussion of potential and actual customer churn.
- <PrivateLink url='https://posthog.slack.com/archives/C06G2G7JSM6'>#posthog-changelog</PrivateLink> - product launches.
- <PrivateLink url='https://posthog.slack.com/archives/C0975UEGHT5'>#today-i-learned</PrivateLink> - where we share our learnings.
- <PrivateLink url='https://posthog.slack.com/archives/C07TQR0V16U'>#ask-max</PrivateLink> - bot focused on internal processes and questions.
- <PrivateLink url='https://posthog.slack.com/archives/C0AP5NXF8D7'>#demo-posthog-anything</PrivateLink> - show off something cool or see how others are demoing things.

### Internal tools
Why should engineers have all the fun? We routinely build our own internal tooling.

- <PrivateLink url='https://demohog.vercel.app/'>DemoHog</PrivateLink> - sample data for demo calls.
- <PrivateLink url='https://hogflix.dev/'>HogFlix</PrivateLink> - demo app.
- <PrivateLink url='https://github.com/PostHog/hedgeground'>Hedgeground</PrivateLink> - LLM-focused demo app.
- <PrivateLink url='https://reinvented-won.vercel.app/'>Wheel of Names</PrivateLink> - randomly pick a person.
- <PrivateLink url='https://posthog-academy.vercel.app/'>Academy</PrivateLink> - training platform.
- <PrivateLink url='https://quote.posthog.com'>QuoteHog</PrivateLink> - create quotes for customers. Automatically create quotes 90 days out from renewal by connecting QuoteHog to Salesforce, then switching on <strong>QuoteHog Bot Integration</strong> in the <strong>Salesforce Integration</strong> card on your profile page
- <PrivateLink url='https://github.com/PostHog/hogspy'>HogSpy</PrivateLink> - Chrome extension for extra debugging info about PostHog usage.
- <PrivateLink url='https://github.com/PostHog/learn'>Learn</PrivateLink> - prompts for PostHog Code on how to use PostHog effectively.
- <PrivateLink url='https://github.com/PostHog/yahe'>Yet Another Hog Spy</PrivateLink> - Chrome extension to identify SDKs used on a website.
- <PrivateLink url='https://gotwatchtower.com/'>WatchTower</PrivateLink> - alerts for your accounts.
- <PrivateLink url='https://github.com/PostHog/blake-bot'>Blake Bot</PrivateLink> - Slack bot to retrieve customer data.
- <PrivateLink url='https://github.com/PostHog/vitally-mcp-server'>Vitally MCP Server</PrivateLink> - expose Vitally data over MCP (public version also available).
- <PrivateLink url='https://github.com/PostHog/skills'>Claude Skills</PrivateLink> - miscellaneous skills for retrieving data.
- <PrivateLink url='https://stakeholdermap.vercel.app'>Stakeholder Mapping</PrivateLink> - visualise accounts from Vitally data.
- <PrivateLink url='https://github.com/PostHog/forage'>Forage</PrivateLink> - outbound sales tooling.
- <PrivateLink url='https://sdkscanner.posthog.dev/'>SDK Scanner</PrivateLink> - spy on tools used by customers.
- <PrivateLink url='https://github.com/PostHog/md-crm'>MD CRM</PrivateLink> - markdown CRM.
