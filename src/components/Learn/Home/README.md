# Learn home

The Learn home at `/learn`. It uses the Reader template: a docs-style sidebar on the left and one section in the main column.

## Pages

| Route | Page file | Section |
| --- | --- | --- |
| `/learn` | `src/pages/learn/index.tsx` | Pocket guides: one collection of every published volume |
| `/learn/videos` | `src/pages/learn/videos/index.tsx` | Videos: `LearnTV/VideoLibrary` with every Learn TV video, grouped by product. Each card opens the video in its own window. See [`LearnTV`](../LearnTV/README.md) |
| `/learn/prompts` | `src/pages/learn/prompts.tsx` | Prompt library: every prompt from `learnPrompts.ts`, with search and a product filter |
| `/learn/playground` | `src/pages/learn/playground.tsx` | Tinker with Twig: an Explore Twig link and a preview of Twig with its PostHog panel |
| `/learn/friends` | `src/pages/learn/friends.tsx` | Community: Shipped by friends, This week and In person, Waiting for a community reply, Last session, and Thank you |
| `/learn/forum` | `src/pages/learn/forum.tsx` | Forum: Live on the forum (this week, the busiest thread, a ticker of the latest replies), Trending for you, Debate of the month, Answer of the month, and Top repliers this month. It reads the forum and posts nothing |
| `/learn/discord` | `src/pages/learn/discord.tsx` | Discord: Live on Discord (or Up next when nobody is in voice), Discorder of the week, then Recent convos |
| `/learn/you` | `src/pages/learn/you.tsx` | Your learning: the reader's guide progress and forum questions they can answer |
| `/learn/home`, `/learn/partners`, `/learn/newsletter`, `/learn/startup-credits`, `/learn/events`, `/learn/hogpatch`, `/learn/campus`, `/learn/profile`, `/learn/activity`, `/learn/stats` | `src/pages/learn/<slug>.tsx` | Blank pages: only a heading and a description, from `PLACEHOLDER_SECTIONS` in `index.tsx`. Add the content of a page there |

Each page renders `<LearnHome section="..." />`. Every section shows the same sidebar.

## Files

