import React from 'react'
import SEO from 'components/seo'
import ReaderView from 'components/ReaderView'
import PostHogStories from 'components/PostHogStories'

export default function PostHogStoriesPage(): JSX.Element {
    return (
        <>
            {/* noindex until real stories replace the placeholders in src/data/posthogStories.ts */}
            <SEO
                title="PostHog on PostHog stories"
                description="Short stories about how the people who build PostHog work with AI agents. Each one ends with a prompt or a setup that you can steal."
                image="/images/og/default.png"
                noindex
            />
            <ReaderView
                title="PostHog on PostHog stories"
                hideTitle
                hideLeftSidebar
                hideRightSidebar
                hideMarkdownActions
                showQuestions={false}
            >
                <PostHogStories />
            </ReaderView>
        </>
    )
}
