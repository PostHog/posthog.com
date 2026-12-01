import React, { useCallback } from 'react'
import { useApp } from '../../../../src/context/App'
import { useWindow, type AppWindow } from '../../../../src/context/Window'
import { TutorialTabsCore } from './tutorialTabHash'

type TutorialTabsProps = {
    tabs: string[]
    children: React.ReactNode
}

type BringToFrontWithLocation = (item: AppWindow, location?: Location) => void

export function TutorialTabs({ tabs, children }: TutorialTabsProps): JSX.Element {
    const { focusedWindow, bringToFront } = useApp()
    const { appWindow } = useWindow()
    const isActiveWindow = !appWindow || !focusedWindow || focusedWindow.key === appWindow.key

    const handleLocationChange = useCallback(
        (url: URL) => {
            if (!appWindow) {
                return
            }
            const nextLocation = {
                ...(appWindow.location ?? {}),
                pathname: url.pathname,
                search: url.search,
                hash: url.hash,
                href: url.href,
            } as Location
            ;(bringToFront as BringToFrontWithLocation)(appWindow, nextLocation)
        },
        [appWindow, bringToFront]
    )

    return (
        <TutorialTabsCore
            tabs={tabs}
            isActiveWindow={isActiveWindow}
            windowPath={appWindow?.path}
            locationSearch={appWindow?.location?.search}
            locationHash={appWindow?.location?.hash}
            onLocationChange={handleLocationChange}
        >
            {children}
        </TutorialTabsCore>
    )
}