| File | Contents |
| --- | --- |
| `index.tsx` | `LearnHome`: SEO, the `ReaderView` shell, the sidebar items, and the pocket guide collection |
| `PromptLibrary.tsx` | The prompt library. It reads `LEARN_PROMPT_SETS` and `learnPrompts()`, so it copies the same text as the product prompt pages. Each prompt is a `Learn/PromptSnippet`. Each product heading uses the product's icon and color from `useProduct()`, the same as the Products menu |
| `PlaygroundPreview.tsx` | The Playground section. The preview is a screenshot of twig.com with the PostHog Playground open (on Cloudinary), in a browser frame. Retake it when Twig's Playground changes |
| `LearnWithFriends.tsx` | The Community section (`/learn/friends`): the heading, then Shipped by friends, then This week and In person side by side in a wide window, then the other sections in one column. |
| `LearnDiscord.tsx` | The Discord section: `LiveOnDiscord`, `MemberSpotlight`, then `RecentDiscordConvos`. Never show usernames, avatars, attendee lists, or the Discord widget. Counts and conversation titles from the chosen public channels are fine: members were told in the server and in the terms |
| `LiveOnDiscord.tsx` | The server card (a looping clip of the server, online and member counts) and the coworking voice channel, from `useDiscordLive`. The room card always lists the next 3 session dates from `useDiscordSessions` and the calendar subscribe link. When someone is in voice, a live banner (the headcount, a blinking "On air" sign, and a join button) sits on top. People in voice show only as a number, never names or avatars |
| `MemberSpotlight.tsx` | Discorder of the week, from `contents/learn/discorder-of-the-week.json`: one Discord member, the project they are building, and why the team picked them. Spotlights are opt in: get the member's OK, avatar, and project words before you publish one |
| `RecentDiscordConvos.tsx` | Up to 10 recent conversation titles from the bot's chosen public channels (`useDiscordLive`), filtered by channel. Titles only: the first line of a message or a forum post title, with mentions hidden. No names or avatars |
| `LearnForum.tsx` | Live on the forum. One `useQuestions` read of threads active in the last 30 days, with their replies, feeds Live on the forum, Trending for you, and Top repliers this month. This week counts replies and threads from the last 7 days; builders leave out staff and thread authors. The busiest thread is the one with the most replies in the last day, else this week. Trending for you shows up to 4 other threads: first replied threads from the last 14 days with the questions forum tag (`hasQuestionsTag`) of a guide the reader started (this browser's progress), then threads with the most community replies this week. Every count, card, and ticker item leaves out PostHog AI (`GATSBY_AI_PROFILE_ID`). Avatars without a photo show a silhouette (`ProfileAvatar` `photoOnly`). Debate of the month and Answer of the month come from `contents/learn/forum-picks.json` (permalinks, reply ids, and quotes), so a monthly swap is a content change; a second small read fills in the names, avatars, and Solved state. Top repliers this month ranks the 3 members with the most replies in the same 30-day read, leaving out staff, PostHog AI, and replies on their own threads. |
| `OpenConversations.tsx` | Waiting for a community reply on `/learn/friends`: up to 4 open forum threads |
| `YourLearning.tsx` | The Your learning section |
| `ShippingAndLearning.tsx` | Shipped by friends: the `shipping-and-learning` pinboard, at the top of `/learn/friends` |
| `WaitingThreads.tsx` | `WaitingCard`: a thread with no reply yet, drawn as the asker's speech bubble with how long they have waited. `OpenConversations` uses it |
| `LastSessionRecap.tsx` | Last session, below Waiting for a community reply: a staff memo of the last Discord session. Its text comes from `contents/learn/session-recap.json`, so a new recap is a content change. It never quotes member messages |
| `InPersonEvents.tsx` | In person: up to 4 upcoming public, in-person events from the Strapi `/api/events`, through `useUpcomingEvents.ts` |
| `useUpcomingEvents.ts` | One `useSWR` request for events from today on. It does not reuse `useEvents` from `src/pages/events.tsx`, which loads every event with photos and shows an error toast |
| `Helpers.tsx` | Thank you, below Last session: one `ThankYouPostcard` per member |
| `LiveSessions.tsx` | This week: one admission ticket per Discord event that starts in the next 7 days, and a link to the Discord page |
| `useDiscordSessions.ts` | The shared `useSWR` hook for `/api/discord-sessions`, and the time labels in the reader's time zone |

## Sidebar

The sidebar is a `TreeMenu` with `appearance="sidebar"`.

- **Videos** links to `/learn/videos`.
- The groups follow the "Sidenav v2" frame in the Learn-platform Figma file (`2060:165`): Learn, Learn with friends, Founders and builders, and For you.
- **Community** under Learn with friends links to `/learn/friends`.
- Every item links to a page under `/learn`. Items that do not have content yet link to a blank page (see [Pages](#pages)). **Activity** and **Stats** also show a **Soon** badge.

## Search

Each section has its own search on the page, so a reader searches only that section. `LearnHome` passes `hideSidebarSearch` to `ReaderView`, so the sidebar has no search box. Search fields use the `pill` appearance of `UI/SearchInput`. The prompt library filters by product with a `RadixUI/Select` next to the search, the same pattern as the integrations library.

## Pocket guides

The search matches each volume's title and description. The collection is one grid. When there are more volumes, group them into shelves by topic.

## Waiting for a community reply

Up to four open forum threads where one more reply still helps, as `WaitingCard` speech bubbles. A card says "No replies yet" only when the thread has none; otherwise it gives the count and says none is from the community. A thread shows when all of these are true:

- It is from the last 30 days, is not resolved, archived, or locked, and has 3 replies or fewer.
- It is not in #introductions or #shipping-and-learning.
- Staff did not start it. Staff is a profile with a team or a `startDate`.
- No profile other than the author's has replied, except staff.

`useQuestions` applies every rule except the last one, because a Strapi filter cannot compare a reply's profile with the thread's author. The query gets the 20 threads with the fewest replies, newest first, and the section removes the threads with a community reply. While it loads, the section shows 4 placeholder cards with the same geometry as the cards, so nothing moves when the threads arrive. When no thread qualifies or the request fails, the section keeps that geometry and shows one line in place of the rows.

## Shipped by friends

The newest 6 posts of the `shipping-and-learning` forum topic, newest published first, as they are: no staff filter and no title filter. The posts are pinned to a board, the physical-object style of the Learn home (the Prompts frame of the Learn Figma file). A post without an image is a sticky note. Its paper is one of the 12 `lighter` brand colors of `@posthog/brand` (the 300 shades of brand.posthog.com), picked by the post id, so a post keeps its color. The text stays black, because the paper is light in both color modes. A post whose body has an https markdown image is a polaroid of the first one. Notes and polaroids have no pins or tape. Both forms have one footprint: a 2-line title, one 16:9 slot (the excerpt on a note, the photo on a polaroid), and one meta line (avatar and name, then the comment count). So every item in a row has the same height, whatever its title, excerpt, or image. The excerpt fills its slot: a container query sets its line clamp to the number of lines the slot holds at its width. Notes tilt by less than 1 degree.

- **Images.** The photo fills the slot (`object-cover`). A Cloudinary image is requested at 800x450, twice the widest slot, and an animated GIF as its first frame only (`pg_1`). The alt text is the markdown alt, or the post subject when that alt is empty or a file name, which the forum editor writes for every upload. An image that fails to load turns its polaroid into a note of the same size.
- **No layout shift.** While the posts load, the section shows 6 placeholder notes with the final geometry, and the heading keeps its line height. The "Share yours" text reserves 2 lines, so the web font swap does not change the row height.
- The title links to the thread, and the whole item is its click target. The heading is the topic's label from the posts, so a renamed topic renames the section. "Share yours" opens `/forum/new` with the topic selected. It is a disabled button until the posts load, because the new post form needs the topic id and the posts carry it. With no posts, or when the request fails, the section keeps the geometry of the placeholder notes and shows one line in their place. Featured builds and structured fields are not built yet.

Both forum sections decide their state at the first settle of their request. SWR retries a failed request with `isLoading` set again, so a section that followed `isFirstLoad` would bring its placeholders back on every retry and remove them again.

## This week

Discord scheduled events that start in the next 7 days, from the `discord_upcoming_sessions` PostHog Endpoint (project 2) through the Gatsby function `src/api/discord-sessions.ts`. The function groups the rows by event id, so a weekly series is one session with its next start times. The edge caches the feed for 15 minutes and can serve it stale for one more hour, so the hook drops each start time one hour after it starts, sorts the sessions again by their next start, and removes the Live stamp from an event whose next start is still ahead. A clock store, read with `useSyncExternalStore`, ticks once a minute, so this also happens while the page stays open. The hook fetches the feed again every 5 minutes, so a session that a host starts after the page loads gets its Live stamp.

- **Calendar.** `?format=ics` returns the same feed as an iCalendar file, one event per start, for the Subscribe link on `/learn/discord`. The text escapes `\`, `;`, `,`, and line breaks, so an event name cannot add calendar lines. The session length and timestamp format come from `src/lib/discordCalendar.ts`, which the Add to calendar link also uses.
- **Untrusted text.** The function treats the event text as untrusted. It normalizes each `url` and keeps a row only when the url is a PostHog Discord event link (`https://discord.com/events/1465397904901673123/<event id>`), and drops an occurrence id from the end of the url, so Join opens the event for every start, the name, channel, and location are each 100 characters or fewer (Discord's own limits), and the start time is valid. One bad row does not hide the other sessions. When a column is missing from the Endpoint, or when no row passes these checks, the function returns a 502. The components render all text as plain text and link only to `url`. Keep these rules.
- **Loading.** The server render has no reader time zone, so the skeleton prints fixed placeholder text (`PLACEHOLDER_TIME_LABELS`) in place of a formatted date. The skeleton has the final geometry, so nothing moves when the feed arrives.
- **Empty or failed feed.** The section never collapses. It shows one ticket at the same geometry: "Nothing scheduled right now" for an empty feed, or "Sessions didn't load" for a failed one. Its stub links to the Discord invite (accessible name "Join the PostHog Discord"). A failed feed never says that nothing is scheduled.
- **Ticket.** The tear-off stub is the only link: label "Join", accessible name "Join <event> on Discord", new tab. Hover and focus tear it 3px without a transition, and it eases back on leave. With reduced motion, the perforation darkens instead. An active event has a blue "Live" stamp.

## Your learning

The page is private to the reader. Progress is the chapter progress saved in this browser together with the `learnProgress` of the signed-in profile. A chapter counts when it is a numbered page of `useBookPages`. Below the heading the page is empty during the server render and hydration, because the browser progress cannot be read yet. After hydration the covers show from the progress known so far, and the profile progress joins it when `useUser` finishes. The covers do not wait for `useUser`, because `isValidating` stays `true` when the profile request fails. The no-guides line, the sign-in line, and the questions wait until `isValidating` is `false`, so a returning reader never sees the no-guides line before their covers. The questions are last, so nothing moves when they arrive.

- **Covers.** One `Cover` per guide in progress, with a progress bar and the chapter count under each. The bar uses the volume's `token`, the product color of the cover's spine, so the two always match. The `your_learning` placement hides the guide count on the cover, because the chapter count under it is the number that matters here. The grid fills each row with covers at least `9.5rem` wide, so all seven guides fit in two rows in a wide window. A cover opens the next unread chapter. Guides the reader has not started are left out, because the shelf at `/learn` lists them. A fully read guide keeps its cover, with a "Mark as completed" button in place of the chapter count. The button plays the site confetti, stamps the cover "Completed", and the cover flies off while the other covers slide into its place (`framer-motion` exit and layout animations, reduced to fades when the reader asks for reduced motion). It saves the volume id under the `_completed` key of the chapter progress, so it syncs to the profile with the chapters. A completed guide is left out of the grid only while it has no unread chapter, so a chapter added later brings its cover back. Only a click plays the stamp and the fly-off; a completion that arrives with the profile from another device removes the cover at once. Completed guides still count as started for the questions. With no guide left in the grid, one line links to the shelf, and it says whether the reader completed every guide they started or has not started one.
- **Questions you can help with.** Up to three open forum questions that have the forum tag of a product whose guide the reader started, as forum feed rows (`Forum/PostRow`). Signed-in readers only. The group is absent when there are no questions. A signed-out reader sees one sign-in line in its place.

## Thank you

A thank-you to community members who answered other members' forum questions in the current UTC month. `sourceForumContributors` in `gatsby/sourceNodes.ts` reads the month's replies from the public `GET /api/replies` at build time and creates one `ForumContributor` node per member, so the data is as fresh as the last build and the section has no loading state. It applies the same rule as squeak-strapi PR #286: it counts published replies on published questions that are not archived, and leaves out staff (a team or a `startDate`), the AI profile (`GATSBY_AI_PROFILE_ID`), replies to the member's own question, and #introductions. The public API cannot filter on a blocked user; blocking a user unpublishes their replies, so they do not count. The build keeps every member, with the thread of their latest counted reply. The section sorts them by first name and shows no counts, so no card reads as a rank or a score. Each card links to that one answered thread. The section is not rendered when the build made no nodes: no `GATSBY_SQUEAK_API_HOST`, a failed fetch, or a month with no replies yet.

Members appear without opting in. An opt-out is not built yet.

## Discord live feed

`useDiscordLive` reads `/api/discord-live` (`src/api/discord-live.ts`), which proxies the Discord bot's public status feed (`GET /public/discord-live` in PostHog/discord-bot) and caches it at the edge for 30 seconds. The bot reads the voice headcount fresh on every request; counts and titles are cached in the bot for a minute. The feed has the online and member counts, the headcount in the coworking voice channel, and recent conversation titles. The bot picks the voice channel and the conversation channels with `PUBLIC_VOICE_CHANNEL_ID` and `PUBLIC_CONVO_CHANNEL_IDS` on Render. Set `DISCORD_BOT_URL` to point the route at another bot. When the bot does not answer, the route returns empty counts and no convos, and the page shows dashes and the schedule.

`MemberSpotlight` (Discorder of the week) reads `contents/learn/discorder-of-the-week.json`, so a weekly swap is a content PR. Before you publish a member, get their OK, their avatar, and their words, and set `sample` to `false` to hide the "Sample data" badge. Put the avatar on Cloudinary and use its URL. Role colors are keys (`teal`, `tangerine`, `violet`, `blue`, `yellow`, `green`, `coral`), not class names. Reactions are set by hand.

## Analytics

- A copy in the prompt library sends `learn_prompt_copied` with `surface: 'prompt_library'`, the volume, and the prompt's `resource`.
- The Your learning link next to the Pocket guides heading sends `pocket_guide_interaction` with `kind: 'your_learning_link_click'` and `placement: 'learn_home'`, the same event as the shelf link on `/docs`.
- Explore Twig sends `learn_resource_selected` with `surface: 'learn_home'`, then hands off to Twig with `handOffToTwig`.
