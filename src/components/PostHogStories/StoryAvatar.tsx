import React from 'react'
import { Avatar } from 'components/UI/Avatar'
import type { StoryWithProfile } from './usePostHogStories'

export const getStoryName = ({ profile, name }: StoryWithProfile): string =>
    profile ? [profile.firstName, profile.lastName].filter(Boolean).join(' ') : name

export default function StoryAvatar({
    story,
    size,
}: {
    story: StoryWithProfile
    size: 'sm' | 'md' | 'lg'
}): JSX.Element {
    return (
        <Avatar.Root size={size}>
            {story.profile?.avatar && <Avatar.Image src={story.profile.avatar.formats.thumbnail.url} alt="" />}
            <Avatar.Fallback>
                {getStoryName(story)
                    .split(' ')
                    .map((part) => part[0])
                    .join('')
                    .slice(0, 2)}
            </Avatar.Fallback>
        </Avatar.Root>
    )
}
