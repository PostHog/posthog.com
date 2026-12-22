import React from 'react'
import OSButton from 'components/OSButton'

export default function LessonFooter({
    nextLabel,
    nextHref,
    children,
}: {
    nextLabel?: string
    nextHref?: string
    children: React.ReactNode
}): JSX.Element {
    return (
        <footer
            className="not-prose mt-10"
            aria-label={nextLabel ? 'Lesson resources and next lesson' : 'Lesson resources'}
        >
            {nextLabel && (
                <div className="mb-6 flex flex-wrap items-center gap-3">
                    <OSButton
                        variant="primary"
                        size="md"
                        asLink={Boolean(nextHref)}
                        to={nextHref}
                        disabled={!nextHref}
                        onClick={() =>
                            window.posthog?.capture('pocket_guide_interaction', {
                                kind: 'next_lesson_click',
                                destination: nextHref,
                            })
                        }
                    >
                        {nextLabel} →
                    </OSButton>
                    {!nextHref && <span className="text-sm text-secondary">Coming soon</span>}
                </div>
            )}
            <div className="text-sm leading-relaxed text-secondary [&_a]:underline [&_p]:m-0">
                <strong className="mb-2 block text-primary">Explore further</strong>
                {children}
            </div>
        </footer>
    )
}
