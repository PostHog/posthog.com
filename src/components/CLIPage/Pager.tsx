import React, { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Kbd } from 'components/UI/Kbd'

const LINE_PX = 24
const TOAST_MS = 2400

const HELP = (
    <span className="flex flex-wrap items-center gap-1.5">
        <Kbd size="sm">j</Kbd>
        <Kbd size="sm">k</Kbd> scroll · <Kbd size="sm">g</Kbd>
        <Kbd size="sm">G</Kbd> top and bottom · <Kbd size="sm">q</Kbd> to try to quit
    </span>
)

// The `less` status bar at the bottom of the window, and its keys (j/k, g/G, q, h).
// A window on posthog.com scrolls inside ReaderView's ScrollArea, not the browser, so the bar sticks to
// the bottom of that viewport and the keys listen on it. They only work while this window has focus.
export default function Pager({ rootRef }: { rootRef: React.RefObject<HTMLElement> }): JSX.Element {
    const reducedMotion = useReducedMotion()
    const [line, setLine] = useState(1)
    const [atEnd, setAtEnd] = useState(false)
    const [section, setSection] = useState('NAME')
    const [toast, setToast] = useState<React.ReactNode>(null)
    const toastTimer = useRef<ReturnType<typeof setTimeout>>()

    useEffect(() => {
        const root = rootRef.current
        const viewport = root?.closest<HTMLElement>('[data-radix-scroll-area-viewport]')
        if (!root || !viewport) return

        const say = (message: React.ReactNode) => {
            setToast(message)
            clearTimeout(toastTimer.current)
            toastTimer.current = setTimeout(() => setToast(null), TOAST_MS)
        }

        const update = () => {
            const { scrollTop, scrollHeight, clientHeight } = viewport
            setLine(Math.max(1, Math.round(scrollTop / LINE_PX) + 1))
            const end = scrollTop >= scrollHeight - clientHeight - 2
            setAtEnd(end)
            const fold = end ? Infinity : viewport.getBoundingClientRect().top + clientHeight * 0.35
            let current = 'NAME'
            root.querySelectorAll<HTMLElement>('[data-section]').forEach((element) => {
                if (element.getBoundingClientRect().top < fold) current = element.dataset.section || current
            })
            setSection(current)
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return
            if ((event.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]')) return
            const behavior = reducedMotion ? 'auto' : 'smooth'
            switch (event.key) {
                case 'j':
                    viewport.scrollBy({ top: LINE_PX * 3, behavior })
                    break
                case 'k':
                    viewport.scrollBy({ top: -LINE_PX * 3, behavior })
                    break
                case 'g':
                    viewport.scrollTo({ top: 0, behavior })
                    break
                case 'G':
                    viewport.scrollTo({ top: viewport.scrollHeight, behavior })
                    break
                case 'q':
                    say("This is a browser. You're free to leave whenever.")
                    break
                case 'h':
                    say(HELP)
                    break
                default:
                    return
            }
            event.preventDefault()
        }

        update()
        viewport.addEventListener('scroll', update, { passive: true })
        viewport.addEventListener('keydown', onKeyDown)
        window.addEventListener('resize', update)
        return () => {
            viewport.removeEventListener('scroll', update)
            viewport.removeEventListener('keydown', onKeyDown)
            window.removeEventListener('resize', update)
            clearTimeout(toastTimer.current)
        }
    }, [rootRef, reducedMotion])

    return (
        <div className="sticky bottom-0 z-10 mt-12">
            <div
                role="status"
                className={`absolute bottom-full left-1/2 mb-2 w-max max-w-full -translate-x-1/2 rounded border border-primary bg-primary px-3 py-2 font-code text-xs text-primary shadow-lg transition-opacity ${
                    toast ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
            >
                {toast}
            </div>
            <div
                className="flex items-center justify-between gap-3 bg-[rgb(var(--text-primary))] px-3 py-1 font-code text-xs text-[rgb(var(--bg))]"
                aria-hidden="true"
            >
                <span className="truncate">
                    {atEnd ? '(END)' : `Manual page hog(1) line ${line} (press h for help or q to quit)`}
                </span>
                <span className="hidden shrink-0 @lg/reader-content:inline">{section}</span>
            </div>
        </div>
    )
}
