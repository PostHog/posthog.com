# PostHogStories

The "PostHog on PostHog" stories feed: short threads about how PostHog people work with AI agents. Each thread ends with a prompt or a setup that the reader can copy.

The page is at `/customers/posthog/stories` (`src/pages/customers/posthog/stories.tsx`).

## Content

The stories are in `src/data/posthogStories.ts`. See `src/data/posthogStories.README.md` for how to add, change, or remove a story. You do not need to change a component to change the content.

## Files

| File | Function |
| --- | --- |
| `index.tsx` | The page body: heading, tag filter, and feed. |
| `StoryThread.tsx` | One thread card. Also used on the "Stories" tab of a profile. |
| `usePostHogStories.ts` | Joins each story with the person's profile, and sorts the stories by date, newest first. |
| `StoryTeasers.tsx` | A compact list of stories for other pages. Each item links to the story on the feed. |
| `StoryAvatar.tsx` | The photo of the person, with initials as the fallback. |

## usePostHogStories

```tsx
const stories = usePostHogStories() // all stories
const stories = usePostHogStories({ squeakId: 12345 }) // the stories of one person
const stories = usePostHogStories({ team: 'growth', limit: 3 }) // the 3 newest stories from one team
```

Each item is a `PostHogStory` plus an optional `profile` (name, role, photo). The profile comes from `allSqueakProfile`, matched on `squeakId`. If there is no match, the thread shows the `name` from the data file, without a link.

## StoryThread

| Prop | Type | Default | Function |
| --- | --- | --- | --- |
| `story` | `StoryWithProfile` | – | The story to show. |
| `defaultOpen` | `boolean` | `false` | Shows the full thread. If it changes to `true` after the first render, the thread opens. |

Behavior:

-   The first post (the hook) always shows. The other posts and the "Steal this" block are in a `Collapsible`.
-   The name and the photo link to `/community/profiles/<squeakId>` in a new window.
-   A story that is `STALE_AFTER_MONTHS` months old or more shows a `Note` that tells the reader. The note is calculated in the browser, so a static build does not go out of date.
-   The footer copies the link to the story (`/customers/posthog/stories#<slug>`) or shares it on X.

## StoryTeasers

```tsx
const stories = usePostHogStories({ limit: 3 })

{stories.length > 0 && (
    <Fieldset legend="How we work with AI agents">
        <StoryTeasers stories={stories} />
    </Fieldset>
)}
```

`StoryTeasers` shows only the list. The page that uses it supplies the heading, and hides the heading when there are no stories. `team` is a team slug. The team comes from the profile, not from the data file.

It is on the team pages (`src/pages/teams/[slug].tsx`), the careers page, and the community page.

## Links to a story

When the URL has a hash that matches a story `slug`, the page scrolls to that thread and opens it. The thread has a `data-story` attribute and not an `id`, because the same page can be open in more than one window.

## Events

| Event | Properties | When |
| --- | --- | --- |
| `story_thread_opened` | `slug` | The reader opens a thread. |
| `story_steal_copied` | `slug` | The reader copies the prompt or the setup. |
| `story_shared` | `slug`, `method` (`link` or `x`) | The reader copies the story link or selects "Share on X". |
