import React, { useEffect } from 'react'
import { navigate } from 'gatsby'
import SEO from 'components/seo'
import { useUser } from 'hooks/useUser'
import { useApp } from '../../../context/App'
import OSButton from 'components/OSButton'
import ScrollArea from 'components/RadixUI/ScrollArea'
import { LearnLayout, useHasLearnSidebar, withLearnSidebar } from 'components/Learn/Home/LearnSidebar'

export default function MyProfilePage() {
    const { user, isValidating } = useUser()
    const { openSignIn } = useApp()
    const hasLearnSidebar = useHasLearnSidebar()
    const profilePath = (profileId: number) => {
        const path = `/community/profiles/${profileId}`
        return hasLearnSidebar ? withLearnSidebar(path) : path
    }

    useEffect(() => {
        if (!isValidating && user?.profile?.id) {
            navigate(profilePath(user.profile.id), { replace: true })
        }
    }, [isValidating, user, hasLearnSidebar])

    if (isValidating || user?.profile?.id) {
        return (
            <div data-scheme="secondary" className="h-full bg-primary flex items-center justify-center">
                <div className="animate-pulse text-secondary text-sm">Loading...</div>
            </div>
        )
    }

    const signInPrompt = (
        <div data-scheme="primary" className="mx-auto max-w-md px-4 py-16 text-center">
            <h1 className="text-2xl font-bold mb-2">View your profile</h1>
            <p className="text-secondary mb-6">
                Sign in to the community to view and edit your profile, track your reputation, and manage your
                achievements.
            </p>
            <OSButton
                variant="primary"
                size="lg"
                onClick={() => {
                    openSignIn((user) => {
                        if (user?.profile?.id) {
                            navigate(profilePath(user.profile.id), { replace: true })
                        }
                    })
                }}
            >
                Sign in to the community
            </OSButton>
        </div>
    )

    if (hasLearnSidebar) {
        return (
            <>
                <SEO title="My profile - PostHog" noindex />
                <LearnLayout>{signInPrompt}</LearnLayout>
            </>
        )
    }

    return (
        <div data-scheme="secondary" className="h-full bg-primary text-primary">
            <SEO title="My profile - PostHog" noindex />
            <ScrollArea className="min-h-0 h-full">{signInPrompt}</ScrollArea>
        </div>
    )
}
