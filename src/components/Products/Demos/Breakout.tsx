import React, { useEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { IconBrowser, IconExpand45Chevrons, IconTerminal, IconX } from '@posthog/icons'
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

const NUDGE = [
    'group-hover:-translate-x-1 group-hover:-translate-y-1 group-focus-visible:-translate-x-1 group-focus-visible:-translate-y-1',
    'group-hover:translate-x-1 group-hover:-translate-y-1 group-focus-visible:translate-x-1 group-focus-visible:-translate-y-1',
    'group-hover:-translate-x-1 group-hover:translate-y-1 group-focus-visible:-translate-x-1 group-focus-visible:translate-y-1',
    'group-hover:translate-x-1 group-hover:translate-y-1 group-focus-visible:translate-x-1 group-focus-visible:translate-y-1',
]

const EXPANDED_ATTRIBUTE = 'data-demos-expanded'

const transitionName = (index: number): string => `demos-surface-${index}`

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
    const canExpand = mounted && !isMobile

    useEffect(() => setMounted(true), [])

    const toggle = (next: boolean) => {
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
            <button
                type="button"
                disabled={!canExpand}
                aria-label={canExpand ? 'Expand all four demos into windows' : undefined}
                onClick={() => toggle(true)}
                className="group relative grid w-full gap-3 rounded-lg text-left @md:grid-cols-2 enabled:cursor-pointer"
            >
                {SURFACES.map((surface, index) => (
                    <span
                        key={surface.name}
                        style={{ viewTransitionName: open ? undefined : transitionName(index) }}
                        className={`block aspect-[8/5] overflow-hidden rounded-lg border border-primary bg-primary transition-[transform,box-shadow] duration-300 ease-out ${
                            canExpand ? `group-hover:shadow-md group-focus-visible:shadow-md ${NUDGE[index]}` : ''
                        } ${open ? 'invisible' : ''}`}
                    >
                        {!open && <Preview {...surface} />}
                    </span>
                ))}
                {canExpand && (
                    <span
                        data-scheme={WINDOW_SCHEME}
                        className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 scale-90 items-center gap-1.5 rounded-full border border-primary bg-primary px-3 py-1.5 text-sm font-semibold text-primary opacity-0 shadow-md transition-[opacity,transform] duration-200 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
                    >
                        <IconExpand45Chevrons className="size-4.5" />
                        Expand
                    </span>
                )}
            </button>
            {canExpand &&
                createPortal(
                    <div aria-hidden={!open} className={`fixed inset-0 z-[45] ${open ? '' : 'invisible'}`}>
                        <div
                            aria-hidden
                            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                            onClick={() => toggle(false)}
                        />
                        <div
                            className="pointer-events-none absolute inset-x-0 bottom-0 grid grid-cols-2 grid-rows-2 gap-3 p-3"
                            style={{ top: taskbarHeight }}
                        >
                            {SURFACES.map((surface, index) => (
                                <div
                                    key={surface.name}
                                    role="dialog"
                                    aria-label={surface.windowTitle}
                                    data-scheme={WINDOW_SCHEME}
                                    style={{ viewTransitionName: open ? transitionName(index) : undefined }}
                                    className="pointer-events-auto flex min-h-0 flex-col overflow-hidden rounded-lg border border-primary bg-primary shadow-md"
                                >
                                    <div className="flex items-center bg-primary px-1 py-0.5">
                                        <p className="my-0 ml-1.5 line-clamp-1 flex-1 text-sm font-semibold text-primary">
                                            {surface.windowTitle}
                                        </p>
                                        <div className="py-0.5 pl-1.5 pr-0.5 opacity-40 transition-opacity duration-100 hover:opacity-75">
                                            <OSButton
                                                windowButton
                                                size="md"
                                                aria-label={`Close ${surface.windowTitle}`}
                                                onClick={() => toggle(false)}
                                                icon={<IconX />}
                                            />
                                        </div>
                                    </div>
                                    <div className="min-h-0 flex-1">
                                        <Preview {...surface} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>,
                    document.body
                )}
        </>
    )
}
