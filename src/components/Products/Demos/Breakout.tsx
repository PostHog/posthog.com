import React, { useEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { IconBrowser, IconTerminal, IconX } from '@posthog/icons'
import { IconMCP, IconSlack } from 'components/OSIcons'
import OSButton from 'components/OSButton'
import { useApp, useAppSettings } from '../../../context/App'
import { WINDOW_SCHEME } from '../../../constants/frostedSurfaces'
import WebDemo from './WebDemo'
import { useIsomorphicLayoutEffect } from 'components/UI/utils'
import './breakout.css'

const SURFACES: { name: string; windowTitle: string; Icon: typeof IconBrowser; Demo?: () => JSX.Element }[] = [
    { name: 'Web', windowTitle: 'PostHog', Icon: IconBrowser, Demo: WebDemo },
    { name: 'Slack', windowTitle: 'Slack', Icon: IconSlack },
    { name: 'CLI', windowTitle: 'Terminal', Icon: IconTerminal },
    { name: 'MCP', windowTitle: 'Claude', Icon: IconMCP },
]

const EXPANDED_ATTRIBUTE = 'data-demos-expanded'

const TRANSITION_NAME = 'demos-window'

const CANVAS = { width: 960, height: 600 }

function Scaled({ children }: { children: React.ReactNode }): JSX.Element {
    const ref = useRef<HTMLSpanElement>(null)
    const [scale, setScale] = useState(0)

    useIsomorphicLayoutEffect(() => {
        const element = ref.current
        if (!element) return
        const fit = ({ width, height }: { width: number; height: number }) =>
            setScale(Math.min(width / CANVAS.width, height / CANVAS.height))
        fit(element.getBoundingClientRect())
        const observer = new ResizeObserver(([entry]) => fit(entry.contentRect))
        observer.observe(element)
        return () => observer.disconnect()
    }, [])

    return (
        <span ref={ref} className="flex size-full items-center justify-center overflow-hidden">
            <span className="block shrink-0" style={{ ...CANVAS, transform: `scale(${scale})` }}>
                {children}
            </span>
        </span>
    )
}

const Preview = ({ name, Icon, Demo }: (typeof SURFACES)[number]): JSX.Element =>
    Demo ? (
        <Scaled>
            <Demo />
        </Scaled>
    ) : (
        <span className="flex h-full flex-col items-center justify-center gap-2 text-secondary">
            <Icon className="size-8" />
            <span className="text-sm font-semibold">{name} demo</span>
        </span>
    )

export default function Breakout(): JSX.Element {
    const { taskbarHeight } = useApp()
    const { isMobile } = useAppSettings()
    const [mounted, setMounted] = useState(false)
    const [open, setOpen] = useState(false)
    const [active, setActive] = useState(0)
    const canExpand = mounted && !isMobile
    const surface = SURFACES[active]

    useEffect(() => setMounted(true), [])

    const toggle = (next: boolean, index = active) => {
        flushSync(() => setActive(index))
        const update = () => {
            document.documentElement.toggleAttribute(EXPANDED_ATTRIBUTE, next)
            flushSync(() => setOpen(next))
        }
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (document.startViewTransition && !reducedMotion) document.startViewTransition(update)
        else update()
    }

    useEffect(() => {
        if (!open) return
        const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && toggle(false)
        window.addEventListener('keydown', onKeyDown)
        return () => {
            window.removeEventListener('keydown', onKeyDown)
            document.documentElement.removeAttribute(EXPANDED_ATTRIBUTE)
        }
    }, [open])

    return (
        <>
            <div className="grid w-full gap-3 @md:grid-cols-2">
                {SURFACES.map((card, index) => {
                    const expanded = open && index === active
                    return (
                        <button
                            key={card.name}
                            type="button"
                            disabled={!canExpand}
                            aria-label={canExpand ? `Expand the ${card.name} demo` : undefined}
                            onClick={() => toggle(true, index)}
                            style={{ viewTransitionName: index === active && !open ? TRANSITION_NAME : undefined }}
                            className={`relative block aspect-[8/5] overflow-hidden rounded-lg border border-primary bg-primary text-left transition-[transform,box-shadow] duration-300 ease-out enabled:cursor-pointer enabled:hover:-translate-y-1 enabled:hover:shadow-md enabled:focus-visible:-translate-y-1 enabled:focus-visible:shadow-md ${
                                expanded ? 'invisible' : ''
                            }`}
                        >
                            {!expanded && <Preview {...card} />}
                        </button>
                    )
                })}
            </div>
            {canExpand &&
                createPortal(
                    <div aria-hidden={!open} className={`fixed inset-0 z-[45] ${open ? '' : 'invisible'}`}>
                        <div
                            aria-hidden
                            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                            onClick={() => toggle(false)}
                        />
                        <div
                            className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center p-6 [container-type:size]"
                            style={{ top: taskbarHeight }}
                        >
                            <div
                                role="dialog"
                                aria-label={surface.windowTitle}
                                data-scheme={WINDOW_SCHEME}
                                style={{
                                    viewTransitionName: open ? TRANSITION_NAME : undefined,
                                    width: `min(100cqw, 100cqh * 8 / 5, ${CANVAS.width * 1.2}px)`,
                                }}
                                className="pointer-events-auto relative aspect-[8/5] overflow-hidden rounded-lg border border-primary bg-primary shadow-md"
                            >
                                <Preview {...surface} />
                                <div
                                    data-scheme="tertiary"
                                    className="absolute right-1 top-1 z-20 py-0.5 pl-1.5 pr-0.5 opacity-40 transition-opacity duration-100 hover:opacity-75"
                                >
                                    <OSButton
                                        windowButton
                                        size="md"
                                        aria-label={`Close ${surface.windowTitle}`}
                                        onClick={() => toggle(false)}
                                        icon={<IconX />}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </>
    )
}
