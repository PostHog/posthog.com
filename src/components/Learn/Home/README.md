# Learn home

The Learn home at `/learn`. It uses the Reader template: a docs-style sidebar on the left and one section in the main column.

## Pages

| Route                                                                                                                                                                                                        | Page file                           | Section                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/learn`                                                                                                                                                                                                     | `src/pages/learn/index.tsx`         | Home: the hero with the TV that plays the Learn sting, Read / Watch / Prompt / Play, and the Learn with friends corkboard. See [Home](#home)                     |
| `/learn/pocket-guides`                                                                                                                                                                                       | `src/pages/learn/pocket-guides.tsx` | Pocket guides: one collection of every published volume. Each volume keeps its own URL, such as `/learn/product-analytics`                                       |
| `/learn/videos`                                                                                                                                                                                              | `src/pages/learn/videos/index.tsx`  | Videos: `LearnTV/VideoLibrary` with every Learn TV video, grouped by product. Each card opens the video in its own window. See [`LearnTV`](../LearnTV/README.md) |
| `/learn/prompts`                                                                                                                                                                                             | `src/pages/learn/prompts.tsx`       | Prompt library: every prompt from `learnPrompts.ts`, with search and a product filter                                                                            |
| `/learn/playground`                                                                                                                                                                                          | `src/pages/learn/playground.tsx`    | Tinker with Twig: an Explore Twig link and a preview of Twig with its PostHog panel                                                                              |
| `/learn/friends`                                                                                                                                                                                             | `src/pages/learn/friends.tsx`       | Learn with friends: a Discord card, then Shipping & learning, then open forum conversations, then Cracked contributors                                           |
| `/learn/you`                                                                                                                                                                                                 | `src/pages/learn/you.tsx`           | Your learning: the reader's guide progress and forum questions they can answer                                                                                   |
| `/learn/forum`, `/learn/discord`, `/learn/partners`, `/learn/newsletter`, `/learn/startup-credits`, `/learn/events`, `/learn/hogpatch`, `/learn/campus`, `/learn/profile`, `/learn/activity`, `/learn/stats` | `src/pages/learn/<slug>.tsx`        | Blank pages: only a heading and a description, from `PLACEHOLDER_SECTIONS` in `index.tsx`. Add the content of a page there                                       |

Each page renders `<LearnHome section="..." />`. Every section shows the same sidebar.

## Files

| File                      | Contents                                                                                                                                                                                                                                                                         |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.tsx`               | `LearnHome`: SEO, the `ReaderView` shell, the sidebar items, and the pocket guide collection                                                                                                                                                                                     |
| `HomeLanding.tsx`         | The Home section at `/learn`: the hero and the home sections, each easing in as it scrolls into view                                                                                                                                                                             |
| `WaysIn.tsx`              | Read, Watch, Prompt, Play: the four ways into Learn's content on the Learn home                                                                                                                                                                                                  |
| `Corkboard.tsx`           | The Learn with friends corkboard on the Learn home                                                                                                                                                                                                                               |
| `Show/`                   | The Learn sting: `index.tsx` draws the show, `showFrame.ts` works out every frame from the time, `HeroTv.tsx` is the hero's TV with the play button, `WaveStatic.tsx` its static, `show.css` has the Permanent Marker font and the reveal styles, `art/` has the TV and the font |
| `PromptLibrary.tsx`       | The prompt library. It reads `LEARN_PROMPT_SETS` and `learnPrompts()`, so it copies the same text as the product prompt pages. Each prompt is a `Learn/PromptSnippet`. Each product heading uses the product's icon and color from `useProduct()`, the same as the Products menu |
| `PlaygroundPreview.tsx`   | The Playground section. The preview is a screenshot of twig.com with the PostHog Playground open (on Cloudinary), in a browser frame. Retake it when Twig's Playground changes                                                                                                   |
| `LearnWithFriends.tsx`    | The Learn with friends section: the heading, the Discord card, Shipping & learning, open forum conversations, and Cracked contributors, in one column                                                                                                                            |
| `OpenConversations.tsx`   | Open forum conversations, below Shipping & learning on `/learn/friends`                                                                                                                                                                                                          |
| `YourLearning.tsx`        | The Your learning section                                                                                                                                                                                                                                                        |
| `ShippingAndLearning.tsx` | The Shipping & learning section below the Discord card on `/learn/friends`                                                                                                                                                                                                       |
| `Helpers.tsx`             | The Cracked contributors section, below open forum conversations on `/learn/friends`                                                                                                                                                                                             |
| `LiveSessions.tsx`        | The Live sessions section on `/learn/friends`, between the Discord card and Shipping & learning: one admission ticket per upcoming Discord event                                                                                                                                 |
| `NextLiveSession.tsx`     | The "Next live session" strip. No page on this branch uses it. The Discord page in the stacked PR uses it                                                                                                                                                                        |
| `useDiscordSessions.ts`   | The shared `useSWR` hook for `/api/discord-sessions`, and the time labels in the reader's time zone                                                                                                                                                                              |

