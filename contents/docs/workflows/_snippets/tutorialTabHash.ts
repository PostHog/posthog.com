import React, { useEffect, useRef, useState } from 'react'
import { Tab as HeadlessTab } from '@headlessui/react'

const MAX_SCROLL_FRAMES = 20

function normalizePath(pathname: string): string {
    if (pathname.length > 1 && pathname.endsWith('/')) {
        return pathname.slice(0, -1)
    }
    return pathname
}

function decodeFragmentId(hash: string): string | null {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash
    if (!raw) {
        return null
    }
    try {
        return decodeURIComponent(raw)
    } catch {
        return raw
    }
}

function getDirectPanels(root: HTMLElement | null): HTMLElement[] {
    if (!root) {
        return []
    }
    return Array.from(root.querySelectorAll<HTMLElement>('[role="tabpanel"]')).filter((panel) => {
        const ancestorPanel = panel.parentElement?.closest('[role="tabpanel"]')
        return !ancestorPanel || !root.contains(ancestorPanel)
    })
}

function findElementByIdWithin(container: Element, id: string): HTMLElement | null {
    for (const el of Array.from(container.querySelectorAll<HTMLElement>('[id]'))) {
        if (el.id === id) {
            return el
        }
    }
    return null
}

function isPanelVisible(panel: HTMLElement): boolean {
    if (panel.classList.contains('hidden') || panel.hidden) {
        return false
    }
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        return window.getComputedStyle(panel).display !== 'none'
    }
    return true
}

export type TutorialTabsCoreProps = {
    tabs: string[]
    children: React.ReactNode
    isActiveWindow?: boolean
    windowPath?: string
    locationSearch?: string
    locationHash?: string
}

type PendingScroll = {
    id: string
    panelIndex: number
    seq: number
}

