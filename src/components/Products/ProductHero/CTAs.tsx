import React from 'react'
import { CallToAction } from 'components/CallToAction'
import { useRef, useState } from 'react'
import IntegrationPrompt from 'components/IntegrationPrompt'
import { Popover } from 'components/UI/Popover'
import Link from 'components/Link'
import { IconHeadset, IconPlayFilled } from '@posthog/icons'
import { IconDiscord, IconMCP } from 'components/OSIcons'

/**
 * Secondary links shown under the buttons. A product can change the set with
 * `ctaLinks` on its product data (e.g. `src/hooks/productData/replay_vision.tsx`),
 * which the Overview template passes through as `links`.
 */
export type CTALinkKey = 'mcp' | 'demo' | 'discord' | 'talk-to-a-human'

const ctaLinks: Record<CTALinkKey, { to: string; label: string; Icon: React.ComponentType<any> }> = {
    mcp: { to: '/docs/model-context-protocol', label: 'MCP', Icon: IconMCP },
    demo: { to: '/demo', label: 'Watch a demo', Icon: IconPlayFilled },
    discord: { to: 'https://discord.gg/t57vmkcm95', label: 'Discord', Icon: IconDiscord },
    'talk-to-a-human': { to: '/talk-to-a-human', label: 'Talk to a human', Icon: IconHeadset },
}

const DEFAULT_LINKS: CTALinkKey[] = ['mcp', 'demo', 'talk-to-a-human']

/**
 * Replaces the default "Get started - free" and "Install with AI" buttons. A product can
 * set this with `ctaButtons` on its product data (e.g. a sales-led beta like
 * `src/hooks/productData/data_warehouse.tsx`), which the Overview template passes through.
 */
export type CTAButtons = {
    primary: { label: string; to: string }
    secondary?: { label: string; to: string }
}

export const ProductCTAs = ({
    wizardCommand,
    links = DEFAULT_LINKS,
    buttons,
}: {
    wizardCommand?: string
    links?: CTALinkKey[]
    buttons?: CTAButtons
}) => {
    const [showIntegrationPrompt, setShowIntegrationPrompt] = useState(false)
    const integrationAnchor = useRef<HTMLSpanElement>(null)
    return (
        <>
            <div className="@container">
                {buttons ? (
                    <div className="flex flex-col @xs:flex-row gap-3 @sm:gap-2">
                        <CallToAction to={buttons.primary.to} size="lg" state={{ newWindow: true }}>
                            {buttons.primary.label}
                        </CallToAction>
                        {buttons.secondary && (
                            <CallToAction
                                type="secondary"
                                size="lg"
                                to={buttons.secondary.to}
                                state={{ newWindow: true }}
                            >
                                {buttons.secondary.label}
                            </CallToAction>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col @xs:flex-row gap-3 @sm:gap-2">
                        <CallToAction
                            to="https://app.posthog.com/signup"
                            size="lg"
                            state={{ newWindow: true, initialTab: 'signup' }}
                        >
                            Get started - free
                        </CallToAction>
                        <span ref={integrationAnchor} className="grid">
                            <CallToAction
                                type="secondary"
                                size="lg"
                                onClick={() => setShowIntegrationPrompt((current) => !current)}
                            >
                                Install with AI
                            </CallToAction>
                        </span>
                        <Popover.Root
                            open={showIntegrationPrompt}
                            onOpenChange={(open, { event }) => {
                                if (!open && integrationAnchor.current?.contains(event?.target as Node)) return
                                setShowIntegrationPrompt(open)
                            }}
                        >
                            <Popover.Popup
                                anchor={integrationAnchor}
                                align="start"
                                className="w-96 p-4 [&_h3]:mt-0 [&_h3]:text-lg [&_h3]:font-bold [&_p]:mb-3 [&_p]:mt-1"
                            >
                                <Popover.Arrow />
                                <IntegrationPrompt command={wizardCommand} />
                            </Popover.Popup>
                        </Popover.Root>
                    </div>
                )}
            </div>

            {links.length > 0 && (
                <p className="!text-sm flex flex-wrap items-center gap-2 mt-4 justify-start">
                    {links.map((key, index) => {
                        const { to, label, Icon } = ctaLinks[key]
                        const external = to.startsWith('http')
                        return (
                            <React.Fragment key={key}>
                                {index > 0 && <span className="text-secondary">•</span>}
                                <Link
                                    to={to}
                                    state={external ? undefined : { newWindow: true }}
                                    externalNoIcon={external}
                                    className="text-secondary hover:text-primary"
                                >
                                    <Icon className="size-4 mr-1 inline-block relative -top-px" />
                                    <span className="underline font-semibold">{label}</span>
                                </Link>
                            </React.Fragment>
                        )
                    })}
                </p>
            )}
        </>
    )
}
