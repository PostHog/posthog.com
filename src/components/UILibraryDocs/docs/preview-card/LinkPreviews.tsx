import React from 'react'
import { PreviewCard } from 'components/UI/PreviewCard'

export default function PreviewCardLinkPreviews(): JSX.Element {
    return (
        <p className="m-0 text-15">
            Watch real users with{' '}
            <PreviewCard
                to="/session-replay"
                popupClassName="w-64"
                content={
                    <>
                        <span className="block text-15 font-bold leading-snug">Session replay</span>
                        <span className="mt-1 block text-sm text-secondary">
                            Watch recordings of real user sessions to see where people get stuck.
                        </span>
                    </>
                }
            >
                session replay
            </PreviewCard>
            , then roll out the fix with{' '}
            <PreviewCard
                to="/feature-flags"
                popupClassName="w-64"
                content={
                    <>
                        <span className="block text-15 font-bold leading-snug">Feature flags</span>
                        <span className="mt-1 block text-sm text-secondary">
                            Release features to specific users or groups, and roll them back without a deploy.
                        </span>
                    </>
                }
            >
                feature flags
            </PreviewCard>
            .
        </p>
    )
}
