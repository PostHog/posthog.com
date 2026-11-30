import React from 'react'
import Link from 'components/Link'
import { RelativeTime } from 'components/UI/RelativeTime'
import { STORIES_PATH } from '../../data/posthogStories'
import StoryAvatar, { getStoryName } from './StoryAvatar'
import type { StoryWithProfile } from './usePostHogStories'

export default function StoryTeasers({ stories }: { stories: StoryWithProfile[] }): JSX.Element {
    return (
        <ul className="not-prose m-0 flex list-none flex-col gap-3 p-0">
            {stories.map((story) => (
                <li key={story.slug}>
                    <Link
                        to={`${STORIES_PATH}#${story.slug}`}
                        state={{ newWindow: true }}
                        className="group flex items-start gap-2 text-primary hover:text-primary"
                    >
                        <span className="shrink-0">
                            <StoryAvatar story={story} size="md" />
                        </span>
                        <span className="min-w-0">
                            <span className="line-clamp-2 text-sm font-semibold leading-snug group-hover:underline">
                                {story.posts[0]}
                            </span>
                            <span className="block text-13 text-secondary">
                                {getStoryName(story)} · <RelativeTime date={story.date} tooltip={false} />
                            </span>
                        </span>
                    </Link>
                </li>
            ))}
            <li>
                <Link to={STORIES_PATH} state={{ newWindow: true }} className="text-sm font-semibold underline">
                    Read all stories
                </Link>
            </li>
        </ul>
    )
}
