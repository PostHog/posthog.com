import React, { useEffect, useRef, useState } from 'react'
import ReaderView from 'components/ReaderView'
import { useApp } from '../../../context/App'
import { useWindow } from '../../../context/Window'
import { WINDOW_BG } from 'constants/frostedSurfaces'
import ShamelessCTASection from 'components/Home/Sections/ShamelessCTASection'
import { HERO_EXPERIMENT_STEPS, ScaleSection, StepsSection } from 'components/Home/DataStory'
import HitCounter from 'components/Home/HitCounter'
import Link from 'components/Link'
import { IconHeadset, IconPlayFilled } from '@posthog/icons'
import { IconMCP } from 'components/OSIcons'
import { Logo } from '@posthog/brand/logo'
import { CallToAction } from 'components/CallToAction'
import IntegrationPrompt from 'components/IntegrationPrompt'
import { LEGACY_WIZARD_COMMAND, LEGACY_WIZARD_COPY_COMMAND } from 'components/PlatformInstall/buildCommand'
import { motion } from 'framer-motion'
import ToolsTicker from 'components/Home/ToolsTicker'
import { RenderInClient } from 'components/RenderInClient'
import { getPostHogInstanceCookie } from 'hooks/usePostHogInstance'
import { useInView } from 'react-intersection-observer'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'
// NOTE: `components/PlatformInstall` (index/IconButton/schema/CopyableCommand), the new
// `Logomark*` icons added to `components/OSIcons/Icons.tsx`, and the `canvas-confetti`
// dependency are all VENDORED VERBATIM from the `9000` branch — kept byte-identical to that
// branch on purpose. When 9000 lands, the additions will be identical on both sides and 3-way
// merge cleanly (no conflicts). Do NOT edit the vendored files here to avoid diverging from
// 9000; tweak the install UI via the schema prop instead. This homepage integration (Tagline,
// GetStarted, the carousel) is the only PostHog.com-side glue and is not present on 9000.
import PlatformInstall, { wizardInstallSchema } from 'components/PlatformInstall'
import HeroCTA from 'components/Home/HeroCTA'
import { HeroBody, HeroHeadline } from 'components/Home/HeroCopy'
import HeroCarousel from 'components/Home/HeroCarousel'
import { buildTabs } from 'components/Home/HeroCarousel/tabs'
import Customers from '../Customers'

const SecondaryActions = ({
    justify = 'center',
    demoTo = '/demo',
    demoNewWindow = true,
}: {
    className?: string
    justify?: 'center' | 'start'
    demoTo?: string
    /** In-page anchors should scroll the current window rather than opening a new one. */
    demoNewWindow?: boolean
}) => (
    <p
        className={`!text-sm mt-4 mb-0 flex w-full max-w-md flex-wrap items-center gap-2 ${
            justify === 'start' ? 'justify-start' : 'justify-center'
        }`}
    >
        <Link
            to="/docs/model-context-protocol"
            state={{ newWindow: true }}
            className="text-secondary hover:text-primary"
        >
            <IconMCP className="size-4 mr-1 inline-block relative -top-px" />
            <span className="underline font-semibold">MCP</span>
        </Link>
        <span className="text-secondary">•</span>
        <Link
            to={demoTo}
            state={demoNewWindow ? { newWindow: true } : undefined}
            className="text-secondary hover:text-primary"
        >
            <IconPlayFilled className="size-4 mr-1 inline-block relative -top-px" />
            <span className="underline font-semibold">Watch a demo</span>
        </Link>
        <span className="text-secondary">•</span>
        <Link to="/talk-to-a-human" state={{ newWindow: true }} className="text-secondary hover:text-primary">
            <IconHeadset className="size-4 mr-1 inline-block relative -top-px" />
            <span className="underline font-semibold">Talk to a human</span>
        </Link>
    </p>
)

// PostHog.com-side glue (see note above): the install UI + optional secondary links, used by the
// homepage hero (inlined) and the /products page (via this export).
export const GetStarted = ({
    selfDriving,
    showSecondaryActions = true,
    demoTo,
    demoNewWindow,
}: {
    selfDriving?: boolean
    showSecondaryActions?: boolean
    demoTo?: string
    demoNewWindow?: boolean
}) => (
    <div className="mt-6 flex flex-col items-center @xl:items-start">
        <PlatformInstall schema={wizardInstallSchema} selfDriving={selfDriving} />
        {showSecondaryActions ? <SecondaryActions demoTo={demoTo} demoNewWindow={demoNewWindow} /> : null}
    </div>
)

