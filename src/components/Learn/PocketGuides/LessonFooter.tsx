import React from 'react'
import OSButton from 'components/OSButton'

export default function LessonFooter({
    nextLabel,
    nextHref,
    teaser,
    children,
}: {
    nextLabel?: string
    nextHref?: string
    teaser?: string
    children: React.ReactNode
}): JSX.Element {
    return (
        <footer
            className="not-prose mt-10"
            aria-label={nextLabel ? 'Lesson resources and next lesson' : 'Lesson resources'}
        >
            {nextLabel && (
                <div
                    className={`mb-6 flex flex-wrap items-center gap-3 ${
                        teaser ? 'rounded border border-primary bg-accent p-4 dark:bg-accent-dark @md:p-5' : ''
                    }`}
                >
                    {teaser && (
                        <p className="m-0 w-full text-lg font-semibold leading-relaxed text-primary">{teaser}</p>
                    )}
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
                        {teaser && 'Next: '}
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
