import assert from 'node:assert/strict'
import test from 'node:test'
import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { Tab as HeadlessTab } from '@headlessui/react'
import { JSDOM } from 'jsdom'

import { TutorialTabsCore, type TutorialTabsCoreProps } from './tutorialTabHash.ts'

const TABS = ['With your agent', 'By hand']

type ScrollCall = {
    element: HTMLElement
    id: string
    windowLabel: string | null
    panelHiddenAtScroll: boolean
}

type TestHarness = {
    dom: JSDOM
    root: Root
    container: HTMLElement
    scrollCalls: ScrollCall[]
    flushFrames: () => Promise<void>
    cleanup: () => Promise<void>
}

function setupDom(url: string): TestHarness {
    const dom = new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>', { url })
    const scrollCalls: ScrollCall[] = []
    let nextRafId = 1
    const rafCallbacks = new Map<number, FrameRequestCallback>()

    ;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true
    ;(globalThis as Record<string, unknown>).window = dom.window
    ;(globalThis as Record<string, unknown>).document = dom.window.document
    ;(globalThis as Record<string, unknown>).HTMLElement = dom.window.HTMLElement
    ;(globalThis as Record<string, unknown>).Element = dom.window.Element
    ;(globalThis as Record<string, unknown>).Node = dom.window.Node
    ;(globalThis as Record<string, unknown>).MutationObserver = dom.window.MutationObserver
    ;(globalThis as Record<string, unknown>).HashChangeEvent = dom.window.HashChangeEvent
    ;(globalThis as Record<string, unknown>).PopStateEvent = dom.window.PopStateEvent
    ;(globalThis as Record<string, unknown>).requestAnimationFrame = (cb: FrameRequestCallback) => {
        const id = nextRafId++
        rafCallbacks.set(id, cb)
        return id
    }
    ;(globalThis as Record<string, unknown>).cancelAnimationFrame = (id: number) => {
        rafCallbacks.delete(id)
    }

    dom.window.HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
        const panel = this.closest('[role="tabpanel"]')
        const win = this.closest('[data-window]')
        scrollCalls.push({
            element: this,
            id: this.id,
            windowLabel: win?.getAttribute('data-window') ?? null,
            panelHiddenAtScroll: panel ? panel.classList.contains('hidden') : false,
        })
    }

    const container = dom.window.document.getElementById('app')
    assert.ok(container)
    const root = createRoot(container)

    const flushFrames = async (): Promise<void> => {
        await act(async () => {
            for (let i = 0; i < 4; i++) {
                const batch = [...rafCallbacks.entries()]
                rafCallbacks.clear()
                for (const [, cb] of batch) {
                    cb(16 * (i + 1))
                }
                await new Promise((r) => setImmediate(r))
            }
        })
    }

    const cleanup = async (): Promise<void> => {
        await act(async () => {
            root.unmount()
        })
        dom.window.close()
    }

    return { dom, root, container, scrollCalls, flushFrames, cleanup }
}

function renderTutorialFixture(
    windowLabel: string,
    props: Omit<TutorialTabsCoreProps, 'tabs' | 'children'>,
    headings: { agentId: string; byHandId: string }
): React.ReactElement {
    return React.createElement(
        'section',
        { 'data-window': windowLabel },
        React.createElement(
            TutorialTabsCore,
            { tabs: TABS, ...props },
            React.createElement(
                HeadlessTab.List,
                null,
                React.createElement(HeadlessTab, null, 'With your agent'),
                React.createElement(HeadlessTab, null, 'By hand')
            ),
            React.createElement(
                HeadlessTab.Panels,
                null,
                React.createElement(
                    HeadlessTab.Panel,
                    { static: true, className: ({ selected }: { selected: boolean }) => (selected ? '' : 'hidden') },
                    React.createElement('h3', { id: headings.agentId }, 'Connect your agent')
                ),
                React.createElement(
                    HeadlessTab.Panel,
                    { static: true, className: ({ selected }: { selected: boolean }) => (selected ? '' : 'hidden') },
                    React.createElement('h3', { id: headings.byHandId }, 'Manual step')
                )
            )
        ),
        React.createElement('h2', { id: 'what-you-learned' }, 'What you learned')
    )
}

function visibleTabLabel(scope: Element): string | null {
    const selected = scope.querySelector('[role="tab"][aria-selected="true"]')
    return selected?.textContent?.trim() ?? null
}

function visiblePanelHeadingIds(scope: Element): string[] {
    return Array.from(scope.querySelectorAll('[role="tabpanel"]'))
        .filter((panel) => !panel.classList.contains('hidden'))
        .flatMap((panel) => Array.from(panel.querySelectorAll('h3')).map((h) => h.id))
}

