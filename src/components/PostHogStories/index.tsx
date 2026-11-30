import React, { useEffect, useRef, useState } from 'react'
import { Toggle, ToggleGroup } from 'components/UI/Toggle'
import StoryThread from './StoryThread'
import usePostHogStories from './usePostHogStories'

const ALL_TAGS = 'all'

export default function PostHogStories(): JSX.Element {
    const stories = usePostHogStories()
    const [tag, setTag] = useState(ALL_TAGS)
    const [linkedSlug, setLinkedSlug] = useState<string>()
    const feedRef = useRef<HTMLDivElement>(null)
    const tags = Array.from(new Set(stories.flatMap((story) => story.tags))).sort()

    useEffect(() => {
        const slug = window.location.hash.slice(1)
        if (!stories.some((story) => story.slug === slug)) {
            return
        }
        setLinkedSlug(slug)
        feedRef.current?.querySelector(`[data-story="${slug}"]`)?.scrollIntoView({ block: 'start' })
    }, [])

    return (
        <div className="not-prose mx-auto flex w-full max-w-2xl flex-col gap-5">
            <header className="border-b border-primary pb-5">
                <p className="m-0 text-sm font-semibold text-secondary">PostHog on PostHog</p>
                <h1 className="m-0 text-2xl font-bold leading-tight @xl/reader-content:text-3xl">
                    How we work with AI agents
                </h1>
                <p className="m-0 mt-2 text-base text-secondary">
                    Short stories from the people who build PostHog. Each one ends with something you can steal.
                </p>
            </header>

            <div className="overflow-x-auto">
                <ToggleGroup
                    appearance="flat"
                    variant="secondary"
                    size="sm"
                    value={[tag]}
                    onValueChange={([nextTag]) => nextTag && setTag(nextTag)}
                    aria-label="Filter stories by tag"
                >
                    <Toggle value={ALL_TAGS}>All</Toggle>
                    {tags.map((storyTag) => (
                        <Toggle key={storyTag} value={storyTag} className="capitalize">
                            {storyTag}
                        </Toggle>
                    ))}
                </ToggleGroup>
            </div>

            <div ref={feedRef} className="flex flex-col gap-4">
                {stories
                    .filter((story) => tag === ALL_TAGS || story.tags.includes(tag))
                    .map((story) => (
                        <div key={story.slug} data-story={story.slug} className="scroll-mt-4">
                            <StoryThread story={story} defaultOpen={story.slug === linkedSlug} />
                        </div>
                    ))}
            </div>
        </div>
    )
}