export const CTAs = () => {
    const [showIntegrationPrompt, setShowIntegrationPrompt] = useState(false)
    return (
        <div>
            <div className="flex flex-col @xs:flex-row @xs:justify-center @xl:justify-start gap-3 @sm:gap-2">
                <CallToAction
                    to="https://app.posthog.com/signup"
                    size="md"
                    state={{ newWindow: true, initialTab: 'signup' }}
                >
                    Get started - free
                </CallToAction>
                <CallToAction
                    type="secondary"
                    size="md"
                    onClick={() => setShowIntegrationPrompt((current) => !current)}
                >
                    Install with AI
                </CallToAction>
            </div>
            <motion.div
                className="overflow-hidden"
                initial={{ height: 0 }}
                animate={{ height: showIntegrationPrompt ? 'auto' : 0 }}
            >
                <div
                    data-scheme="secondary"
                    className="mt-4 p-4 border border-primary rounded-md bg-primary [&_h3]:mt-0 [&_ul]:mb-0 [&_ul]:p-0"
                >
                    <IntegrationPrompt fullCommand={LEGACY_WIZARD_COMMAND} copyCommand={LEGACY_WIZARD_COPY_COMMAND} />
                </div>
            </motion.div>
            <div className="mt-4">
                <SecondaryActions justify="start" />
            </div>
        </div>
    )
}

function Hero(): JSX.Element {
    return (
        <>
            <div className="text-center @xl:text-left min-w-0">
                <div className="[&_p]:m-0 flex gap-1 flex-wrap justify-center @xl:justify-start !text-2xl mb-12 pt-2">
                    <Logo className="max-w-[157px] dark:hidden" width="auto" />
                    <Logo className="hidden max-w-[157px] dark:block" variant="mono" color="white" width="auto" />
                </div>

                <div className="group grid @xl:grid-cols-2 @xl:gap-x-8 min-w-0">
                    <div>
                        <HeroHeadline />

                        <HeroBody />
                    </div>

                    <div className="@xl:mt-0 mt-6 flex-shrink-0 flex justify-center w-full @xl:w-auto">
                        <HeroCTA />
                    </div>
                </div>
            </div>
        </>
    )
}

// Homepage experiment (issue #23512): the variants remove the carousel and move an updated data story
// up to the top of the page. The slot is everything below the hero copy and CTAs.
const HERO_EXPERIMENT_FLAG = 'homepage-data-story-hero'
const HERO_EXPERIMENT_EXPOSURE_EVENT = 'homepage data story hero slot viewed'
const HERO_EXPERIMENT_VARIANTS = ['four-step', 'three-step', 'four-step-logos-first'] as const
type HeroExperimentVariant = (typeof HERO_EXPERIMENT_VARIANTS)[number]

const isHeroExperimentVariant = (value: unknown): value is HeroExperimentVariant =>
    HERO_EXPERIMENT_VARIANTS.includes(value as HeroExperimentVariant)

class HeroExperimentErrorBoundary extends React.Component<
    { fallback: React.ReactNode; children: React.ReactNode },
    { hasError: boolean }
> {
    state = { hasError: false }

    static getDerivedStateFromError() {
        return { hasError: true }
    }

    render() {
        return this.state.hasError ? this.props.fallback : this.props.children
    }
}

const Control = () => (
    <>
        <HeroCarousel tabs={buildTabs} staticHeight className="mb-4" />
        <ToolsTicker className="mb-8" />
        <Customers />
        <StepsSection />
        <ShamelessCTASection />
    </>
)

const HeroExperimentVariant = ({ variant }: { variant: HeroExperimentVariant }) => {
    // Match the gap above the Shameless CTA (48px from the wrapper + its heading's 56px top margin).
    const scale = <ScaleSection className="pt-14" title="Scaling is our problem, not yours" />
    // `flow-root` keeps the heading's top margin from collapsing into the wrapper's gap.
    const logos = (
        <div className="flow-root">
            <Customers
                title="Here are some logos (of real users)"
                subtitle="Join 500,000+ teams shipping with PostHog"
            />
        </div>
    )
    return (
        <>
            <ToolsTicker />
            <StepsSection
                steps={variant === 'three-step' ? HERO_EXPERIMENT_STEPS.slice(0, 3) : HERO_EXPERIMENT_STEPS}
                heading="How PostHog works"
                showScale={false}
            />
            {variant === 'four-step-logos-first' ? logos : scale}
            {variant === 'four-step-logos-first' ? scale : logos}
            <ShamelessCTASection cardClassName={`rounded-lg ${WINDOW_BG}`} />
        </>
    )
}

// Both arms render inside this wrapper, so the exposure event fires under the same condition in each:
// once per page view, when the top of the slot scrolls into view.
const HeroExperimentExposure = ({ variant, children }: { variant?: string; children: React.ReactNode }) => {
    const [slotTopRef, slotTopInView] = useInView()
    const exposureSent = useRef(false)

    useEffect(() => {
        if (slotTopInView && variant && !exposureSent.current) {
            exposureSent.current = true
            window.posthog?.capture(HERO_EXPERIMENT_EXPOSURE_EVENT, { [`$feature/${HERO_EXPERIMENT_FLAG}`]: variant })
        }
    }, [slotTopInView, variant])

    return (
        <div className="relative space-y-12">
            {children}
            <div ref={slotTopRef} aria-hidden className="absolute inset-x-0 top-0 h-px !m-0 pointer-events-none" />
        </div>
    )
}

