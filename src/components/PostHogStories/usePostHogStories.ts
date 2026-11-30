import { graphql, useStaticQuery } from 'gatsby'
import { posthogStories, PostHogStory } from '../../data/posthogStories'

export type StoryProfile = {
    squeakId: number
    firstName: string
    lastName?: string
    companyRole?: string
    location?: string
    country?: string
    color?: string
    avatar?: { formats: { thumbnail: { url: string } } }
}

export type StoryWithProfile = PostHogStory & { profile?: StoryProfile }

export default function usePostHogStories({ squeakId }: { squeakId?: number } = {}): StoryWithProfile[] {
    const {
        profiles: { nodes },
    } = useStaticQuery(graphql`
        {
            profiles: allSqueakProfile {
                nodes {
                    avatar {
                        formats {
                            thumbnail {
                                url
                            }
                        }
                    }
                    firstName
                    lastName
                    squeakId
                    companyRole
                    location
                    country
                    color
                }
            }
        }
    `)

    return posthogStories
        .filter((story) => !squeakId || story.squeakId === squeakId)
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((story) => ({
            ...story,
            profile: nodes.find((profile: StoryProfile) => profile.squeakId === story.squeakId),
        }))
}
