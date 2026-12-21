import React from 'react'
import { Logo } from '@posthog/brand/logo'

const logoSize = 'h-10 w-[74px]'

export default function LearnWordmark({ title }: { title: string }): JSX.Element {
    return (
        <div className="flex items-center gap-3.5">
            <Logo layout="logomark" className={`${logoSize} dark:hidden`} width="auto" title="PostHog" />
            <Logo
                layout="logomark"
                variant="mono"
                color="white"
                className={`hidden ${logoSize} dark:block`}
                width="auto"
                title="PostHog"
            />
            <h1 className="m-0 text-4xl font-bold leading-none tracking-tight">{title}</h1>
        </div>
    )
}