// PREVIEW ONLY: remove this block, the `previewArm` argument, and the switcher in HomeTest before merge.
// On hosts other than posthog.com (localhost, deploy previews), `?homepage-variant=<arm>` or the
// switcher shows an arm without reading the flag or sending the exposure event.
const HERO_EXPERIMENT_PREVIEW_PARAM = 'homepage-variant'
const HERO_EXPERIMENT_PREVIEW_OPTIONS = [
    { label: 'Control', value: 'control' },
    { label: 'V1: 4 steps', value: 'four-step' },
    { label: 'V2: 3 steps', value: 'three-step' },
    { label: 'V3: 4 steps, logos first', value: 'four-step-logos-first' },
]

const isPreviewHost = () => typeof window !== 'undefined' && !/(^|\.)posthog\.com$/.test(window.location.hostname)

const getInitialPreviewArm = (): string | undefined => {
    if (!isPreviewHost()) return undefined
    const arm = new URLSearchParams(window.location.search).get(HERO_EXPERIMENT_PREVIEW_PARAM)
    return HERO_EXPERIMENT_PREVIEW_OPTIONS.some((option) => option.value === arm) ? (arm as string) : undefined
}

const HeroExperimentPreviewSwitcher = ({ arm, onChange }: { arm: string; onChange: (arm: string) => void }) => (
    <div className="not-prose sticky top-2 z-50 !mt-0 flex justify-center">
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-primary bg-primary p-2 shadow-md">
            <span className="text-xs font-semibold text-secondary">Preview arm:</span>
            <ToggleGroup
                title="Homepage experiment preview arm"
                hideTitle
                size="sm"
                options={HERO_EXPERIMENT_PREVIEW_OPTIONS}
                value={arm}
                onValueChange={onChange}
            />
        </div>
    </div>
)

const renderHeroExperimentSlot = (previewArm?: string) => {
    if (previewArm) {
        return (
            <HeroExperimentExposure>
                {isHeroExperimentVariant(previewArm) ? <HeroExperimentVariant variant={previewArm} /> : <Control />}
            </HeroExperimentExposure>
        )
    }
    // END PREVIEW ONLY

    // Existing app users stay out of the experiment: show control and never read the flag.
    if (getPostHogInstanceCookie()) {
        return (
            <HeroExperimentExposure>
                <Control />
            </HeroExperimentExposure>
        )
    }

    const flagValue = window.posthog?.getFeatureFlag?.(HERO_EXPERIMENT_FLAG)
    const exposedVariant =
        flagValue === 'control' || isHeroExperimentVariant(flagValue) ? (flagValue as string) : undefined

    return (
        <HeroExperimentExposure variant={exposedVariant}>
            {isHeroExperimentVariant(flagValue) ? (
                <HeroExperimentErrorBoundary fallback={<Control />}>
                    <HeroExperimentVariant variant={flagValue} />
                </HeroExperimentErrorBoundary>
            ) : (
                <Control />
            )}
        </HeroExperimentExposure>
    )
}

export default function HomeTest() {
    const { appWindow } = useWindow()
    const { setWindowTitle } = useApp()
    // PREVIEW ONLY: remove before merge.
    const [showPreviewSwitcher, setShowPreviewSwitcher] = useState(false)
    const [previewArm, setPreviewArm] = useState<string>()

    useEffect(() => {
        setShowPreviewSwitcher(isPreviewHost())
        setPreviewArm(getInitialPreviewArm())
    }, [])

    const handlePreviewArmChange = (arm: string) => {
        setPreviewArm(arm)
        const url = new URL(window.location.href)
        url.searchParams.set(HERO_EXPERIMENT_PREVIEW_PARAM, arm)
        window.history.replaceState(window.history.state, '', url.toString())
    }
    // END PREVIEW ONLY

    useEffect(() => {
        if (appWindow) {
            setWindowTitle(appWindow, 'home.mdx')
        }
    }, [])

    return (
        <ReaderView proseSize="lg" hideLeftSidebar showQuestions={false}>
            <div className="space-y-12">
                {showPreviewSwitcher && (
                    <HeroExperimentPreviewSwitcher arm={previewArm ?? 'control'} onChange={handlePreviewArmChange} />
                )}
                <Hero />
                <RenderInClient
                    placeholder={
                        <HeroExperimentExposure>
                            <Control />
                        </HeroExperimentExposure>
                    }
                    render={() => renderHeroExperimentSlot(previewArm)}
                />
                <HitCounter />
            </div>
        </ReaderView>
    )
}
