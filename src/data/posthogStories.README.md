# PostHog on PostHog stories data

`posthogStories.ts` is the source of truth for the stories at `/customers/posthog/stories`. Each story is a short thread about how one PostHog person works with AI agents.

The same file feeds the "Stories" tab on the person's profile at `/community/profiles/<id>`. You do not edit the profile.

## Add or change a story

Add an object to the `posthogStories` array, or edit one that is there:

```typescript
{
    slug: 'my-agent-does-on-call',  // Unique. It is the link to the story: /customers/posthog/stories#my-agent-does-on-call
    date: '2026-11-24',             // YYYY-MM-DD. The feed sorts by this date, newest first
    squeakId: 12345,                // The number in the person's profile URL: /community/profiles/12345
    name: 'First Last',             // Shown only if the profile is not found
    tags: ['coding'],               // The filter at the top of the feed. Use a tag that is there if one fits
    posts: [
        'The hook. It shows before the reader opens the thread.',
        'The second post.',
        'The third post.',
    ],
    steal: {
        kind: 'prompt',             // 'prompt' or 'setup'
        label: 'The prompt that starts each session',
        text: 'Line one\nLine two', // \n starts a new line. The reader copies this text
    },
}
```

The photo, the name, and the role come from the person's profile. Do not copy them into this file.

Keep a story short: three to five posts, each one or two sentences.

## Dates

A story that is more than `STALE_AFTER_MONTHS` months old shows a note that tells the reader. To remove the note, update the story and its date, or delete the story.

## Before launch

The stories in the file now are placeholders. When you replace them with real stories, remove the `noindex` prop in `src/pages/customers/posthog/stories.tsx` so that search engines can find the page.
