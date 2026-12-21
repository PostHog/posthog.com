import React from 'react'
import SEO from 'components/seo'
import ReaderView from 'components/ReaderView'
import LearnHogpatch from 'components/Learn/Home/LearnHogpatch'
import { useLearnSidebar } from 'components/Learn/Home/LearnSidebar'

export default function HogpatchPage(): JSX.Element {
    // Shows the Learn sidebar on /hogpatch?sidenav=learn
    const learnSidebar = useLearnSidebar()
    return (
        <>
            <SEO
                title="Hogpatch – PostHog"
                description="Hogpatch is a free, invite-only coworking space for YC founders in the current batch, 100 yards from YC in San Francisco."
                image="/images/og/default.png"
            />
            <ReaderView
                title="Hogpatch"
                hideTitle
                leftSidebar={learnSidebar}
                hideLeftSidebar={!learnSidebar}
                hideSidebarSearch
                hideRightSidebar
                showQuestions={false}
                hideMarkdownActions
                proseSize="base"
            >
                <div className="@container not-prose">
                    <LearnHogpatch />
                </div>
            </ReaderView>
        </>
    )
}
