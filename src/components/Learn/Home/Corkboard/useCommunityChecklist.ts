import qs from 'qs'
import useSWR from 'swr'
import { useUser } from 'hooks/useUser'
import { SQUEAK_HOST } from 'lib/strapi'

export interface ChecklistStep {
    id: 'visit' | 'profile' | 'forum' | 'discord'
    label: string
    isDone: boolean
}

function useHasForumActivity(profileId?: number): boolean {
    const query = qs.stringify(
        {
            pagination: { limit: 1 },
            fields: ['id'],
            filters: {
                $or: [{ profile: { id: { $eq: profileId } } }, { replies: { profile: { id: { $eq: profileId } } } }],
            },
        },
        { encodeValuesOnly: true }
    )
    const { data } = useSWR<{ meta?: { pagination?: { total?: number } } }>(
        profileId ? `${SQUEAK_HOST}/api/questions?${query}` : null,
        (url: string) => fetch(url).then((response) => response.json()),
        { revalidateOnFocus: false }
    )
    return (data?.meta?.pagination?.total ?? 0) > 0
}

export function useCommunityChecklist({ shouldDeferForumCheck = false } = {}): {
    steps: ChecklistStep[]
    isComplete: boolean
    firstName?: string
} {
    const { user } = useUser()
    const profile = user?.profile
    const hasPosted = useHasForumActivity(shouldDeferForumCheck && !profile?.discordId ? undefined : profile?.id)
    const steps: ChecklistStep[] = [
        { id: 'visit', label: 'Visit PostHog.com', isDone: true },
        { id: 'profile', label: 'Create community profile', isDone: !!user },
        { id: 'forum', label: 'Post in the forum', isDone: hasPosted },
        { id: 'discord', label: 'Connect Discord', isDone: !!profile?.discordId },
    ]
    return { steps, isComplete: steps.every((step) => step.isDone), firstName: profile?.firstName ?? undefined }
}
