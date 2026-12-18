# Learn home

The Learn home at `/learn`. It uses the Reader template: a docs-style sidebar on the left and one section in the main column.

## Pages

| Route | Page file | Section |
| --- | --- | --- |
| `/learn` | `src/pages/learn/index.tsx` | Pocket guides: one collection of every published volume |
| `/learn/videos` | `src/pages/learn/videos/index.tsx` | Videos: `LearnTV/VideoLibrary`, a poster card for each video in groups, with a product filter. See [`LearnTV`](../LearnTV/README.md#videos-page) |
| `/learn/prompts` | `src/pages/learn/prompts.tsx` | Prompt library: every prompt from `learnPrompts.ts`, with search and a product filter |
| `/learn/playground` | `src/pages/learn/playground.tsx` | Tinker with Twig: an Explore Twig link and a preview of Twig with its PostHog panel |
| `/learn/friends` | `src/pages/learn/friends.tsx` | Learn with friends: a Discord card, then Shipping & learning, then open forum conversations, then Cracked contributors |
| `/learn/you` | `src/pages/learn/you.tsx` | Your learning: the reader's guide progress and forum questions they can answer |

Each page renders `<LearnHome section="..." />`. Every section shows the same sidebar. Every section except Your learning shows the hero.

### Pages from elsewhere on the site

Pages outside `/learn` can show the Learn sidebar. They keep their own URLs, so they keep their search ranking, and analytics count them as one page. With `?sidenav=learn` in the URL, they show the Learn sidebar:

- `withLearnSidebar(path)` (in `LearnSidebar.tsx`) makes the link.
- `useLearnSidebar()` returns `<LearnSidebar />` when the window's URL has the query, or undefined. The page passes it to its `ReaderView` as `leftSidebar`, with `hideLeftSidebar={!learnSidebar}`. A page without a `ReaderView` can check `useHasLearnSidebar()` and render its content in `LearnLayout` (the Learn window).
- The SEO component makes the canonical URL from the path only, so `/startups?sidenav=learn` has the canonical URL `/startups`.
- The hook reads the query from the page's own window (`appWindow.location`). A window that is already open picks up the query when it comes to the front.
- Prebuilt HTML has no query string. When a reader opens a `?sidenav=learn` link from outside the site, the page shows without the sidebar until React loads, and then the sidebar appears. Links inside the site render with the sidebar from the start.
- Links on these pages do not keep the query, so the reader leaves Learn when they follow one.

To add a page, call `useLearnSidebar()` in it and link to it with `withLearnSidebar()`.

## Files

| File | Contents |
| --- | --- |
| `index.tsx` | `LearnHome`: SEO, the sections in `LearnLayout`, the hero, and the pocket guide collection |
| `LearnSidebar.tsx` | The sidebar items, `LearnSidebar`, and `LearnLayout` (the Learn window), and `withLearnSidebar`, `useHasLearnSidebar`, and `useLearnSidebar` for pages from elsewhere on the site. It is a small file, because those pages import it |
| `PromptLibrary.tsx` | The prompt library. It reads `LEARN_PROMPT_SETS` and `learnPrompts()`, so it copies the same text as the product prompt pages. Each prompt is a `Learn/PromptSnippet`. Each product heading uses the product's icon and color from `useProduct()`, the same as the Products menu |
| `PlaygroundPreview.tsx` | The Playground section. The preview is a screenshot of twig.com with the PostHog Playground open (on Cloudinary), in a browser frame. Retake it when Twig's Playground changes |
| `LearnWithFriends.tsx` | The Learn with friends section: the heading, the Discord card, Shipping & learning, open forum conversations, and Cracked contributors, in one column |
| `OpenConversations.tsx` | Open forum conversations, below Shipping & learning on `/learn/friends` |
| `YourLearning.tsx` | The Your learning section |
| `ShippingAndLearning.tsx` | The Shipping & learning section below the Discord card on `/learn/friends` |
| `Helpers.tsx` | The Cracked contributors section, below open forum conversations on `/learn/friends` |
| `LiveSessions.tsx` | The Live sessions section on `/learn/friends`, between the Discord card and Shipping & learning: one admission ticket per upcoming Discord event |
| `NextLiveSession.tsx` | The "Next live session" strip in the hero, under the start links |
| `useDiscordSessions.ts` | The shared `useSWR` hook for `/api/discord-sessions`, and the time labels in the reader's time zone |

## Sidebar

The sidebar is a `TreeMenu` with `appearance="sidebar"`.

- **Videos** links to `/learn/videos`.
- **Learn with friends** links to `/learn/friends`. It keeps the Discord icon, and the Discord invite is the card at the top of that page.
- **Founders hub** links to the existing `/founders` page. Learn does not have its own Founders hub.

## Search

Each section has its own search on the page, so a reader searches only that section. `LearnHome` passes `hideSidebarSearch` to `ReaderView`, so the sidebar has no search box. Search fields use the `pill` appearance of `UI/SearchInput`. The prompt library filters by product with a `RadixUI/Select` next to the search, the same pattern as the integrations library.

## Pocket guides

The search matches each volume's title and description. The collection is one grid. When there are more volumes, group them into shelves by topic.

## Open forum conversations

Up to five open forum threads where one more reply still helps, as forum feed rows (`Forum/PostRow`) with the topic shown. A thread shows when all of these are true:

- It is from the last 30 days, is not resolved, archived, or locked, and has 3 replies or fewer.
- It is not in #introductions or #shipping-and-learning.
- Staff did not start it. Staff is a profile with a team or a `startDate`.
- No profile other than the author's has replied, except staff.

`useQuestions` applies every rule except the last one, because a Strapi filter cannot compare a reply's profile with the thread's author. The query gets the 20 threads with the fewest replies, newest first, and the section removes the threads with a community reply. While it loads, the section shows 5 placeholder rows with the same geometry as the rows, so nothing moves when the threads arrive. When no thread qualifies or the request fails, the section keeps that geometry and shows one line in place of the rows.

## Shipping & learning

The newest 6 posts of the `shipping-and-learning` forum topic, newest published first, as they are: no staff filter and no title filter. The posts are pinned to a board, the physical-object style of the Learn home (the Prompts frame of the Learn Figma file). A post without an image is a sticky note. Its paper is one of the 12 `lighter` brand colors of `@posthog/brand` (the 300 shades of brand.posthog.com), picked by the post id, so a post keeps its color. The text stays black, because the paper is light in both color modes. A post whose body has an https markdown image is a polaroid of the first one. Notes and polaroids have no pins or tape. Both forms have one footprint: a 2-line title, one 16:9 slot (the excerpt on a note, the photo on a polaroid), and one meta line (avatar and name, then the comment count). So every item in a row has the same height, whatever its title, excerpt, or image. The excerpt fills its slot: a container query sets its line clamp to the number of lines the slot holds at its width. Notes tilt by less than 1 degree.

- **Images.** The photo fills the slot (`object-cover`). A Cloudinary image is requested at 800x450, twice the widest slot, and an animated GIF as its first frame only (`pg_1`). The alt text is the markdown alt, or the post subject when that alt is empty or a file name, which the forum editor writes for every upload. An image that fails to load turns its polaroid into a note of the same size.
- **No layout shift.** While the posts load, the section shows 6 placeholder notes with the final geometry, and the heading keeps its line height. The "Share yours" text reserves 2 lines, so the web font swap does not change the row height.
- The title links to the thread, and the whole item is its click target. The heading is the topic's label from the posts, so a renamed topic renames the section. "Share yours" opens `/forum/new` with the topic selected. It is a disabled button until the posts load, because the new post form needs the topic id and the posts carry it. With no posts, or when the request fails, the section keeps the geometry of the placeholder notes and shows one line in their place. Featured builds and structured fields are not built yet.

Both forum sections decide their state at the first settle of their request. SWR retries a failed request with `isLoading` set again, so a section that followed `isFirstLoad` would bring its placeholders back on every retry and remove them again.

## Live sessions

Upcoming Discord scheduled events, from the `discord_upcoming_sessions` PostHog Endpoint (project 2) through the Gatsby function `src/api/discord-sessions.ts`. The function groups the rows by event id, so a weekly series is one session with its next start times. The edge caches the feed for 15 minutes and can serve it stale for one more hour, so the hook drops each start time one hour after it starts, sorts the sessions again by their next start, and removes the Live stamp from an event whose next start is still ahead. A clock store, read with `useSyncExternalStore`, ticks once a minute, so this also happens while the page stays open. The hook fetches the feed again every 5 minutes, so a session that a host starts after the page loads gets its Live stamp.

- **Untrusted text.** The function treats the event text as untrusted. It normalizes each `url` and keeps a row only when the url is a PostHog Discord event link (`https://discord.com/events/1465397904901673123/<event id>`), and drops an occurrence id from the end of the url, so Join opens the event for every start, the name, channel, and location are each 100 characters or fewer (Discord's own limits), and the start time is valid. One bad row does not hide the other sessions. When a column is missing from the Endpoint, or when no row passes these checks, the function returns a 502. The components render all text as plain text and link only to `url`. Keep these rules.
- **Loading.** The server render has no reader time zone, so the skeleton prints fixed placeholder text (`PLACEHOLDER_TIME_LABELS`) in place of a formatted date. The skeleton has the final geometry, so nothing moves when the feed arrives.
- **Empty or failed feed.** The section never collapses. It shows one ticket at the same geometry: "Nothing scheduled right now" for an empty feed, or "Sessions didn't load" for a failed one. Its stub links to the Discord invite (accessible name "Join the PostHog Discord"). A failed feed never says that nothing is scheduled.
- **Ticket.** The tear-off stub is the only link: label "Join", accessible name "Join <event> on Discord", new tab. Hover and focus tear it 3px without a transition, and it eases back on leave. With reduced motion, the perforation darkens instead. An active event has a blue "Live" stamp.

## Hero

- `LearnLogo` is the "PostHog Learn" lockup: the hedgehog logomark from `@posthog/brand/logo`, then "PostHog Learn" in RoundHog (`font-rounded`). The mark size, gap, and baseline follow the brand's landscape lockup. Dark mode uses the mono white mark, the same as the homepage.
- "data and agents" uses the same highlight classes as the homepage headline (`Home/HeroCopy`).
- The start links open the Product Analytics pocket guide and the Product Analytics starter prompt.
- `NextLiveSession` shows the Discord session that is live now, or else the soonest one, from the same feed as Live sessions. It has "Join on Discord" and "Add to calendar" (a Google Calendar template with a one-hour length). It keeps its height in every state. When the feed is empty or fails, it shows the same copy as the fallback ticket, "Join on Discord" opens the Discord invite, and "Add to calendar" stays in place but is disabled.

## Your learning

The page is private to the reader, and the hero is not shown on it. Progress is the chapter progress saved in this browser together with the `learnProgress` of the signed-in profile. A chapter counts when it is a numbered page of `useBookPages`. Below the heading the page is empty during the server render and hydration, because the browser progress cannot be read yet. After hydration the covers show from the progress known so far, and the profile progress joins it when `useUser` finishes. The covers do not wait for `useUser`, because `isValidating` stays `true` when the profile request fails. The no-guides line, the sign-in line, and the questions wait until `isValidating` is `false`, so a returning reader never sees the no-guides line before their covers. The questions are last, so nothing moves when they arrive.

- **Covers.** One `Cover` per guide in progress, with a progress bar and the chapter count under each. The bar uses the volume's `token`, the product color of the cover's spine, so the two always match. The `your_learning` placement hides the guide count on the cover, because the chapter count under it is the number that matters here. The grid fills each row with covers at least `9.5rem` wide, so all seven guides fit in two rows in a wide window. A cover opens the next unread chapter. Guides the reader has not started are left out, because the shelf at `/learn` lists them. A fully read guide keeps its cover, with a "Mark as completed" button in place of the chapter count. The button plays the site confetti, stamps the cover "Completed", and the cover flies off while the other covers slide into its place (`framer-motion` exit and layout animations, reduced to fades when the reader asks for reduced motion). It saves the volume id under the `_completed` key of the chapter progress, so it syncs to the profile with the chapters. A completed guide is left out of the grid only while it has no unread chapter, so a chapter added later brings its cover back. Only a click plays the stamp and the fly-off; a completion that arrives with the profile from another device removes the cover at once. Completed guides still count as started for the questions. With no guide left in the grid, one line links to the shelf, and it says whether the reader completed every guide they started or has not started one.
- **Questions you can help with.** Up to three open forum questions that have the forum tag of a product whose guide the reader started, as forum feed rows (`Forum/PostRow`). Signed-in readers only. The group is absent when there are no questions. A signed-out reader sees one sign-in line in its place.

## Cracked contributors

A thank-you to community members who answered other members' forum questions in the current UTC month. `sourceForumContributors` in `gatsby/sourceNodes.ts` reads the month's replies from the public `GET /api/replies` at build time and creates one `ForumContributor` node per member, so the data is as fresh as the last build and the section has no loading state. It applies the same rule as squeak-strapi PR #286: it counts published replies on published questions that are not archived, and leaves out staff (a team or a `startDate`), the AI profile (`GATSBY_AI_PROFILE_ID`), replies to the member's own question, and #introductions. The public API cannot filter on a blocked user; blocking a user unpublishes their replies, so they do not count. The build keeps the eight members with the most replies. The section sorts them by first name and shows no reply counts, so no card reads as a rank or a score. Each card links the name to the profile and the member's top forum topic to that topic. The section is not rendered when the build made no nodes: no `GATSBY_SQUEAK_API_HOST`, a failed fetch, or a month with no replies yet.

Members appear without opting in. An opt-out is not built yet.

## Analytics

- A copy in the prompt library sends `learn_prompt_copied` with `surface: 'prompt_library'`, the volume, and the prompt's `resource`.
- The Your learning link next to the Pocket guides heading sends `pocket_guide_interaction` with `kind: 'your_learning_link_click'` and `placement: 'learn_home'`, the same event as the shelf link on `/docs`.
- Explore Twig sends `learn_resource_selected` with `surface: 'learn_home'`, then hands off to Twig with `handOffToTwig`.
