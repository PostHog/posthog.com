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
| `/community/forum` | `src/pages/community/forum.tsx` | Forum: Debate of the month, Live on the forum (this week's replies and its 3 busiest threads), Top repliers this month (with the leader's answer of the month), and Trending for you. It reads the forum and posts nothing |
| `/community/discord` | `src/pages/community/discord.tsx` | Discord: Live on Discord (or Up next when nobody is in voice), Discorder of the week, then Recent convos |
| `/community/creators` | `src/pages/community/creators.tsx` | Creators: one banner video, two featured video cards, then more videos in two columns, from `contents/learn/creators.json`. See [Creators](#creators) |
| `/learn/you` | `src/pages/learn/you.tsx` | Your learning: the reader's guide progress and forum questions they can answer |
| `/events?sidenav=learn` | `src/pages/events.tsx` | Events: `LearnEvents` in `LearnLayout`, instead of the map. The events as one list with Upcoming and Past tabs. Click an event to see its details in place of the list, with a map (`HogMap/EventsMap`, loaded lazily so other Learn pages never load Mapbox) under its title. The map shows only that event (`onlyEventId`). Online events have no map. Without `GATSBY_MAPBOX_TOKEN` (such as in local dev), the map is an empty box. It uses the data hook, list card, and details from `components/Events`, the same as the map page |
| `/newsletter?sidenav=learn`, `/startups?sidenav=learn`, `/students?sidenav=learn`, `/hogpatch?sidenav=learn` | The pages themselves | Pages from elsewhere on the site, with the Learn sidebar. See [Pages from elsewhere on the site](#pages-from-elsewhere-on-the-site) |
| `/hogpatch` | `src/pages/hogpatch.tsx` | Hogpatch, its own page outside `/learn`, with the Learn sidebar on `?sidenav=learn`: a split hero, the Inside Hogpatch photo mosaic (any photo opens a lightbox of every photo), What's inside, How it works, and Questions. See [Hogpatch](#hogpatch) |
| `/community/profiles/<id>?sidenav=learn` | `src/pages/community/profiles/[id].tsx` | Your own community profile in the Learn window, with Activity in place of the profile tabs. See [Profile](#profile) |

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
| `HomeLanding.tsx` | The Home section at `/learn`: the hero and the home sections, each easing in as it scrolls into view |
| `Corkboard.tsx` | The Learn with friends corkboard on the Learn home |
| `Show/` | The Learn sting: `index.tsx` draws the show, `showFrame.ts` works out every frame from the time, `HeroTv.tsx` is the hero's TV with the play button, `WaveStatic.tsx` its static, `show.css` has the Permanent Marker font and the reveal styles, `art/` has the TV and the font |
| `PromptLibrary.tsx` | The prompt library. It reads `LEARN_PROMPT_SETS` and `learnPrompts()`, so it copies the same text as the product prompt pages. Each prompt is a `Learn/PromptSnippet`. Each product heading uses the product's icon and color from `useProduct()`, the same as the Products menu |
| `PlaygroundPreview.tsx` | The Playground section. The preview is a screenshot of twig.com with the PostHog Playground open (on Cloudinary), in a browser frame. Retake it when Twig's Playground changes |
| `LearnDiscord.tsx` | The Discord section: `LiveOnDiscord`, `MemberSpotlight`, then `RecentDiscordConvos`. Never show usernames, avatars, attendee lists, or the Discord widget. Counts and conversation titles from the chosen public channels are fine: members were told in the server and in the terms |
| `LiveOnDiscord.tsx` | The server card (a looping clip of the server, online and member counts) and the coworking voice channel, from `useDiscordLive`. The room card always lists the next 3 session dates from `useDiscordSessions` and the calendar subscribe link. When someone is in voice, a live banner (the headcount, a blinking "On air" sign, and a join button) sits on top. People in voice show only as a number, never names or avatars |
| `MemberSpotlight.tsx` | Discorder of the week, from `contents/learn/discorder-of-the-week.json`: one Discord member, the project they are building, and why the team picked them. Spotlights are opt in: get the member's OK, avatar, and project words before you publish one |
| `LearnHogpatch.tsx` | The Hogpatch page content, rendered by `src/pages/hogpatch.tsx`. It reads `contents/learn/hogpatch.json`. See [Hogpatch](#hogpatch) |
| `LearnCreators.tsx` | The Creators section. It reads `contents/learn/creators.json`. See [Creators](#creators) |
| `RecentDiscordConvos.tsx` | Up to 10 recent conversation titles from the bot's chosen public channels (`useDiscordLive`), filtered by channel. Titles only: the first line of a message or a forum post title, with mentions hidden. No names or avatars |
| `LearnForum.tsx` | Live on the forum. One `useQuestions` read of threads active in the last 30 days (pages of 100, up to 10, so the month is complete), with their replies, feeds Live on the forum, Trending for you, and Top repliers this month. This week counts the builders, replies, and threads of the last 7 days, then lists the 3 threads with the most of those replies, each with its repliers, its reply count, and its last reply time, so every face and count in the header traces to a thread below. It counts community replies (no staff, no thread authors), and all replies only when there are none. Each thread quotes its newest reply of 80 characters or more, else its newest reply, in full for the top thread and cut to 2 lines for the others. Trending for you shows up to 4 other threads: first replied threads from the last 14 days with the questions forum tag (`hasQuestionsTag`) of a guide the reader started (this browser's progress), then threads with the most community replies this week, leaving out the threads This week lists. Every count and card leaves out PostHog AI (`GATSBY_AI_PROFILE_ID`). Avatars without a photo show a silhouette (`ProfileAvatar` `photoOnly`). Debate of the month comes from `contents/learn/forum-picks.json` (permalink, reply ids, and quotes), so a monthly swap is a content change, and it shows only while that file's `month` is the month of the build (`site.buildTime`, so the server HTML and hydration agree); a second small read fills in the names and avatars. Top repliers this month ranks the 3 members with the most replies in the same 30-day read, leaving out staff, PostHog AI, and replies on their own threads. The answer of the month is always the number 1 replier's: their reply that resolved its thread (`resolvedBy`) first, then one of 80 characters or more, then the one on the thread with the most replies, newest on a tie. The Solved stamp shows only for a resolving reply. |
| `OpenConversations.tsx` | `useWaitingConversations`: recent threads with no community reply yet, for the Forum card's "waiting for a reply" line |
| `YourLearning.tsx` | The Your learning section. `YourGuides` is its covers and progress without the heading. The profile's Activity section passes `helpQuestions={false}` to leave out the forum questions |
| `ProfileActivity.tsx` | The Activity section on your own profile in the Learn view: the forum counts, your recent posts, and your pocket guide progress. See [Profile](#profile) |
| `WaysIn.tsx` | A row of ways into a section: an icon and word that match the sidebar, and one line. Defaults to the Learn home's Read, Watch, Prompt, and Play; the Community page passes its own `ways` |
| `Helpers.tsx` | Thank you, the last section of the Learn home, under the corkboard: up to four `ThankYouCard`s for the newest community answers |
| `useDiscordSessions.ts` | The shared `useSWR` hook for `/api/discord-sessions`, and the time labels in the reader's time zone |

## Sidebar

The sidebar is a `TreeMenu` with `appearance="sidebar"`.

- **Videos** links to `/learn/videos`.
- The groups follow the "Sidenav v2" frame in the Learn-platform Figma file (`2060:165`): Learn, Learn with friends, Founders and builders, and For you.
- **Home** sits above the groups, with no heading.
- Most items link to a page under `/learn`. Forum, Discord, and Creators live under `/community` (`src/pages/community/`), and render the same Learn window. `/community/*` sends `X-Robots-Tag: noindex` and is left out of the sitemap (see `vercel.json` and `gatsby-config.js`), so search engines do not index these three pages.
- **Profile** opens your community profile in the Learn window (`/community/profiles/<your id>?sidenav=learn`). Signed out, it opens `/community/profiles/me?sidenav=learn`, which opens the sign-in popup, then your profile. See [Profile](#profile).

## Profile

The Learn sidebar's **Profile** item opens the community profile page (`src/pages/community/profiles/[id].tsx`) with `?sidenav=learn`. The page renders in the Learn window (`LearnLayout`). `ProfileActivity` takes the place of the Bio, Discussions, Posts, and Points tabs, at the top of the right column, and the team block is left out. A See full profile link (with an arrow) under Achievements and Links opens the full profile, without the Learn sidebar, in the same window.

- The Learn view shows only your own profile. On someone else's profile, the page drops the query and opens the profile without the Learn sidebar. Signed out, it opens the sign-in popup.
- Without the query, the profile page does not change.
- The layout: the profile picture, Details, and Achievements over Links share a top row, and Activity takes the full width under it. It uses container queries on the profile's content: three columns from `@3xl` (the picture at 12.5rem, then Details and the Achievements column at 1.4 to 1), two from `@xl` (the picture and Details, then Achievements and Links side by side), and one column below that. The picture card stretches to the height of its row, and the photo grows to fill it (`fill` on `AvatarBlock`), so it lines up with Details. On the full profile, the wrappers for this layout are `display: contents`, so they change nothing there.
- The edit bar at the bottom of the profile stays, so you can edit your profile from the Learn view.

`ProfileActivity` reads the public forum API (`GATSBY_SQUEAK_API_HOST`):

| Part | Data |
| --- | --- |
| Tiles | Replies, questions, and solutions are one count request each. A solution is a reply that a thread names as its `resolvedBy`. Replies have no upvote count, so the upvotes tile reads every reply with its `upvoteProfiles`, 100 at a time. It stops after 10 requests and shows the total as a floor, such as "1,200+". All counts leave out archived threads |
| Recent posts | Your newest questions and replies, merged by date, 3 at a time, with Show more activity. It leaves out replies with no `createdAt` (a few old ones), because a newest-first sort puts them first. Strapi keeps which reply solved a thread but not when, so a solution is a label on the reply. Your join date (`createdAt` on the profile) ends the list |
| Pocket guides | `YourGuides` from `YourLearning.tsx`: the guides you started, as covers with their progress, from this browser and `learnProgress` on your profile. Only you can read your progress, so it shows only on your own profile |

These are not tracked, so the section leaves them out: a monthly top replier rank, when you earned an achievement, video plays, copied prompts, event RSVPs, merch orders, and when you read a chapter.

## Search

Each section has its own search on the page, so a reader searches only that section. `LearnHome` passes `hideSidebarSearch` to `ReaderView`, so the sidebar has no search box. Search fields use the `pill` appearance of `UI/SearchInput`. The prompt library filters by product with a `RadixUI/Select` next to the search, the same pattern as the integrations library.

## Pocket guides

The search matches each volume's title and description. The collection is one grid. When there are more volumes, group them into shelves by topic.

## Ways to jump in

The Community page links out to the other pages instead of repeating them, in the same `WaysIn` row as the Learn home. Each line is live where there is real data, and falls back to a plain line while it loads:

- **Ask** names the first askers still waiting. `useWaitingConversations` keeps threads from the last 30 days that are not resolved, archived, or locked, have 3 replies or fewer, are not in #introductions or #shipping-and-learning, were not started by staff (a team or a `startDate`), and have no reply from a profile other than the author or staff. Strapi cannot compare a reply's profile with the thread's author, so the last rule runs in the browser on the 20 threads with the fewest replies.
- **Hang out** gives the Discord online count from the live feed below, and the next session (or the one live now) from the sessions feed.
- **Share** links to the `shipping-and-learning` forum topic and names its newest thread, from a one-thread read.

## Discord sessions feed

Discord scheduled events that start in the next 7 days, from the `discord_upcoming_sessions` PostHog Endpoint (project 2) through the Gatsby function `src/api/discord-sessions.ts`. The function groups the rows by event id, so a weekly series is one session with its next start times. The edge caches the feed for 15 minutes and can serve it stale for one more hour, so the hook drops each start time one hour after it starts, sorts the sessions again by their next start, and removes the Live stamp from an event whose next start is still ahead. A clock store, read with `useSyncExternalStore`, ticks once a minute, so this also happens while the page stays open. The hook fetches the feed again every 5 minutes, so a session that a host starts after the page loads gets its Live stamp.

- **Calendar.** `?format=ics` returns the same feed as an iCalendar file, one event per start, for the Subscribe link on `/community/discord`. The link points at `/calendar/discord.ics`, a rewrite in `vercel.json`, so a rename of the function does not break subscriptions. Only Vercel applies the rewrite: on the Gatsby dev server, test the file at `/api/discord-sessions?format=ics`. The text escapes `\`, `;`, `,`, and line breaks, so an event name cannot add calendar lines. The session length and timestamp format come from `src/lib/discordCalendar.ts`, which the Add to calendar link also uses.
- **Untrusted text.** The function treats the event text as untrusted. It normalizes each `url` and keeps a row only when the url is a PostHog Discord event link (`https://discord.com/events/1465397904901673123/<event id>`), and drops an occurrence id from the end of the url, so Join opens the event for every start, the name, channel, and location are each 100 characters or fewer (Discord's own limits), and the start time is valid. One bad row does not hide the other sessions. When a column is missing from the Endpoint, or when no row passes these checks, the function returns a 502. The components render all text as plain text and link only to `url`. Keep these rules.

## Your learning

The page is private to the reader. Progress is the chapter progress saved in this browser together with the `learnProgress` of the signed-in profile. A chapter counts when it is a numbered page of `useBookPages`. Below the heading the page is empty during the server render and hydration, because the browser progress cannot be read yet. After hydration the covers show from the progress known so far, and the profile progress joins it when `useUser` finishes. The covers do not wait for `useUser`, because `isValidating` stays `true` when the profile request fails. The no-guides line, the sign-in line, and the questions wait until `isValidating` is `false`, so a returning reader never sees the no-guides line before their covers. The questions are last, so nothing moves when they arrive.

- **Covers.** One `Cover` per guide in progress, with a progress bar and the chapter count under each. The bar uses the volume's `token`, the product color of the cover's spine, so the two always match. The `your_learning` placement hides the guide count on the cover, because the chapter count under it is the number that matters here. The grid fills each row with covers at least `9.5rem` wide, so all seven guides fit in two rows in a wide window. A cover opens the next unread chapter. Guides the reader has not started are left out, because the shelf at `/learn` lists them. A fully read guide keeps its cover, with a "Mark as completed" button in place of the chapter count. The button plays the site confetti, stamps the cover "Completed", and the cover flies off while the other covers slide into its place (`framer-motion` exit and layout animations, reduced to fades when the reader asks for reduced motion). It saves the volume id under the `_completed` key of the chapter progress, so it syncs to the profile with the chapters. A completed guide is left out of the grid only while it has no unread chapter, so a chapter added later brings its cover back. Only a click plays the stamp and the fly-off; a completion that arrives with the profile from another device removes the cover at once. Completed guides still count as started for the questions. With no guide left in the grid, one line links to the shelf, and it says whether the reader completed every guide they started or has not started one.
- **Questions you can help with.** Up to three open forum questions that have the forum tag of a product whose guide the reader started, as forum feed rows (`Forum/PostRow`). Signed-in readers only. The group is absent when there are no questions. A signed-out reader sees one sign-in line in its place.

## Thank you

Up to four thank-yous to community members who recently answered other members' forum questions. `ThankYou` reads the threads active in the last 30 days with `useQuestions`, with only those days' replies populated, and groups them with `communityRepliesByReplier` from `LearnForum.tsx`. It counts the same replies as squeak-strapi PR #286: published replies on threads that are not archived, leaving out staff (a team or a `startDate`), PostHog AI (`GATSBY_AI_PROFILE_ID`), replies to the member's own thread, and #introductions. It keeps replies of 80 characters or more, so a one-line follow-up does not earn a card; when no reply is that long, it keeps them all, so the section still shows the latest members. Each card names up to two members the person helped, quotes their reply that resolved a thread (with a Solved it stamp) or else their latest reply, and links to that thread. The four cards whose quoted reply is newest show, newest first, with no counts, so no card reads as a score. The section renders nothing until the read settles, when it fails, or when 30 days have no counted replies; it is the last section of the Learn home, under the corkboard, so nothing shifts. The read loads up to ten pages of 100 threads and stops at the first short page. `sourceForumContributors` in `gatsby/sourceNodes.ts` still creates `ForumContributor` nodes that nothing reads now; removing it is a `gatsby/` change that needs a maintainer's OK.

Members appear without opting in. An opt-out is not built yet.

## Discord live feed

`useDiscordLive` reads `/api/discord-live` (`src/api/discord-live.ts`), which proxies the Discord bot's public status feed (`GET /public/discord-live` in PostHog/discord-bot) and caches it at the edge for 30 seconds. The bot reads the voice headcount fresh on every request; counts and titles are cached in the bot for a minute. The feed has the online and member counts, the headcount in the coworking voice channel, and recent conversation titles. The bot picks the voice channel and the conversation channels with `PUBLIC_VOICE_CHANNEL_ID` and `PUBLIC_CONVO_CHANNEL_IDS` in its Kubernetes config (PostHog/charts, `apps/discord-bot/values.yaml`). Set `DISCORD_BOT_URL` to point the route at another bot. When the bot does not answer, the route returns empty counts and no convos, and the page hides the counts and shows the schedule.

`MemberSpotlight` (Discorder of the week) reads `contents/learn/discorder-of-the-week.json`, so a weekly swap is a content PR. Before you publish a member, get their OK, their avatar, and their words, and set `sample` to `false` to hide the "Sample data" badge. Put the avatar on Cloudinary and use its URL. Role colors are keys (`teal`, `tangerine`, `violet`, `blue`, `yellow`, `green`, `coral`), not class names. Reactions are set by hand.

## Creators

`LearnCreators` reads `contents/learn/creators.json`, so a swap is a content PR. Creators also make videos about other tools, so the main links (the thumbnail and the title) go to the video about PostHog. Only the creator's name, avatar, and socials go to their channel:

- `featured`: the first video is the banner, the next two are the cards. Each one has the YouTube video id, the title, the creator, an avatar, an optional `note` (why the team picked it, shown on the banner only), and optional `socials`. Socials show small, under the video. Platforms are `youtube`, `x`, `tiktok`, `instagram`, and `linkedin`. Check each handle on the platform before you add it.
- `channel` (every video): the creator's channel. The creator's name and avatar link to it. Titles and thumbnails always link to the video.
- `more`: videos with only the id, the title, the creator, and the channel, in two columns. The page shows every one.
- Thumbnails come from YouTube (`i.ytimg.com/vi/<id>/hqdefault.jpg`). Titles and thumbnails link to `youtube.com/watch?v=<id>`. When PostHog comes up partway through a long video, add `&t=<seconds>` to the link in code, or add a field for it.
- Put titles in sentence case. Put avatars in `static/images/learn/` (or on Cloudinary) and use the path. Without an avatar, the creator's first letter shows.
- A `HoggieCallout` (the selfie hoggie) that asks creators to get in touch can end the page. It stays hidden until `GET_IN_TOUCH_URL` in `LearnCreators.tsx` is set, because there is no creator inbox or page yet. Set it to show the callout.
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

- A copy in the prompt library sends `learn_prompt_copied` with `surface: 'prompt_library'`, the volume, and the prompt's `resource`.
- The Your learning link next to the Pocket guides heading sends `pocket_guide_interaction` with `kind: 'your_learning_link_click'` and `placement: 'learn_home'`, the same event as the shelf link on `/docs`.
- Explore Twig sends `learn_resource_selected` with `surface: 'learn_home'`, then hands off to Twig with `handOffToTwig`.

## Home

`/learn` loads straight into the home. The hero's TV plays the Learn sting when someone presses play.

### The Learn sting

The hero's TV (`Show/HeroTv.tsx`) shows analog static (`Show/WaveStatic.tsx`): wavy bands in brand colours with noise and scanlines, drawn on a 96×72 canvas at about 24 fps and scaled up with hard pixels. A big yellow play button (brand yellow, `#FFA81C`) sits on the screen. Pressing it starts the show (`Show/index.tsx`), over the whole Reader view, sidebar included:

1. The page dims and the camera pushes into the TV's screen until the static fills the window. As it does, the "How to PostHog" tape loads into the slot and the door shuts behind it.
2. The Learn sting plays full window, with sound (hosted on Wistia, media `yw2fwhga4x`, learn-bumper, `STING_SRC` in `Show/index.tsx`, 1080p, 11.95 s, a placeholder for the intro video). The click starts and stops the video at once, so the browser lets it play with sound a moment later.
3. The camera pulls back to the whole TV in the page's own colour, and the "How to PostHog" tape ejects again.
4. The TV glides back to its spot in the hero: quick off the mark, then a glide to a stop, on a slight arc, with a small lean. The hero's own TV hides while the show runs and takes over when it lands, drawn exactly the same, so neither hand-over shows. It can be played again.

Timing, in `Show/showFrame.ts`: push-in 0.9 s, static 0.3 s, video 11.95 s (`VIDEO_MS`, the sting's own length), pull-back 1.2 s, eject 0.8 s, a 0.3 s beat, landing 0.8 s. To swap in another video, upload it to Wistia, set `STING_SRC` to its 1080p mp4 address (see the comment on `STING_SRC`), and set `VIDEO_MS` to its length in ms.

- **Over the window.** The show is portaled into the Reader view it's in (`[data-app="ReaderView"]`) and stays hidden there until play is pressed. Outside a Reader view it covers the page.
- **Loading.** The sting is about 7 MB, so its video loads only its metadata at first. When the pointer moves onto play, or play gets keyboard focus, the video starts to load in full (`warm`). A reader who never goes near play does not download it.
- **Colour.** The room around the TV is the page's own background (the first ancestor with an opaque background colour).
- **Camera moves.** The push-in, the pull-back, and the landing move the screen's centre and change the scale evenly in log space, so each reads as one camera move. The push-in and pull-back use smootherstep. The landing uses `cubic-bezier(0.3, 0, 0.1, 1)`, adds an arc of 8% of the distance and a lean of up to 5°, and never overshoots. The show measures the hero TV when play is pressed, and again as the TV heads home.
- **Motion rules.** The TV, the tape, and the flap are rigid: they never squash, stretch, or bounce. Everything eases out.
- **Skip** jumps to the end of the video; the camera still pulls back and the TV still lands. With reduced motion the static is still, and the sting plays without the camera moves.
- **Art.** `Show/art/`, imported by the component so the bundler serves it. `tv.png` has the screen and the slot cut out, so the screen and the slot can be drawn behind them. The tape's label is Permanent Marker (`PermanentMarker-latin.woff2`, Apache License 2.0). Move the art to Cloudinary before merging.

### The home sections

Each section eases in as it scrolls into view (`.learn-reveal` in `Show/show.css`).

- **The hero:** "Learn to build better products", with "build better" in the same highlight as the homepage headline, and the TV on its right.
- **Read, Watch, Prompt, Play** (`WaysIn.tsx`): the four ways into Learn's content, in one compact row. Each is a word with the same icon and colour as its sidebar item and one line, and links to its section.
- **Learn with friends** (`Corkboard.tsx`): a corkboard drawn to the Hoglitos illustration guide (the Hoglitos Figma file, "illustration guide" page), like the TV:
    - One monoline: every outline is black and 1.5px, which matches the TV's lines at the size the hero shows it.
    - Flat colours and no highlights. Shadows are black at 24% opacity, drawn as flat shapes.
    - The board and pins are the guide's own, from the corkboard in its examples ("2025 looking back"): a square wood frame (`#C58645`) around rounded cork (`#E39F5C`) with a fine brown grain and no shadow, and pushpins drawn as two outlined circles, the lighter on top and the darker behind, with a grey needle. The pins come in the guide's blue, red, and orange, plus a yellow one for the sign. The board and pins keep the guide's heavier line, 3px at the size the page shows the board; the pieces keep the 1.5px monoline.
    - No CTAs on the pieces: each whole piece is the link, and lifts on hover.
    - Builder events, as a pinned roll ticket: admit one, a serial number, and a perforated stub with a notch cut at each end. The ticket's paper is an SVG path, so the notches are real holes in every browser. It links to `/events?sidenav=learn`.
    - There's one of each piece: each is a way into its section of the site, not a list of what's in it.
    - The title: "Community", handwritten in Permanent Marker on a hand-cut strip of white paper (`CommunitySign`), pinned at the top of the cork with the yellow pin. It's the board's `h2`.
    - The community checklist (`CommunityChecklist`): a to-do list on a corn blue notepad (`#ABE1F2`, with the next sheet peeking out behind), pinned at the bottom of the cork and hanging off the frame. It reads the signed-in profile from `useUser`. "Visit PostHog.com" is always ticked. "Create community profile" is ticked once someone is signed in, and under it the board says hi by first name. "Post in the forum" is ticked once the profile has a forum post or reply (`useHasForumActivity`: a one-row `/api/questions` count, fetched only when signed in). "Connect Discord" is ticked once a Discord account is connected to the profile (`profile.discordId`, the same check as Connected accounts). The ticks and the hello are red marker (coral `darker`, `#F00008`). Until it's done, "Create community profile" is a button that opens sign in. The forum and Discord steps aren't links, because the sticky note and the personals ad already are.
    - The forum, advertised on a square sticky note (lemon paper) with its bottom right corner curled, and two short paragraphs. It links to `/community/forum`, the Learn forum page.
    - Build mode, the newsletter, as a tear-off flyer in Build mode's brand (the real Build mode logo from `BuildMode/Masthead.tsx`, grid paper `#DBEFF4`, and the orange `#F2490C` on the peach highlight `#FFE1D2`, from the Newsletter Graphics Figma file), with the far right tab already gone. Clicking it tears off another tab, then opens `/newsletter?sidenav=learn`.
    - The startup program, as a clipped coupon on teal paper: $50,000 of PostHog for 12 months, with the real eligibility from `/startups` as its fine print, and a barcode. Pinned, and it links to `/startups?sidenav=learn`.
    - The Discord, as a personals ad ("Lonely hog seeks builders") clipped from a newspaper's classifieds: newsprint, serif type, scissor-cut edges, the Discord logo (`IconDiscord` from `OSIcons`), and taped up. It links to `/community/discord`, the Learn Discord page, which has the invite.
    - PostHog on campus, as a felt college pennant: one colour of cobalt felt, "POSTHOG STUDENTS" in big white lettering, a white binding along the wide end, and ribbon ties. It links to `/students?sidenav=learn`.
    - Hogpatch, as a map clipping (`HogpatchMap`): the streets around it drawn as city blocks, so the roads are the white gaps, plus the bay, a park, and one pin labelled HOGPATCH, with no street names or landmarks. A coral scribble circles the pin, fixed rather than animated, in the handwriting style of the site's `RoughAnnotation`. It's drawn inside the map's SVG, not with rough-notation, because rough-notation measures the page and the board is scaled. Pinned, and it links to `/hogpatch?sidenav=learn`.
    - Layout: one fixed arrangement (`PLACES`, in px at an 820 × 628 design size), from the "Corkboard – Community" design on the Learn v2 page of the Learn platform Figma file, scaled to the board's full width, so zooming or resizing scales everything together and nothing moves. Top: the sign. Then the pennant with the map on it, the flyer, and the Discord ad. Bottom: the sticky note, the coupon, and the ticket on the coupon's edge. The pennant, map, sticky note, coupon, flyer, and ad are drawn 10% bigger than their own size (`PIECE_SCALE`); the sign, ticket (364px wide), and checklist are not. The checklist hangs `CHECKLIST_OVERHANG` px below the board, and the board leaves that much room under it. Nothing covers what another piece says. On a board narrower than 480px (`STACK_BELOW`), the pieces stack instead, with the sign first and the checklist last.
    - Arrange mode (development only): add `?arrange` to the URL, for example `/learn?arrange`, to drag the pieces around the real board. It shows the layout as `PLACES`, with a button to copy it; paste it over `PLACES` in `Corkboard.tsx`.