test('fragment opens the owning tutorial tab and scrolls only after the panel is visible', async () => {
    const h = setupDom('https://posthog.com/docs/workflows/automations/first-automation#9-test-it')
    try {
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    { windowPath: '/docs/workflows/automations/first-automation' },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })
        await h.flushFrames()

        assert.equal(visibleTabLabel(h.container), 'By hand')
        assert.deepEqual(visiblePanelHeadingIds(h.container), ['9-test-it'])
        assert.equal(h.scrollCalls.length, 1)
        assert.equal(h.scrollCalls[0].id, '9-test-it')
        assert.equal(h.scrollCalls[0].panelHiddenAtScroll, false)
    } finally {
        await h.cleanup()
    }
})

test('encoded fragment opens the owning tutorial tab and scrolls the matching heading into view', async () => {
    const h = setupDom('https://posthog.com/docs/workflows/automations/first-automation#step%20one')
    try {
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    { windowPath: '/docs/workflows/automations/first-automation' },
                    { agentId: 'connect-your-agent', byHandId: 'step one' }
                )
            )
        })
        await h.flushFrames()

        assert.equal(visibleTabLabel(h.container), 'By hand')
        assert.deepEqual(visiblePanelHeadingIds(h.container), ['step one'])
        assert.equal(h.scrollCalls.length, 1)
        assert.equal(h.scrollCalls[0].id, 'step one')
        assert.equal(h.scrollCalls[0].panelHiddenAtScroll, false)
    } finally {
        await h.cleanup()
    }
})

test('valid tab query with an external fragment keeps the requested tab visible', async () => {
    const h = setupDom('https://posthog.com/docs/workflows/automations/first-automation?tab=By+hand#what-you-learned')
    try {
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    { windowPath: '/docs/workflows/automations/first-automation' },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })
        await h.flushFrames()

        assert.equal(visibleTabLabel(h.container), 'By hand')
        assert.deepEqual(visiblePanelHeadingIds(h.container), ['9-test-it'])
        assert.equal(h.scrollCalls.length, 0)
    } finally {
        await h.cleanup()
    }
})

test('unknown tab query and unknown fragment fall back to the default first tab', async () => {
    const h = setupDom('https://posthog.com/docs/workflows/automations/first-automation?tab=Unknown#nonexistent')
    try {
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    { windowPath: '/docs/workflows/automations/first-automation' },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })
        await h.flushFrames()

        assert.equal(visibleTabLabel(h.container), 'With your agent')
        assert.deepEqual(visiblePanelHeadingIds(h.container), ['connect-your-agent'])
        assert.equal(h.scrollCalls.length, 0)
    } finally {
        await h.cleanup()
    }
})

