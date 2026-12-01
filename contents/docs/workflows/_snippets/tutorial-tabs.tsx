import React from 'react'
import { useApp } from '../../../../src/context/App'
import { useWindow } from '../../../../src/context/Window'
import { TutorialTabsCore } from './tutorialTabHash'

type TutorialTabsProps = {
    tabs: string[]
    children: React.ReactNode
}

export function TutorialTabs({ tabs, children }: TutorialTabsProps): JSX.Element {
    const { focusedWindow } = useApp()
    const { appWindow } = useWindow()
    const isActiveWindow = !appWindow || !focusedWindow || focusedWindow.key === appWindow.key

    return (
        <TutorialTabsCore
            tabs={tabs}
            isActiveWindow={isActiveWindow}
            windowPath={appWindow?.path}
            locationSearch={appWindow?.location?.search}
            locationHash={appWindow?.location?.hash}
        >
            {children}
        </TutorialTabsCore>
    )
}
