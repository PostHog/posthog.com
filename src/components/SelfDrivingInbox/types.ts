/** The pocket guide contract: structured frontmatter, so list and page render from one source. */

export interface SelfDrivingReport {
    /** The finding, stated as a headline with its evidence in it. Not a topic – a claim. */
    title: string
    /** What surfaced it, e.g. "Scout · core action funnel" or "Error tracking". */
    source: string
    /** Authored static string like "2h". Never computed – see README on why. */
    receivedAgo?: string
    /** The body of the report. Markdown: **bold**, `code`, and links all render. */
    body: string
    /** What the agent proposes doing about it. Markdown. */
    suggestedAction?: string
    /** Aside on what happens next, e.g. "An agent opens the PR; you review and merge." */
    actionNote?: string
    /** Impact line, e.g. "47 users affected". */
    affected?: string
}

/** One evidence source the scout reads. */
export interface WatchedSource {
    name: string
    detail: string
}

export type RequirementLevel = 'required' | 'recommended' | 'optional'

export interface Requirement {
    label: string
    level?: RequirementLevel
}

/** What `#createScout=` prefills, sourced from the sibling SKILL.md. */
export interface ScoutSpec {
    name: string
    description: string
    /** The verbatim SKILL.md, frontmatter included, so the page shows the file and not a copy. */
    raw?: string
    /** Display-only, e.g. "Daily" – the app owns the real schedule. Lives in index.mdx. */
    schedule?: string
    /**
     * A template key PostHog already ships, e.g. `costly-users`. Set it and the scout comes from the
     * monorepo's file for that template, and its link also prefills the template's schedule and
     * tags. Lives in index.mdx.
     */
    appTemplate?: string
    /** The shipped template's config tags, from its file's `scout-tags`. */
    tags?: string[]
}

/** Fallback rail label for a template that hasn't declared a category yet. */
export const UNCATEGORIZED = 'Other'

/** One row in the inbox: a template, reduced to its report plus everything the pane teaches. */
export interface InboxTemplate {
    /** Product surface, e.g. "Error Tracking". Authored in frontmatter, never mapped from title. */
    category: string
    /** Route to the guide page, e.g. /docs/self-driving/pocket-guide/silent-failure-core-action */
    url: string
    /** The template's own title, e.g. "Catch a core action failing without errors" */
    templateTitle: string
    /** Short name for tight surfaces like the index tabs. Fall back to `templateTitle`. */
    templateShortTitle?: string
    templateSubtitle?: string
    report: SelfDrivingReport
    premise?: string
    /** The one-line takeaway, always on its own line under the premise. Starts "This scout…". */
    tldr?: string
    watches?: WatchedSource[]
    requires?: Requirement[]
    scout?: ScoutSpec
}

/** A real report from PostHog's own inbox that led to real work, for /docs/self-driving/from-our-inbox. */
export interface InboxExample {
    /** The inbox report's id. The curator scout dedupes on it, so it never changes once published. */
    reportId: string
    /** The day the example was added to the page. Drives the feed's order. */
    publishedAt: string
    /** Product surface, e.g. "Error tracking". */
    category: string
    report: SelfDrivingReport
    /** One or two sentences on what the work changed. Markdown. */
    outcome?: string
    /** Set when the work was a merged pull request. Exactly one of this and `resolution` is set. */
    pullRequest?: {
        url: string
        title: string
        mergedAt?: string
    }
    /** Set when the work needed no pull request, e.g. a scout that fixed its own instructions. */
    resolution?: {
        /** Short label for what changed, e.g. "Scout updated" or "Dashboard updated". */
        label: string
        resolvedAt?: string
    }
}