export function TutorialTabsCore({
    tabs,
    children,
    isActiveWindow = true,
    windowPath,
    locationSearch,
    locationHash,
}: TutorialTabsCoreProps): React.ReactElement {
    const [selectedIndex, setSelectedIndex] = useState(0)
    const [pendingScroll, setPendingScroll] = useState<PendingScroll | null>(null)
    const selectedIndexRef = useRef(selectedIndex)
    const rootRef = useRef<HTMLDivElement | null>(null)
    const seqRef = useRef(0)
    const isActiveRef = useRef(isActiveWindow)
    const windowPathRef = useRef(windowPath)
    const wasActiveRef = useRef(isActiveWindow)
    const lastPropSearchRef = useRef(locationSearch ?? '')
    const lastWindowLocationKeyRef = useRef<string | null>(null)
    const tabKey = tabs.join('\0')

    selectedIndexRef.current = selectedIndex
    isActiveRef.current = isActiveWindow
    windowPathRef.current = windowPath

    const ownsCurrentLocation = (): boolean => {
        if (!isActiveRef.current || typeof window === 'undefined') {
            return false
        }
        if (windowPathRef.current) {
            return normalizePath(windowPathRef.current) === normalizePath(window.location.pathname)
        }
        return true
    }

    const applyLocation = (search: string, hash: string, preserveIfUnmatched: boolean): boolean => {
        const tabLabels = tabKey.split('\0')
        const panels = getDirectPanels(rootRef.current)
        const targetId = decodeFragmentId(hash)
        if (targetId) {
            const panelIndex = panels.findIndex((panel) => findElementByIdWithin(panel, targetId) !== null)
            if (panelIndex >= 0 && panelIndex < tabLabels.length) {
                setSelectedIndex(panelIndex)
                setPendingScroll({ id: targetId, panelIndex, seq: ++seqRef.current })
                return true
            }
        }

        const tabParam = new URLSearchParams(search).get('tab')
        if (tabParam) {
            const paramIndex = tabLabels.indexOf(tabParam)
            if (paramIndex >= 0) {
                setSelectedIndex(paramIndex)
                setPendingScroll(null)
                return true
            }
        }

        if (!preserveIfUnmatched) {
            setSelectedIndex(0)
        }
        setPendingScroll(null)
        return false
    }

    const handleChange = (index: number): void => {
        setPendingScroll(null)
        if (typeof window !== 'undefined' && tabs[index] && ownsCurrentLocation()) {
            const url = new URL(window.location.href)
            url.searchParams.set('tab', tabs[index])
            url.hash = ''
            window.history.pushState({}, '', url)
            lastWindowLocationKeyRef.current = `${url.search}|`
        }
        setSelectedIndex(index)
    }

    useEffect(() => {
        if (typeof window === 'undefined') {
            return
        }
        if (ownsCurrentLocation()) {
            lastWindowLocationKeyRef.current = `${window.location.search}|${window.location.hash}`
            applyLocation(window.location.search, window.location.hash, false)
        } else {
            lastWindowLocationKeyRef.current = `${locationSearch ?? ''}|${locationHash ?? ''}`
        }

        const onHashChange = (): void => {
            if (!ownsCurrentLocation()) {
                return
            }
            lastWindowLocationKeyRef.current = `${window.location.search}|${window.location.hash}`
            applyLocation(window.location.search, window.location.hash, true)
        }

        const onPopState = (): void => {
            if (!ownsCurrentLocation()) {
                return
            }
            lastWindowLocationKeyRef.current = `${window.location.search}|${window.location.hash}`
            applyLocation(window.location.search, window.location.hash, Boolean(window.location.hash))
        }

        window.addEventListener('hashchange', onHashChange)
        window.addEventListener('popstate', onPopState)
        return () => {
            window.removeEventListener('hashchange', onHashChange)
            window.removeEventListener('popstate', onPopState)
        }
    }, [tabKey])

    useEffect(() => {
        const becameActive = isActiveWindow && !wasActiveRef.current
        wasActiveRef.current = isActiveWindow
        const nextPropSearch = locationSearch ?? ''
        const propSearchChanged = nextPropSearch !== lastPropSearchRef.current
        lastPropSearchRef.current = nextPropSearch

        if (typeof window === 'undefined' || !ownsCurrentLocation()) {
            return
        }
        const key = `${window.location.search}|${window.location.hash}`
        if (lastWindowLocationKeyRef.current === null) {
            lastWindowLocationKeyRef.current = key
            return
        }
        if (key === lastWindowLocationKeyRef.current && !becameActive) {
            return
        }
        lastWindowLocationKeyRef.current = key
        const searchToApply = becameActive && !propSearchChanged ? '' : window.location.search
        const appliedHashOrTab = applyLocation(searchToApply, window.location.hash, true)
        if (becameActive && !propSearchChanged && !appliedHashOrTab) {
            const visibleTab = tabKey.split('\0')[selectedIndexRef.current]
            const url = new URL(window.location.href)
            if (visibleTab && url.searchParams.get('tab') && url.searchParams.get('tab') !== visibleTab) {
                url.searchParams.set('tab', visibleTab)
                window.history.replaceState({}, '', url)
                lastWindowLocationKeyRef.current = `${url.search}|${url.hash}`
            }
        }
    }, [locationSearch, locationHash, isActiveWindow, windowPath, tabKey])

    useEffect(() => {
        if (!pendingScroll || typeof window === 'undefined') {
            return
        }
        let cancelled = false
        let rafId: number | null = null
        let observer: MutationObserver | null = null
        let frames = 0

        const tryScroll = (): boolean => {
            if (cancelled) {
                return true
            }
            const panels = getDirectPanels(rootRef.current)
            const panel = panels[pendingScroll.panelIndex]
            if (!panel || !isPanelVisible(panel)) {
                return false
            }
            const target = findElementByIdWithin(panel, pendingScroll.id)
            if (!target) {
                return true
            }
            target.scrollIntoView({ block: 'start' })
            setPendingScroll((current) => (current?.seq === pendingScroll.seq ? null : current))
            return true
        }

        if (tryScroll()) {
            return
        }

        const panels = getDirectPanels(rootRef.current)
        const panel = panels[pendingScroll.panelIndex]
        if (panel && typeof MutationObserver !== 'undefined') {
            observer = new MutationObserver(() => {
                if (tryScroll()) {
                    observer?.disconnect()
                    observer = null
                    if (rafId !== null) {
                        cancelAnimationFrame(rafId)
                        rafId = null
                    }
                }
            })
            observer.observe(panel, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] })
        }

        const scheduleFrame = (): void => {
            if (cancelled || frames >= MAX_SCROLL_FRAMES || typeof requestAnimationFrame !== 'function') {
                return
            }
            frames += 1
            rafId = requestAnimationFrame(() => {
                rafId = null
                if (tryScroll()) {
                    observer?.disconnect()
                    observer = null
                    return
                }
                scheduleFrame()
            })
        }
        scheduleFrame()

        return () => {
            cancelled = true
            observer?.disconnect()
            if (rafId !== null) {
                cancelAnimationFrame(rafId)
            }
        }
    }, [selectedIndex, pendingScroll])

    return React.createElement(
        'div',
        { ref: rootRef },
        React.createElement(
            HeadlessTab.Group,
            { selectedIndex, onChange: handleChange, as: 'div', className: 'my-4' },
            children
        )
    )
}
