# Learn analytics and Twig handoff

Learn tracking in the website PostHog project records `learn_section_selected` for the sidebar
Overview and hub page links, `learn_chapter_selected` for chapter links, and `learn_resource_selected` for the
agent/story/Twig choices. The agent prompt copy buttons record `learn_prompt_copied`.
These events come from shared components, so every Learn hub sends them with its own `volume`:
`LearnNav` in `buildProductMenuTabs.tsx` (sidebar), `LearnLanding.tsx` (overview),
`AgentPromptsPage.tsx` and `AgentTeachingActions.tsx` (agent page), `LivePlaygroundPage.tsx`
(Explore Twig), and `LearnVideosPage.tsx` (video cards on a hub's Videos page). `handOffToTwig` in `learnTracking.ts` holds the Twig handoff, and its
`learn_source` is the volume.
`learn_chapter_engaged` fires once per chapter visit after ten seconds with the tab visible, the
reader window active, and the reader reaching the chapter's end; it is an engagement signal,
not proof of comprehension.
These events include the volume and a short resource, section, or chapter key, without prompt text.
The agent prompt copy and the Open in Claude Code and Open in Codex buttons also send `prompt_title`, the
prompt's title as the reader sees it, such as "Events and properties". It is not the prompt text.
Agent and Twig selections measure the choice to open a resource, not successful use inside it.
The copyable Twig link is the plain Twig URL. Clicking or pressing Enter on Explore Twig
passes the website visitor ID and current session, when available, in a URL fragment only after
`cookie_consent` is `yes` (the older banner) or `acknowledged` (the current toast), and the SDK
confirms that capture is not opted out. Declined, undecided, unrecognized, or unreadable consent
and SDK opt-out use the plain Twig URL without creating a person profile or passing identifiers.
Copying the link or opening it from a context menu reaches Twig without the handoff. Twig
removes the fragment before starting its own analytics, then sends that visitor's Twig learning
events to the website project under the same ID. Twig's own project continues to receive its
usual events.
Existing `$pageview`, `reader_tab_click`, and `pocket_guide_interaction` events cover entry and
in-chapter actions.

## Community and playground actions

These clicks are buttons, not links, so they send their own events:

- `learn_community_action` with an `action`:
  - `create_profile_click`: the "Create community profile" step on the Learn home corkboard. It opens sign in.
  - `calendar_subscribe`, with `calendar` set to `google`, `apple_outlook`, or `ics_download`: the Discord sessions calendar menu on `/learn/discord`.
  - `discord_channel_filter`, with the `channel` name or `all`: the channel pills in Recent convos. A click on the active pill sends nothing.
  - `hogpatch_photos_expanded`: "See all photos" on Hogpatch. Closing the photos sends nothing.
  - `events_tab_changed`, with `tab`: Upcoming or Past on `/events?sidenav=learn`.
  - `event_opened`, with the event `name` and the `tab`: an event in that list.
- `learn_playground_interaction` with an `action`:
  - `exhibit_reset`: the Reset button on an interactive exhibit, in a guide or a Live playground page.
  - `evals_advance` (with the `step` it moves to), `evals_start_over`, and `evals_close_loop`: the online and offline evals playground.
  - `email_run` (with the `source` and the `outcome`): a send in the Workflows email simulation. The `source` is `playground`, or the figure in a chapter or on the hub, such as `lost_figure`. The `outcome` is the error code or the last status.
  - `email_task_solved` (with the `task`, from 1 to 5): a solved task in the Workflows playground, also after "Show me".
- `pocket_guide_interaction` gets two new `kind` values: `stack_frame_expanded` (a stack frame opened in an exhibit) and `next_lesson_click` (the next lesson button, with its `destination`).
- `learn_resource_selected` with `surface: 'pocket_guide_next_steps'`, `resource: 'agent_example'`, and `option` set to `posthog_ai`, `claude_code`, or `codex`: the "Build with PostHog AI", "Open in Claude Code", and "Open in Codex" buttons at the end of the product analytics dashboards chapter.

## Sharing

- `learn_shared` with `resource`, `option` (the item's slug), `surface`, and `method`: a share button copies a link. Today only the Copy link button on the video cards in the Learn home video library sends it (`resource: 'video'`, `surface: 'video_library'`, `method: 'copy_link'`).
- `learnShareUrl` in `learnTracking.ts` builds the copied link. It adds `utm_source=learn_share`, `utm_medium=share`, and `utm_content` set to the slug, so visits from shared links show in session entry UTMs. The link never holds the sharer's ID.

The forum (`squeak *` events), sign in, sign up, and profile edits (`squeak profile update`) already send their own events. A profile view is a `$pageview` of `/community/profiles/<id>`.
