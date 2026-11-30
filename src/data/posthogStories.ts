export interface PostHogStory {
    slug: string
    /** YYYY-MM-DD */
    date: string
    /** The person's profile ID: the number in `/community/profiles/<id>` */
    squeakId: number
    /** Shown only when the profile is not found */
    name: string
    tags: string[]
    /** The thread. The first post is the hook, and shows before the reader opens the thread. */
    posts: string[]
    steal: {
        kind: 'prompt' | 'setup'
        label: string
        text: string
    }
}

export const STORIES_PATH = '/customers/posthog/stories'

/** A story older than this shows a note that says its age. */
export const STALE_AFTER_MONTHS = 6

// PLACEHOLDER CONTENT. The people and profile IDs are real, so the links work. The text is not theirs.
export const posthogStories: PostHogStory[] = [
    {
        slug: 'placeholder-story-1',
        date: '2026-11-24',
        squeakId: 40548,
        name: 'Richard Solomou',
        tags: ['coding'],
        posts: [
            '[Placeholder] The hook: one sentence about how this person works with an agent.',
            '[Placeholder] What the work was like before.',
            '[Placeholder] What they changed, in one or two sentences.',
            '[Placeholder] One thing that surprised them.',
            '[Placeholder] What they will try next.',
        ],
        steal: {
            kind: 'prompt',
            label: 'The prompt that starts each session',
            text: '[Placeholder prompt]\nBefore you write code, read the README and tell me your plan in five lines or fewer.',
        },
    },
    {
        slug: 'placeholder-story-2',
        date: '2026-11-10',
        squeakId: 32207,
        name: 'Rafael Audibert',
        tags: ['coding', 'automation'],
        posts: [
            '[Placeholder] The hook: one sentence about how this person works with an agent.',
            '[Placeholder] The problem they had.',
            '[Placeholder] How the agent helps with it now.',
        ],
        steal: {
            kind: 'setup',
            label: 'The setup',
            text: '[Placeholder setup]\n1. The tool they use\n2. The rule file they keep in each repo\n3. The check they run before each merge',
        },
    },
    {
        slug: 'placeholder-story-3',
        date: '2026-10-21',
        squeakId: 47334,
        name: 'Brittany Joiner',
        tags: ['community'],
        posts: [
            '[Placeholder] The hook: one sentence about how this person works with an agent.',
            '[Placeholder] What the work was like before.',
            '[Placeholder] What they changed, in one or two sentences.',
            '[Placeholder] One thing that did not work.',
        ],
        steal: {
            kind: 'prompt',
            label: 'The prompt for a first draft',
            text: '[Placeholder prompt]\nHere are my notes. Ask me three questions before you write anything.',
        },
    },
    {
        slug: 'placeholder-story-4',
        date: '2026-09-02',
        squeakId: 33938,
        name: 'Edwin Lim',
        tags: ['writing', 'automation'],
        posts: [
            '[Placeholder] The hook: one sentence about how this person works with an agent.',
            '[Placeholder] The problem they had.',
            '[Placeholder] How the agent helps with it now.',
            '[Placeholder] One thing that surprised them.',
        ],
        steal: {
            kind: 'setup',
            label: 'The setup',
            text: '[Placeholder setup]\n1. The tool they use\n2. The context they give it\n3. The review step they never skip',
        },
    },
    {
        slug: 'placeholder-story-5',
        date: '2026-04-14',
        squeakId: 35321,
        name: 'Natalia Amorim',
        tags: ['writing'],
        posts: [
            '[Placeholder] The hook: one sentence about how this person works with an agent.',
            '[Placeholder] What the work was like before.',
            '[Placeholder] What they changed, in one or two sentences.',
        ],
        steal: {
            kind: 'prompt',
            label: 'The prompt for an edit pass',
            text: '[Placeholder prompt]\nRead this draft as a busy engineer. Tell me where you stop reading, and why.',
        },
    },
]
