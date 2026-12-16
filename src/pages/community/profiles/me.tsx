import React, { useEffect, useRef } from 'react'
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
    // The Learn sidebar's Profile link comes here when you are signed out. Your profile then opens in the Learn view.
    const hasLearnSidebar = useHasLearnSidebar()
    const profileUrl = (profileId: number) => {
        const path = `/community/profiles/${profileId}`
        return hasLearnSidebar ? withLearnSidebar(path) : path
    }
    const signIn = () => {
        openSignIn((user) => {
            if (user?.profile?.id) {
                navigate(profileUrl(user.profile.id), { replace: true })
            }
        })
    }

    useEffect(() => {
        if (!isValidating && user?.profile?.id) {
            navigate(profileUrl(user.profile.id), { replace: true })
        }
    }, [isValidating, user, hasLearnSidebar])

    // From the Learn sidebar, the sign-in popup opens at once
    const hasAskedToSignIn = useRef(false)
    useEffect(() => {
        if (hasLearnSidebar && !isValidating && !user && !hasAskedToSignIn.current) {
            hasAskedToSignIn.current = true
            signIn()
        }
    }, [hasLearnSidebar, isValidating, user])

    if (isValidating || user?.profile?.id) {
        return (
            <div data-scheme="secondary" className="h-full bg-primary flex items-center justify-center">
                <div className="animate-pulse text-secondary text-sm">Loading...</div>
            </div>
        )
    }

    const prompt = (
        <div data-scheme="primary" className="mx-auto max-w-md px-4 py-16 text-center">
            <h1 className="text-2xl font-bold mb-2">View your profile</h1>
            <p className="text-secondary mb-6">
                Sign in to the community to view and edit your profile, track your reputation, and manage your
                achievements.
            </p>
            <OSButton variant="primary" size="lg" onClick={signIn}>
                Sign in to the community
            </OSButton>
        </div>
    )

    if (hasLearnSidebar) {
        return (
            <>
                <SEO title="My profile - PostHog" noindex />
                <LearnLayout>{prompt}</LearnLayout>
            </>
        )
    }

    return (
        <div data-scheme="secondary" className="h-full bg-primary text-primary">
            <SEO title="My profile - PostHog" noindex />
            <ScrollArea className="min-h-0 h-full">{prompt}</ScrollArea>
        </div>
    )
}
