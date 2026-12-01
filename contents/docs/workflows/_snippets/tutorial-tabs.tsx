import React, { useEffect, useRef, useState } from 'react'
import { Tab as HeadlessTab } from '@headlessui/react'
import { resolveTabIndexFromUrl } from './tutorialTabHash'

type TutorialTabsProps = {
    tabs: string[]
    children: React.ReactNode
}

export function TutorialTabs({ tabs, children }: TutorialTabsProps): JSX.Element {
    const [selectedIndex, setSelectedIndex] = useState(0)
    const [pendingScrollId, setPendingScrollId] = useState<string | null>(null)
    const rootRef = useRef<HTMLDivElement | null>(null)
    const tabKey = tabs.join('\0')

    const handleChange = (index: number): void => {
        if (typeof window !== 'undefined' && tabs[index]) {
            const url = new URL(window.location.href)
            url.searchParams.set('tab', tabs[index])
            url.hash = ''
            window.history.pushState({}, '', url)
        }
        setSelectedIndex(index)
    }

    useEffect(() => {
        if (typeof window === 'undefined') {
            return
        }
        const tabLabels = tabKey.split('\0')
        const syncFromLocation = (): void => {
            const root = rootRef.current
            const panels = Array.from(root?.querySelectorAll('[role="tabpanel"]') ?? []).filter((panel) => {
                const ancestorPanel = panel.parentElement?.closest('[role="tabpanel"]')
                return !ancestorPanel || !root?.contains(ancestorPanel)
            })
            const { index, targetId } = resolveTabIndexFromUrl({
                tabs: tabLabels,
                search: window.location.search,
                hash: window.location.hash,
                findPanelIndexById: (id) => {
                    const target = document.getElementById(id)
                    if (!target) {
                        return -1
                    }
                    return panels.findIndex((panel) => panel.contains(target))
                },
            })
            setSelectedIndex(index)
            if (targetId) {
                setPendingScrollId(targetId)
            }
        }

        syncFromLocation()
        window.addEventListener('hashchange', syncFromLocation)
        window.addEventListener('popstate', syncFromLocation)
        return () => {
            window.removeEventListener('hashchange', syncFromLocation)
            window.removeEventListener('popstate', syncFromLocation)
        }
    }, [tabKey])

    useEffect(() => {
        if (!pendingScrollId || typeof document === 'undefined') {
            return
        }
        document.getElementById(pendingScrollId)?.scrollIntoView({ block: 'start' })
        setPendingScrollId(null)
    }, [selectedIndex, pendingScrollId])

    return (
        <div ref={rootRef}>
            <HeadlessTab.Group selectedIndex={selectedIndex} onChange={handleChange} as="div" className="my-4">
                {children}
            </HeadlessTab.Group>
        </div>
    )
}