test('multi-window isolation keeps background tutorials intact and scrolls only the active window heading', async () => {
    const h = setupDom('https://posthog.com/docs/workflows/tutorials/first-broadcast?tab=By+hand')
    try {
        // 1. Broadcast window opens and lands on By hand
        await act(async () => {
            h.root.render(
                React.createElement(
                    React.Fragment,
                    null,
                    renderTutorialFixture(
                        'broadcast',
                        { isActiveWindow: true, windowPath: '/docs/workflows/tutorials/first-broadcast' },
                        { agentId: 'connect-your-agent', byHandId: '5-send-a-test' }
                    )
                )
            )
        })
        await h.flushFrames()

        const broadcastWin = h.container.querySelector('[data-window="broadcast"]')
        assert.ok(broadcastWin)
        assert.equal(visibleTabLabel(broadcastWin), 'By hand')

        // 2. Automation window opens in front with #9-test-it while broadcast stays open in the background
        h.dom.reconfigure({ url: 'https://posthog.com/docs/workflows/automations/first-automation#9-test-it' })
        await act(async () => {
            h.root.render(
                React.createElement(
                    React.Fragment,
                    null,
                    renderTutorialFixture(
                        'broadcast',
                        { isActiveWindow: false, windowPath: '/docs/workflows/tutorials/first-broadcast' },
                        { agentId: 'connect-your-agent', byHandId: '5-send-a-test' }
                    ),
                    renderTutorialFixture(
                        'automation',
                        {
                            isActiveWindow: true,
                            windowPath: '/docs/workflows/automations/first-automation',
                            locationHash: '#9-test-it',
                        },
                        { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                    )
                )
            )
        })
        await h.flushFrames()

        const automationWin = h.container.querySelector('[data-window="automation"]')
        assert.ok(automationWin)
        assert.equal(visibleTabLabel(broadcastWin), 'By hand')
        assert.equal(visibleTabLabel(automationWin), 'By hand')
        assert.equal(h.scrollCalls.length, 1)
        assert.equal(h.scrollCalls[0].windowLabel, 'automation')
        assert.equal(h.scrollCalls[0].id, '9-test-it')

        // 3. Opening #connect-your-agent (an ID shared by both windows) scrolls ONLY the automation window
        h.dom.reconfigure({
            url: 'https://posthog.com/docs/workflows/automations/first-automation#connect-your-agent',
        })
        await act(async () => {
            h.dom.window.dispatchEvent(new h.dom.window.HashChangeEvent('hashchange'))
        })
        await h.flushFrames()

        assert.equal(visibleTabLabel(broadcastWin), 'By hand')
        assert.equal(visibleTabLabel(automationWin), 'With your agent')
        assert.equal(h.scrollCalls.length, 2)
        assert.equal(h.scrollCalls[1].windowLabel, 'automation')
        assert.equal(h.scrollCalls[1].id, 'connect-your-agent')
        assert.equal(h.scrollCalls[1].panelHiddenAtScroll, false)

        // 4. Manual click in the active window clears the hash and writes ?tab=
        const byHandBtn = Array.from(automationWin.querySelectorAll('[role="tab"]')).find(
            (el) => el.textContent?.trim() === 'By hand'
        ) as HTMLElement | undefined
        assert.ok(byHandBtn)
        await act(async () => {
            byHandBtn.click()
        })
        assert.equal(h.dom.window.location.hash, '')
        assert.equal(new URLSearchParams(h.dom.window.location.search).get('tab'), 'By hand')
    } finally {
        await h.cleanup()
    }
})

test('reactivating an existing tutorial via its original fragment link reopens the target tab and scrolls', async () => {
    const h = setupDom('https://posthog.com/docs/workflows/automations/first-automation#9-test-it')
    try {
        // 1. Open automation tutorial at #9-test-it
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    {
                        isActiveWindow: true,
                        windowPath: '/docs/workflows/automations/first-automation',
                        locationHash: '#9-test-it',
                    },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })
        await h.flushFrames()
        assert.equal(visibleTabLabel(h.container), 'By hand')
        assert.equal(h.scrollCalls.length, 1)

        // 2. Switch manually to "With your agent"
        const agentBtn = Array.from(h.container.querySelectorAll('[role="tab"]')).find(
            (el) => el.textContent?.trim() === 'With your agent'
        ) as HTMLElement | undefined
        assert.ok(agentBtn)
        await act(async () => {
            agentBtn.click()
        })
        assert.equal(visibleTabLabel(h.container), 'With your agent')

        // 3. Deactivate window while another window is active
        h.dom.reconfigure({ url: 'https://posthog.com/docs/workflows/tutorials/first-broadcast' })
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    {
                        isActiveWindow: false,
                        windowPath: '/docs/workflows/automations/first-automation',
                        locationHash: '#9-test-it',
                    },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })
        await h.flushFrames()
        assert.equal(visibleTabLabel(h.container), 'With your agent')

        // 4. Plain refocus without a fragment keeps the user's chosen "With your agent" tab
        h.dom.reconfigure({ url: 'https://posthog.com/docs/workflows/automations/first-automation' })
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    {
                        isActiveWindow: true,
                        windowPath: '/docs/workflows/automations/first-automation',
                        locationHash: '#9-test-it',
                    },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })
        await h.flushFrames()
        assert.equal(visibleTabLabel(h.container), 'With your agent')
        assert.equal(h.scrollCalls.length, 1)

        // 5. Deactivate again, then follow the original #9-test-it fragment link from another window
        h.dom.reconfigure({ url: 'https://posthog.com/docs/workflows/tutorials/first-broadcast' })
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    {
                        isActiveWindow: false,
                        windowPath: '/docs/workflows/automations/first-automation',
                        locationHash: '#9-test-it',
                    },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })

        h.dom.reconfigure({ url: 'https://posthog.com/docs/workflows/automations/first-automation#9-test-it' })
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    {
                        isActiveWindow: true,
                        windowPath: '/docs/workflows/automations/first-automation',
                        locationHash: '#9-test-it',
                    },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })
        await h.flushFrames()

        assert.equal(visibleTabLabel(h.container), 'By hand')
        assert.equal(h.scrollCalls.length, 2)
        assert.equal(h.scrollCalls[1].id, '9-test-it')
        assert.equal(h.scrollCalls[1].panelHiddenAtScroll, false)
    } finally {
        await h.cleanup()
    }
})

