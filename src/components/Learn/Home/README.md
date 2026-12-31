# Learn home

The Learn home at `/learn`. It uses the Reader template: a docs-style sidebar on the left and one section in the main column.

## Pages

| Route | Page file | Section |
| --- | --- | --- |
| `/learn` | `src/pages/learn/index.tsx` | Home: the hero with the TV that plays the Learn sting, Read / Watch / Prompt / Play, the Learn with friends corkboard, and Thank you. See [Home](#home) |
| `/learn/pocket-guides` | `src/pages/learn/pocket-guides.tsx` | Pocket guides: one collection of every published volume. Each volume keeps its own URL, such as `/learn/product-analytics` |
| `/learn/videos` | `src/pages/learn/videos/index.tsx` | Videos: `LearnTV/VideoLibrary`, a poster card for each video in groups, with a product filter. See [`LearnTV`](../LearnTV/README.md#videos-page) |
| `/learn/prompts` | `src/pages/learn/prompts.tsx` | Prompt library: every prompt from `learnPrompts.ts`, with search and a product filter |
| `/learn/playground` | `src/pages/learn/playground.tsx` | Tinker with Twig: an Explore Twig link and a preview of Twig with its PostHog panel |
| `/learn/forum` | `src/pages/learn/forum.tsx` | Forum: a hero (wordmark, calls to action, and this week's builders, replies, and threads), Talk of the town (the 3 busiest threads of the week), Question of the month, then Top repliers this month (with the leader's answer of the month) beside Trending for you. It reads the forum and posts nothing |
| `/learn/discord` | `src/pages/learn/discord.tsx` | Discord: a hero (wordmark, the invite button, and the online and member counts), Live on Discord (or Up next when nobody is in voice), Discorder of the week, then Recent convos |
| `/learn/creators` | `src/pages/learn/creators.tsx` | Creators: one banner video, two featured video cards, then more videos in two columns, from `contents/learn/creators.json`. See [Creators](#creators) |
| `/learn/you` | `src/pages/learn/you.tsx` | Your learning: the reader's guide progress and forum questions they can answer |
| `/events?sidenav=learn` | `src/pages/events.tsx` | Events: `LearnEvents` in `LearnLayout`, instead of the map. The events as one list with Upcoming and Past tabs. Click an event to see its details in place of the list, with a map (`HogMap/EventsMap`, loaded lazily so other Learn pages never load Mapbox) under its title. The map shows only that event (`onlyEventId`). Online events have no map. Without `GATSBY_MAPBOX_TOKEN` (such as in local dev), the map is an empty box. It uses the data hook, list card, and details from `components/Events`, the same as the map page |
| `/newsletter?sidenav=learn`, `/startups?sidenav=learn`, `/students?sidenav=learn`, `/hogpatch?sidenav=learn` | The pages themselves | Pages from elsewhere on the site, with the Learn sidebar. See [Pages from elsewhere on the site](#pages-from-elsewhere-on-the-site) |
| `/hogpatch` | `src/pages/hogpatch.tsx` | Hogpatch, its own page outside `/learn`, with the Learn sidebar on `?sidenav=learn`: a split hero, the Inside Hogpatch photo mosaic (any photo opens a lightbox of every photo), What's inside, How it works, and Questions. See [Hogpatch](#hogpatch) |

Each page renders `<LearnHome section="..." />`. Every page shows the same sidebar.

### Pages from elsewhere on the site

The sidebar also links to `/newsletter`, `/startups`, `/students`, `/events`, and `/hogpatch`. These pages keep their own URLs, so they keep their search ranking, and analytics count them as one page. With `?sidenav=learn` in the URL, they show the Learn sidebar:

- `withLearnSidebar(path)` (in `LearnSidebar.tsx`) makes the link. The sidebar and the corkboard use it.
- `useLearnSidebar()` returns `<LearnSidebar />` when the window's URL has the query, or undefined. The page passes it to its `ReaderView` as `leftSidebar`, with `hideLeftSidebar={!learnSidebar}`. `/events` has no `ReaderView`, so it checks `useHasLearnSidebar()` and renders the Learn list in `LearnLayout` (the Learn window) instead of the map.
- The SEO component makes the canonical URL from the path only, so `/startups?sidenav=learn` has the canonical URL `/startups`.
- The hook reads the query from the page's own window (`appWindow.location`). A window that is already open picks up the query when it comes to the front.
- Prebuilt HTML has no query string. When a reader opens a `?sidenav=learn` link from outside the site, the page shows without the sidebar until React loads, and then the sidebar appears. On `/events`, the map shows first, then the Learn list replaces it. Links inside the site render with the sidebar from the start.
- Links on these pages do not keep the query, so the reader leaves Learn when they follow one.

To add a page, call `useLearnSidebar()` in it and link to it with `withLearnSidebar()`.

## Files

| File | Contents |
| --- | --- |
| `index.tsx` | `LearnHome`: SEO, the sections in `LearnLayout`, and the pocket guide collection |
| `LearnSidebar.tsx` | The sidebar items, `LearnSidebar`, and `LearnLayout` (the Learn window), and `withLearnSidebar`, `useHasLearnSidebar`, and `useLearnSidebar` for pages from elsewhere on the site. It is a small file, because those pages import it |
| `HomeLanding.tsx` | The Home section at `/learn`: the hero and the home sections |
| `Corkboard/` | The Learn with friends corkboard on the Learn home: `index.tsx` is the board and its frame, `layout.ts` the arrangement (`PLACES`), `ink.tsx` the shared monoline, shadow, and pins, and `pieces/` one file per piece |
| `Show/` | The Learn sting: `index.tsx` draws the show, `showFrame.ts` works out every frame from the time, `HeroTv.tsx` is the hero's TV with the play button, `WaveStatic.tsx` its static, `show.css` has the Permanent Marker font and the board piece hover styles, `art/` has the font (the TV is on Cloudinary) |
| `PromptLibrary.tsx` | The prompt library. It reads `LEARN_PROMPT_SETS` and `learnPrompts()`, so it copies the same text as the product prompt pages. Each prompt is a shared `Card` with a three-line preview, a button that shows the full text, and a "Copy prompt" button. The product filter is a row of `Toggle` buttons. Each product heading uses the product's icon and color from `useProduct()`, the same as the Products menu |
| `PlaygroundPreview.tsx` | The Playground section. The preview is a screenshot of twig.com with the PostHog Playground open (on Cloudinary), in a browser frame. Retake it when Twig's Playground changes |
| `LearnDiscord.tsx` | The Discord page: a hero with the invite button and the online and member counts (`useDiscordLive`), then `LiveOnDiscord`, `MemberSpotlight`, then `RecentDiscordConvos`. Never show usernames, avatars, attendee lists, or the Discord widget. Counts and conversation titles from the chosen public channels are fine: members were told in the server and in the terms |
| `LiveOnDiscord.tsx` | The section has a handwritten "Get in there!" note with an arrow in place of a heading. The server card (a looping clip of the server) and the coworking voice channel, from `useDiscordLive`. The room card always lists the next 3 session dates from `useDiscordSessions` and the calendar subscribe link. When someone is in voice, a live banner (the headcount, a blinking "On air" sign, and a join button) sits on top. People in voice show only as a number, never names or avatars |
| `MemberSpotlight.tsx` | Discorder of the week, from `contents/learn/discorder-of-the-week.json`: one Discord member, the project they are building, and why the team picked them. Spotlights are opt in: get the member's OK, avatar, and project words before you publish one |
| `LearnHogpatch.tsx` | The Hogpatch page content, rendered by `src/pages/hogpatch.tsx`. It reads `contents/learn/hogpatch.json`. See [Hogpatch](#hogpatch) |
| `LearnCreators.tsx` | The Creators section. It reads `contents/learn/creators.json`. See [Creators](#creators) |
| `RecentDiscordConvos.tsx` | Up to 5 recent conversation titles (the bot's limit) from the bot's chosen public channels (`useDiscordLive`), filtered by channel, in a glass card with a "Join the server" footer. Titles only: the first line of a message or a forum post title, with mentions hidden. No names or avatars |
| `LearnForum.tsx` | The forum page, built from the shared UI library (`components/UI`). One `useQuestions` read of threads active in the last 30 days (pages of 100, up to 10, so the month is complete), with their replies, feeds the hero, Talk of the town, Trending, and Top repliers this month. The hero counts the builders, replies, and threads of the last 7 days, and Talk of the town lists the 3 threads with the most of those replies, each with its repliers, its reply count, and its last reply time, so every face and count in the hero traces to a thread below. It counts community replies (no staff, no thread authors), and all replies only when there are none. Each thread quotes its newest reply of 80 characters or more, else its newest reply, in full for the top thread and cut to 2 lines for the others. Trending shows up to 4 other threads: first replied threads from the last 14 days with the questions forum tag (`hasQuestionsTag`) of a guide the reader started (this browser's progress), then threads with the most community replies this week, leaving out the threads Talk of the town lists. Every count and card leaves out PostHog AI (`GATSBY_AI_PROFILE_ID`). Question of the month comes from `contents/learn/forum-picks.json` (permalink, reply ids, and quotes), so a monthly swap is a content change, and it shows only while that file's `month` is the month of the build (`site.buildTime`, so the server HTML and hydration agree); a second small read fills in the names and avatars. Top repliers this month ranks the 3 members with the most replies in the same 30-day read, leaving out staff, PostHog AI, and replies on their own threads. The answer of the month is always the number 1 replier's: their reply that resolved its thread (`resolvedBy`) first, then one of 80 characters or more, then the one on the thread with the most replies, newest on a tie. The Solved badge shows only for a resolving reply. Every avatar, person chip, and top replier name shows the forum's profile card (`ProfileCard` from `Squeak/components/References`) on hover. |
| `LearnWordmark.tsx` | The PostHog logomark and a page title, for the heroes of the Forum and Creators pages |
| `forum/rules.ts` | The forum rules of the forum page and Thank you: who counts as community, which reply to quote, how threads and repliers rank, and the thresholds they use. Pure functions, so `forum/rules.test.ts` runs them with `node --test` |
| `forum/queries.ts` | The reply and staff fields the forum reads populate |
| `YourLearning.tsx` | The Your learning section. |
| `WaysIn.tsx` | The Learn home's Read, Watch, Prompt, and Play row: an icon and word that match the sidebar, and one line each |
| `Helpers.tsx` | Thank you, the last section of the Learn home, under the corkboard: up to four `ThankYouCard`s for the newest community answers, in the UI library's `Carousel` with a peek on both sides, built from its `Card`, `Avatar`, and `Badge`. The heading's underline is the library's `RoughAnnotation`, and each name is in its `Emphasis` |
| `useDiscordSessions.ts` | The shared `useSWR` hook for `/api/discord-sessions`, and the time labels in the reader's time zone |

## Sidebar

The sidebar is a `TreeMenu` with `appearance="sidebar"`.

- **Videos** links to `/learn/videos`.
- The groups follow the "Sidenav v2" frame in the Learn-platform Figma file (`2060:165`): Learn, Learn with friends, Founders and builders, and For you.
- **Home** sits above the groups, with no heading.
- Most items link to a page under `/learn`, Forum, Discord, and Creators included. Like other Learn pages, they are in the sitemap, and search engines index them.
- **Profile** opens your community profile page with `?sidenav=learn` (`/community/profiles/<your id>?sidenav=learn`). With that query, the profile page shows its normal layout in the Learn window (`ProfileFrame` in `src/pages/community/profiles/[id].tsx`) on an opaque panel with the profile's background image. The panel fills the area beside the sidebar, because `LearnLayout` gets `padding={false}` and `hideScrollFade`. Signed out, it opens `/community/profiles/me?sidenav=learn`, which shows the sign-in prompt in the Learn window and keeps the query.

## Search

Each section has its own search on the page, so a reader searches only that section. `LearnHome` passes `hideSidebarSearch` to `ReaderView`, so the sidebar has no search box. Search fields use the default appearance of `UI/SearchInput`. The prompt library filters by product with a row of `UI/Toggle` buttons under the search.

## Pocket guides

The search matches each volume's title and description. The collection is one grid. When there are more volumes, group them into shelves by topic.

## Discord sessions feed

Discord scheduled events that start in the next 7 days, from the `discord_upcoming_sessions` PostHog Endpoint (project 2) through the Gatsby function `src/api/discord-sessions.ts`. The function groups the rows by event id, so a weekly series is one session with its next start times. The edge caches the feed for 15 minutes and can serve it stale for one more hour, so the hook drops each start time one hour after it starts, sorts the sessions again by their next start, and removes the Live stamp from an event whose next start is still ahead. A clock store, read with `useSyncExternalStore`, ticks once a minute, so this also happens while the page stays open. The hook fetches the feed again every 5 minutes, so a session that a host starts after the page loads gets its Live stamp.

- **Calendar.** `?format=ics` returns the same feed as an iCalendar file, one event per start, for the Subscribe link on `/learn/discord`. The link points at `/calendar/discord.ics`, a rewrite in `vercel.json`, so a rename of the function does not break subscriptions. Only Vercel applies the rewrite: on the Gatsby dev server, test the file at `/api/discord-sessions?format=ics`. The text escapes `\`, `;`, `,`, and line breaks, so an event name cannot add calendar lines. The session length and timestamp format come from `src/lib/discordCalendar.ts`, which the Add to calendar link also uses.
- **Untrusted text.** The function treats the event text as untrusted. It normalizes each `url` and keeps a row only when the url is a PostHog Discord event link (`https://discord.com/events/<server id>/<event id>`, with `POSTHOG_DISCORD_SERVER_ID` from `src/lib/discord.ts`, which the live feed also uses), and drops an occurrence id from the end of the url, so Join opens the event for every start, the name, channel, and location are each 100 characters or fewer (Discord's own limits), and the start time is valid. One bad row does not hide the other sessions. When a column is missing from the Endpoint, or when no row passes these checks, the function returns a 502. The components render all text as plain text and link only to `url`. Keep these rules.

## Your learning

The page is private to the reader. Progress is the chapter progress saved in this browser together with the `learnProgress` of the signed-in profile. A chapter counts when it is a numbered page of `useBookPages`. Below the heading the page is empty during the server render and hydration, because the browser progress cannot be read yet. After hydration the covers show from the progress known so far, and the profile progress joins it when `useUser` finishes. The covers do not wait for `useUser`, because `isValidating` stays `true` when the profile request fails. The no-guides line, the sign-in line, and the questions wait until `isValidating` is `false`, so a returning reader never sees the no-guides line before their covers. The questions are last, so nothing moves when they arrive.

- **Covers.** One `Cover` per guide in progress, with a progress bar and the chapter count under each. The bar uses the volume's `token`, the product color of the cover's spine, so the two always match. The `your_learning` placement hides the guide count on the cover, because the chapter count under it is the number that matters here. The grid fills each row with covers at least `9.5rem` wide, so all seven guides fit in two rows in a wide window. A cover opens the next unread chapter. Guides the reader has not started are left out, because the shelf at `/learn` lists them. A fully read guide keeps its cover, with a "Mark as completed" button in place of the chapter count. The button plays the site confetti, stamps the cover "Completed", and the cover flies off while the other covers slide into its place (`framer-motion` exit and layout animations, reduced to fades when the reader asks for reduced motion). It saves the volume id under the `_completed` key of the chapter progress, so it syncs to the profile with the chapters. A completed guide is left out of the grid only while it has no unread chapter, so a chapter added later brings its cover back. Only a click plays the stamp and the fly-off; a completion that arrives with the profile from another device removes the cover at once. Completed guides still count as started for the questions. With no guide left in the grid, one line links to the shelf, and it says whether the reader completed every guide they started or has not started one.
- **Questions you can help with.** Up to three open forum questions that have the forum tag of a product whose guide the reader started, as forum feed rows (`Forum/PostRow`). Signed-in readers only. The group is absent when there are no questions. A signed-out reader sees one sign-in line in its place.

## Thank you

Up to four thank-yous to community members who recently answered other members' forum questions. `ThankYou` reads the threads active in the last 30 days with `useQuestions`, with only those days' replies populated, and groups them with `thankYouList` from `forum/rules.ts`. It counts the same replies as squeak-strapi PR #286: published replies on threads that are not archived, leaving out staff (a team or a `startDate`), PostHog AI (`GATSBY_AI_PROFILE_ID`), replies to the member's own thread, and #introductions. It keeps replies of 80 characters or more, so a one-line follow-up does not earn a card; when no reply is that long, it keeps them all, so the section still shows the latest members. Each card names up to two members the person helped, quotes their reply that resolved a thread (with a Solved it stamp) or else their latest reply, and links to that thread. The four cards whose quoted reply is newest show, newest first, with no counts, so no card reads as a score. The section renders nothing until the read settles, when it fails, or when 30 days have no counted replies; it is the last section of the Learn home, under the corkboard, so nothing shifts. The read loads up to ten pages of 100 threads and stops at the first short page.

Members appear without opting in. An opt-out is not built yet.

## Discord live feed

`useDiscordLive` reads `/api/discord-live` (`src/api/discord-live.ts`), which proxies the Discord bot's public status feed (`GET /public/discord-live` in PostHog/discord-bot) and caches it at the edge for 30 seconds. The bot reads the voice headcount fresh on every request; counts and titles are cached in the bot for a minute. The feed has the online and member counts, the headcount in the coworking voice channel, and recent conversation titles. The bot picks the voice channel and the conversation channels with `PUBLIC_VOICE_CHANNEL_ID` and `PUBLIC_CONVO_CHANNEL_IDS` in its Kubernetes config (PostHog/charts, `apps/discord-bot/values.yaml`). Set `DISCORD_BOT_URL` to point the route at another bot. When the bot does not answer, the route returns empty counts and no convos, and the page hides the counts and shows the schedule.

`MemberSpotlight` (Discorder of the week) reads `contents/learn/discorder-of-the-week.json`, so a weekly swap is a content PR. Before you publish a member, get their OK, their avatar, and their words, and set `sample` to `false` to hide the "Sample data" badge. Put the avatar on Cloudinary and use its URL. Role colors are keys (`teal`, `tangerine`, `violet`, `blue`, `yellow`, `green`, `coral`), not class names. Reactions are set by hand.

## Creators

`LearnCreators` reads `contents/learn/creators.json`, so a swap is a content PR. Creators also make videos about other tools, so the main links (the thumbnail and the title) go to the video about PostHog. Only the creator's name, avatar, and socials go to their channel:

- `featured`: the first video is the banner, the next two are the cards. Each one has the YouTube video id, the title, the creator, an avatar, an optional `note` (why the team picked it, shown on the banner only), and optional `socials`. Socials show small, under the video. Platforms are `youtube`, `x`, `tiktok`, `instagram`, and `linkedin`. Check each handle on the platform before you add it.
- `channel` (every video): the creator's channel. The creator's name and avatar link to it. Titles and thumbnails always link to the video.
- `more`: videos with only the id, the title, the creator, the channel, and an optional `start`, in two columns. The page shows every one.
- Thumbnails come from YouTube (`i.ytimg.com/vi/<id>/hqdefault.jpg`). Titles and thumbnails link to `youtube.com/watch?v=<id>`. When PostHog comes up partway through a long video, set `start` to that second, and the title and thumbnail open the video there (`&t=<seconds>s`).
- Put titles in sentence case. Put avatars on Cloudinary and use the URL. Without an avatar, the creator's first letter shows.
- The page ends with a "Your video here?" card (`YourVideoHere`) that asks creators to get in touch. It has the shape of a featured video card, and the selfie hoggie in it is a `PokeableHoggie` from `components/HoggieCallout`. It ends with "Hit us up at" and the creators inbox address as a `mailto:` link (`CREATORS_EMAIL` in `LearnCreators.tsx`). The address is written out, so readers without an email app can copy it.
- If PostHog pays a creator for a video, label it as sponsored before you publish it.

## Hogpatch

`LearnHogpatch` reads its photos from `contents/learn/hogpatch.json`, so a photo swap is a content PR. The copy is in the component and comes from the [Hogpatch handbook page](/handbook/people/hogpatch). When that page changes, change this one too.

- Order matters: the first photo is the hero. The rest go in the mosaic in order: the first one is large, 5 show at first, and the others show when a reader clicks See all photos.
- The mosaic is the shared `UI/Gallery` component, so a click on any photo opens its lightbox. The arrows and arrow keys go through every photo, including the hero, which comes last. CSS classes on the `Gallery` (`MOSAIC` and `COLLAPSED` in `LearnHogpatch.tsx`) turn its grid into 4 columns where the first photo spans 2 columns and 2 rows, and hide the photos after the fifth. They depend on the `Gallery` markup: a group `div` of `figure`s inside its outer `div`.
- Each photo has a Cloudinary `src` and `alt` text. Set `position` to `top` when the subject is near the top of a tall photo, so the crop keeps it.
- The page adds a width to each Cloudinary URL (`c_limit,w_<n>`), so the browser loads a photo no bigger than it shows.
- Don't add photos that show the street address, such as the front door or the hanging sign. Founders get the address on their wallet pass, and the handbook keeps it off the public site.
- The page leaves out the operations details for PostHog teammates (parking, the intercom, housekeeping). Those stay in the [Hogpatch operations](/handbook/people/hogpatch-operations) handbook page.

## Analytics

- A copy in the prompt library sends `learn_prompt_copied` with `surface: 'prompt_library'`, the volume, the prompt's `resource`, and its `prompt_title`.
- The Your learning link next to the Pocket guides heading sends `pocket_guide_interaction` with `kind: 'your_learning_link_click'` and `placement: 'learn_home'`, the same event as the shelf link on `/docs`.
- Explore Twig sends `learn_resource_selected` with `surface: 'learn_home'`, then hands off to Twig with `handOffToTwig`.
- A click on any link in the sidebar or in a section sends `learn_link_clicked` with `area` and `destination`. `captureLearnLinkClick` in `learnTracking.ts` is the `onClickCapture` of `LearnSidebar` (area `sidebar`) and of the section in `LearnHome` (area is the section, such as `home` or `forum`). A block with a `data-learn-area` attribute sets its own area: `ways_in`, `corkboard`, and `thank_you` on the home. The destination is the path for a page on the site, else the host, path, and query. It never holds the fragment or a profile ID. A middle click or a context menu open sends nothing.
- Play on the hero's TV sends `learn_sting_played` with the `video` label. Skip sends `learn_sting_skipped` with the `video` and `seconds_watched`, once per play and only while the video plays.
- The pocket guide and prompt library searches send `learn_search_used` with `surface`, `query_length`, and the number of `results`, one second after the reader stops typing (`useLearnSearchTracking`). It never sends the search text.
- The prompt library product toggles and the video library product filter send `learn_filter_changed` with `surface` and `product` when the filter changes.

## Home

`/learn` loads straight into the home. The hero's TV plays the Learn sting when someone presses play.

### The Learn sting

The hero's TV (`Show/HeroTv.tsx`) shows analog static (`Show/WaveStatic.tsx`): wavy grey bands with noise and scanlines, drawn on a 96×72 canvas at about 12 fps and scaled up with hard pixels. A big yellow play button (brand yellow, `#FFA81C`) sits on the screen. Pressing it starts the show (`Show/index.tsx`), over the whole Reader view, sidebar included:

1. The page dims and the camera pushes into the TV's screen until the static fills the window. As it does, the "How to PostHog" tape loads into the slot and the door shuts behind it.
2. A video plays full window, with sound. The TV plays the videos in `STINGS` (`Show/index.tsx`, each a 1080p mp4 on Wistia) in turn, one for each press of play, and starts again after the last: the Learn sting (media `yw2fwhga4x`, learn-bumper, 11.95 s, a placeholder for the intro video), then hoggie-jam (media `c3z03s5sk6`, 74.9 s). The click starts and stops the video at once, so the browser lets it play with sound a moment later.
3. The camera pulls back to the whole TV in the page's own colour, and the "How to PostHog" tape ejects again.
4. The TV glides back to its spot in the hero: quick off the mark, then a glide to a stop, on a slight arc, with a small lean. The hero's own TV hides while the show runs and takes over when it lands, drawn exactly the same, so neither hand-over shows. It can be played again.

Timing, in `Show/showFrame.ts`: push-in 0.9 s, static 0.3 s, the video at its own length, pull-back 1.2 s, eject 0.8 s, a 0.3 s beat, landing 0.8 s. `showFrame` is laid out for a video of `VIDEO_MS` (the Learn sting's 11.95 s), and `frameTime` fits other lengths to it, so the camera moves stay the same. To add a video, upload it to Wistia, and add its 1080p mp4 address and its length in ms to `STINGS` (see the comment on `STINGS`).

- **Over the window.** The show is portaled into the Reader view it's in (`[data-app="ReaderView"]`) and stays hidden there until play is pressed. Outside a Reader view it covers the page.
- **Loading.** The videos load only their metadata at first: the Learn sting is about 7 MB, and hoggie-jam about 27 MB. When the pointer moves onto play, or play gets keyboard focus, the video that press will play starts to load in full (`warm`). A reader who never goes near play does not download it.
- **Colour.** The room around the TV is the page's own background (the first ancestor with an opaque background colour).
- **Camera moves.** The push-in, the pull-back, and the landing move the screen's centre and change the scale evenly in log space, so each reads as one camera move. The push-in and pull-back use smootherstep. The landing uses `cubic-bezier(0.3, 0, 0.1, 1)`, adds an arc of 8% of the distance and a lean of up to 5°, and never overshoots. The show measures the hero TV when play is pressed, and again as the TV heads home.
- **Motion rules.** The TV, the tape, and the flap are rigid: they never squash, stretch, or bounce. Everything eases out.
- **Skip** jumps to the end of the video; the camera still pulls back and the TV still lands. With reduced motion the static is still, and the sting plays without the camera moves.
- **Art.** The TV (`TV_SRC` in `Show/HeroTv.tsx`) is on Cloudinary, with no transformations, so its outlines stay sharp when the push-in enlarges it. It has the screen and the slot cut out, so the screen and the slot can be drawn behind them. The tape's label is Permanent Marker (`Show/art/PermanentMarker-latin.woff2`, Apache License 2.0), which stays in the repo.

### The home sections

- **The hero:** "Learn to build better products", with "build better" in the same highlight as the homepage headline, and the TV on its right.
- **Read, Watch, Prompt, Play** (`WaysIn.tsx`): the four ways into Learn's content, in one compact row. Each is a word with the same icon and colour as its sidebar item and one line, and links to its section. Each is a `Card` from the UI library. In a window wide enough for four columns, the cards are one height and their bottom edges sit behind the corkboard, and a card rises on hover.
- **Learn with friends** (`Corkboard/`): a corkboard drawn to the Hoglitos illustration guide (the Hoglitos Figma file, "illustration guide" page), like the TV:
    - One monoline: every outline is black and 1.5px, which matches the TV's lines at the size the hero shows it.
    - Flat colours and no highlights. Shadows are black at 24% opacity, drawn as flat shapes.
    - The board and pins are the guide's own, from the corkboard in its examples ("2025 looking back"): a square wood frame (`#C58645`) around rounded cork (`#E39F5C`) with a fine brown grain and no shadow, and pushpins drawn as two outlined circles, the lighter on top and the darker behind, with a grey needle. The pins come in the guide's blue, red, and orange, plus a yellow one for the sign. The board and pins keep the guide's heavier line, 3px at the size the page shows the board; the pieces keep the 1.5px monoline.
    - No CTAs on the pieces: each whole piece is the link, and glows on hover, like the handbook on /careers (`.learn-board-piece` in `Show/show.css`). The pinned link pieces (map, coupon, ticket) also swing from their pin when the cursor enters them (`usePinnedCardSwing`, the same hook as the pinned cards on /careers and /newsletter). The sign, the checklist, and taped pieces do not swing.
    - Builder events, as a pinned roll ticket: admit one, a serial number, and a perforated stub with a notch cut at each end. The ticket's paper is an SVG path, so the notches are real holes in every browser. It links to `/events?sidenav=learn`.
    - There's one of each piece: each is a way into its section of the site, not a list of what's in it.
    - The title: "Community", handwritten in Permanent Marker on a hand-cut strip of white paper (`CommunitySign`), pinned at the top of the cork with the yellow pin. It's the board's `h2`.
    - The community checklist (`CommunityChecklist`): a to-do list on a corn blue notepad (`#ABE1F2`, with the next sheet peeking out behind), pinned at the bottom of the cork and hanging off the frame. It reads the signed-in profile from `useUser`. "Visit PostHog.com" is always ticked. "Create community profile" is ticked once someone is signed in, and under it the board says hi by first name. "Post in the forum" is ticked once the profile has a forum post or reply (`useHasForumActivity`: a one-row `/api/questions` count, fetched only when signed in). "Connect Discord" is ticked once a Discord account is connected to the profile (`profile.discordId`, the same check as Connected accounts). The ticks and the hello are red marker (coral `darker`, `#F00008`). Until it's done, "Create community profile" is a button that opens sign in. The forum and Discord steps aren't links, because the sticky note and the personals ad already are. Once all four are ticked, a Polaroid of Tim Runner (`TimRunnerPolaroid`) is pinned beside it (under it, when stacked), linking to Learn TV, where the Tim Runner mode switch now shows.
    - The forum, advertised on a square sticky note (lemon paper) with its bottom right corner curled, and two short paragraphs. It links to `/learn/forum`, the Learn forum page.
    - Build mode, the newsletter, as a tear-off flyer in Build mode's brand (the real Build mode logo from `BuildMode/Masthead.tsx`, grid paper `#DBEFF4`, and the orange `#F2490C` on the peach highlight `#FFE1D2`, from the Newsletter Graphics Figma file), with the far right tab already gone. Clicking it tears off another tab, then opens `/newsletter?sidenav=learn`.
    - The startup program, as a clipped coupon on teal paper: $50,000 of PostHog for 12 months, with the real eligibility from `/startups` as its fine print, and a barcode. Pinned, and it links to `/startups?sidenav=learn`.
    - The Discord, as a personals ad ("Lonely hog seeks builders") clipped from a newspaper's classifieds: newsprint, serif type, scissor-cut edges, the Discord logo (`IconDiscord` from `OSIcons`), and taped up. It links to `/learn/discord`, the Learn Discord page, which has the invite.
    - PostHog on campus, as a felt college pennant: one colour of cobalt felt, "POSTHOG STUDENTS" in big white lettering, a white binding along the wide end, and ribbon ties. It links to `/students?sidenav=learn`.
    - Hogpatch, as a map clipping (`HogpatchMap`): the streets around it drawn as city blocks, so the roads are the white gaps, plus the bay, a park, and one pin labelled HOGPATCH, with no street names or landmarks. A coral scribble circles the pin, fixed rather than animated, in the handwriting style of the site's `RoughAnnotation`. It's drawn inside the map's SVG, not with rough-notation, because rough-notation measures the page and the board is scaled. Pinned, and it links to `/hogpatch?sidenav=learn`.
    - Layout: one fixed arrangement (`PLACES` in `Corkboard/layout.ts`, in px at an 820 × 628 design size), from the "Corkboard – Community" design on the Learn v2 page of the Learn platform Figma file, scaled to the board's full width, so zooming or resizing scales everything together and nothing moves. Top: the sign. Then the pennant with the map on it, the flyer, and the Discord ad. Bottom: the sticky note, the coupon, and the ticket on the coupon's edge. The pennant, map, sticky note, coupon, flyer, and ad are drawn 10% bigger than their own size (`PIECE_SCALE`); the sign, ticket (364px wide), and checklist are not. The checklist hangs `CHECKLIST_OVERHANG` px below the board, and the board leaves that much room under it. Nothing covers what another piece says. On a board narrower than 480px (`STACK_BELOW`), the pieces stack instead, with the sign first and the checklist last (then the Polaroid, once the checklist is done).