## Sidebar

The sidebar is a `TreeMenu` with `appearance="sidebar"`.

- **Videos** links to `/learn/videos`.
- The groups follow the "Sidenav v2" frame in the Learn-platform Figma file (`2060:165`): Learn, Learn with friends, Founders and builders, and For you.
- **Community** under Learn with friends links to `/learn/friends`.
- **Home** sits above the groups, with no heading.
- Every item links to a page under `/learn`. Items that do not have content yet link to a blank page (see [Pages](#pages)). **Activity** and **Stats** also show a **Soon** badge.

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

## Your learning

The page is private to the reader. Progress is the chapter progress saved in this browser together with the `learnProgress` of the signed-in profile. A chapter counts when it is a numbered page of `useBookPages`. Below the heading the page is empty during the server render and hydration, because the browser progress cannot be read yet. After hydration the covers show from the progress known so far, and the profile progress joins it when `useUser` finishes. The covers do not wait for `useUser`, because `isValidating` stays `true` when the profile request fails. The no-guides line, the sign-in line, and the questions wait until `isValidating` is `false`, so a returning reader never sees the no-guides line before their covers. The questions are last, so nothing moves when they arrive.

- **Covers.** One `Cover` per guide in progress, with a progress bar and the chapter count under each. The bar uses the volume's `token`, the product color of the cover's spine, so the two always match. The `your_learning` placement hides the guide count on the cover, because the chapter count under it is the number that matters here. The grid fills each row with covers at least `9.5rem` wide, so all seven guides fit in two rows in a wide window. A cover opens the next unread chapter. Guides the reader has not started are left out, because the shelf at `/learn` lists them. A fully read guide keeps its cover, with a "Mark as completed" button in place of the chapter count. The button plays the site confetti, stamps the cover "Completed", and the cover flies off while the other covers slide into its place (`framer-motion` exit and layout animations, reduced to fades when the reader asks for reduced motion). It saves the volume id under the `_completed` key of the chapter progress, so it syncs to the profile with the chapters. A completed guide is left out of the grid only while it has no unread chapter, so a chapter added later brings its cover back. Only a click plays the stamp and the fly-off; a completion that arrives with the profile from another device removes the cover at once. Completed guides still count as started for the questions. With no guide left in the grid, one line links to the shelf, and it says whether the reader completed every guide they started or has not started one.
- **Questions you can help with.** Up to three open forum questions that have the forum tag of a product whose guide the reader started, as forum feed rows (`Forum/PostRow`). Signed-in readers only. The group is absent when there are no questions. A signed-out reader sees one sign-in line in its place.

## Cracked contributors

A thank-you to community members who answered other members' forum questions in the current UTC month. `sourceForumContributors` in `gatsby/sourceNodes.ts` reads the month's replies from the public `GET /api/replies` at build time and creates one `ForumContributor` node per member, so the data is as fresh as the last build and the section has no loading state. It applies the same rule as squeak-strapi PR #286: it counts published replies on published questions that are not archived, and leaves out staff (a team or a `startDate`), the AI profile (`GATSBY_AI_PROFILE_ID`), replies to the member's own question, and #introductions. The public API cannot filter on a blocked user; blocking a user unpublishes their replies, so they do not count. The build keeps the eight members with the most replies. The section sorts them by first name and shows no reply counts, so no card reads as a rank or a score. Each card links the name to the profile and the member's top forum topic to that topic. The section is not rendered when the build made no nodes: no `GATSBY_SQUEAK_API_HOST`, a failed fetch, or a month with no replies yet.

Members appear without opting in. An opt-out is not built yet.

## Analytics

- A copy in the prompt library sends `learn_prompt_copied` with `surface: 'prompt_library'`, the volume, and the prompt's `resource`.
- The Your learning link next to the Pocket guides heading sends `pocket_guide_interaction` with `kind: 'your_learning_link_click'` and `placement: 'learn_home'`, the same event as the shelf link on `/docs`.
- Explore Twig sends `learn_resource_selected` with `surface: 'learn_home'`, then hands off to Twig with `handOffToTwig`.

## Home

`/learn` loads straight into the home. The hero's TV plays the Learn sting when someone presses play.

### The Learn sting

The hero's TV (`Show/HeroTv.tsx`) shows analog static (`Show/WaveStatic.tsx`): wavy bands in brand colours with noise and scanlines, drawn on a 96×72 canvas at about 24 fps and scaled up with hard pixels. A big yellow play button (brand yellow, `#FFA81C`) sits on the screen. Pressing it starts the show (`Show/index.tsx`), over the whole Reader view, sidebar included:

1. The page dims and the camera pushes into the TV's screen until the static fills the window. As it does, the "How to PostHog" tape loads into the slot and the door shuts behind it.
2. The Learn sting plays full window, with sound (hosted on Wistia, media `k2y6pm6xtg`, `STING_SRC` in `Show/index.tsx`, 11.2 s, a placeholder for the intro video). The click starts and stops the video at once, so the browser lets it play with sound a moment later.
3. The camera pulls back to the whole TV in the page's own colour, and the "How to PostHog" tape ejects again.
4. The TV glides back to its spot in the hero: quick off the mark, then a glide to a stop, on a slight arc, with a small lean. The hero's own TV hides while the show runs and takes over when it lands, drawn exactly the same, so neither hand-over shows. It can be played again.

Timing, in `Show/showFrame.ts`: push-in 0.9 s, static 0.3 s, video 11.2 s (`VIDEO_MS`, the sting's own length), pull-back 1.2 s, eject 0.8 s, a 0.3 s beat, landing 0.8 s. To swap in another video, upload it to Wistia, set `STING_SRC` to its 720p mp4 address (see the comment on `STING_SRC`), and set `VIDEO_MS` to its length in ms.

- **Over the window.** The show is portaled into the Reader view it's in (`[data-app="ReaderView"]`) and stays hidden there until play is pressed. Outside a Reader view it covers the page.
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
    - No CTAs on the pieces: each whole piece is the link, and lifts on hover.
    - Builder events, as a pinned roll ticket: admit one, a serial number, and a perforated stub with a notch cut at each end. The ticket's paper is an SVG path, so the notches are real holes in every browser. It links to `/learn/friends`.
    - There's one of each piece: each is a way into its section of the site, not a list of what's in it.
    - The forum, advertised on a square sticky note (lemon paper, the layout of the `/learn/friends` notes) with its bottom right corner curled. It links to `/questions`.
    - Build mode, the newsletter, as a tear-off flyer in Build mode's brand (the real Build mode logo from `BuildMode/Masthead.tsx`, grid paper `#DBEFF4`, and the orange `#F2490C` on the peach highlight `#FFE1D2`, from the Newsletter Graphics Figma file), with the far right tab already gone. Clicking it tears off another tab, then opens `/newsletter`.
    - The startup program, as a clipped coupon on teal paper: $50,000 of PostHog for 12 months, with the real eligibility from `/startups` as its fine print, and a barcode. Pinned, and it links to `/startups`.
    - The Discord, as a personals ad ("Lonely hog seeks builders") clipped from a newspaper's classifieds: newsprint, serif type, scissor-cut edges, the Discord logo (`IconDiscord` from `OSIcons`), and taped up. It links to the Discord invite.
    - PostHog on campus, as a felt college pennant: one colour of cobalt felt, "POSTHOG STUDENTS" in big white lettering, a white binding along the wide end, and ribbon ties. It links to `/learn/campus`.
    - Hogpatch, as a map clipping (`HogpatchMap`): the streets around it drawn as city blocks, so the roads are the white gaps, plus the bay, a park, and one pin labelled HOGPATCH, with no street names or landmarks. A coral scribble circles the pin, fixed rather than animated, in the handwriting style of the site's `RoughAnnotation`. It's drawn inside the map's SVG, not with rough-notation, because rough-notation measures the page and the board is scaled. Pinned, and it links to `/learn/hogpatch`.
    - Layout: one fixed arrangement (`PLACES`, in px at an 820 × 495 design size), as Sarah arranged it in arrange mode, scaled to the board's full width, so zooming or resizing scales everything together and nothing moves. Top: the pennant with the map on it, the flyer, and the Discord ad. Bottom: the sticky note, the coupon, and the ticket on the coupon's edge. Nothing covers what another piece says. On a board narrower than 480px (`STACK_BELOW`), the pieces stack instead.
    - Arrange mode (development only): add `?arrange` to the URL, for example `/learn?arrange`, to drag the pieces around the real board. It shows the layout as `PLACES`, with a button to copy it; paste it over `PLACES` in `Corkboard.tsx`.