test('refocusing keeps the chosen tab while following the original tab query link switches back', async () => {
    const h = setupDom('https://posthog.com/docs/workflows/automations/first-automation?tab=By+hand')
    let storedWindowSearch = '?tab=By+hand'
    let storedWindowHash = ''
    const syncWindow = (url: URL): void => {
        storedWindowSearch = url.search
        storedWindowHash = url.hash
    }
    try {
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    {
                        isActiveWindow: true,
                        windowPath: '/docs/workflows/automations/first-automation',
                        locationSearch: storedWindowSearch,
                        locationHash: storedWindowHash,
                        onLocationChange: syncWindow,
                    },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })
        await h.flushFrames()
        assert.equal(visibleTabLabel(h.container), 'By hand')

        // User switches manually to "With your agent", updating the stored OS window location
        const agentBtn = Array.from(h.container.querySelectorAll('[role="tab"]')).find(
            (el) => el.textContent?.trim() === 'With your agent'
        ) as HTMLElement | undefined
        assert.ok(agentBtn)
        await act(async () => {
            agentBtn.click()
        })
        assert.equal(visibleTabLabel(h.container), 'With your agent')
        assert.equal(storedWindowSearch, '?tab=With+your+agent')
        assert.equal(storedWindowHash, '')

        // User focuses another window
        h.dom.reconfigure({ url: 'https://posthog.com/docs/workflows/tutorials/first-broadcast' })
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    {
                        isActiveWindow: false,
                        windowPath: '/docs/workflows/automations/first-automation',
                        locationSearch: storedWindowSearch,
                        locationHash: storedWindowHash,
                        onLocationChange: syncWindow,
                    },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })

        // 1. Plain refocus restores storedWindowSearch (?tab=With+your+agent): visible tab and URL stay in sync
        h.dom.reconfigure({
            url: `https://posthog.com/docs/workflows/automations/first-automation${storedWindowSearch}`,
        })
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    {
                        isActiveWindow: true,
                        windowPath: '/docs/workflows/automations/first-automation',
                        locationSearch: storedWindowSearch,
                        locationHash: storedWindowHash,
                        onLocationChange: syncWindow,
                    },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })
        await h.flushFrames()
        assert.equal(visibleTabLabel(h.container), 'With your agent')
        assert.equal(new URLSearchParams(h.dom.window.location.search).get('tab'), 'With your agent')

        // 2. Focus another window, then follow an explicit ?tab=By+hand link back to the automation tutorial
        h.dom.reconfigure({ url: 'https://posthog.com/docs/workflows/tutorials/first-broadcast' })
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    {
                        isActiveWindow: false,
                        windowPath: '/docs/workflows/automations/first-automation',
                        locationSearch: storedWindowSearch,
                        locationHash: storedWindowHash,
                        onLocationChange: syncWindow,
                    },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })

        h.dom.reconfigure({ url: 'https://posthog.com/docs/workflows/automations/first-automation?tab=By+hand' })
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    {
                        isActiveWindow: true,
                        windowPath: '/docs/workflows/automations/first-automation',
                        locationSearch: '?tab=By+hand',
                        locationHash: '',
                        onLocationChange: syncWindow,
                    },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })
        await h.flushFrames()

        assert.equal(visibleTabLabel(h.container), 'By hand')
        assert.equal(new URLSearchParams(h.dom.window.location.search).get('tab'), 'By hand')
    } finally {
        await h.cleanup()
    }
})

test('browser forward to an external page heading preserves the active tutorial tab', async () => {
    const h = setupDom('https://posthog.com/docs/workflows/automations/first-automation#9-test-it')
    try {
        await act(async () => {
            h.root.render(
                renderTutorialFixture(
                    'automation',
                    { windowPath: '/docs/workflows/automations/first-automation' },
                    { agentId: 'connect-your-agent', byHandId: '9-test-it' }
                )
            )
        })
        await h.flushFrames()
        assert.equal(visibleTabLabel(h.container), 'By hand')

        // Reader clicks "What you learned" in Jump-to TOC (external heading, no ?tab=), then Back, then Forward
        h.dom.reconfigure({ url: 'https://posthog.com/docs/workflows/automations/first-automation#what-you-learned' })
        await act(async () => {
            h.dom.window.dispatchEvent(new h.dom.window.HashChangeEvent('hashchange'))
        })
        assert.equal(visibleTabLabel(h.container), 'By hand')

        h.dom.reconfigure({ url: 'https://posthog.com/docs/workflows/automations/first-automation#9-test-it' })
        await act(async () => {
            h.dom.window.dispatchEvent(new h.dom.window.PopStateEvent('popstate'))
        })
        assert.equal(visibleTabLabel(h.container), 'By hand')

        h.dom.reconfigure({ url: 'https://posthog.com/docs/workflows/automations/first-automation#what-you-learned' })
        await act(async () => {
            h.dom.window.dispatchEvent(new h.dom.window.PopStateEvent('popstate'))
        })
        assert.equal(visibleTabLabel(h.container), 'By hand')
    } finally {
        await h.cleanup()
    }
})
