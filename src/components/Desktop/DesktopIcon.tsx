import React from 'react'
import { AppLink, AppItem } from 'components/OSIcons/AppIcon'
import ZoomHover from 'components/ZoomHover'
import { useAppWindows } from '../../context/App'
import type { AppWindow } from '../../context/Window'

interface DesktopIconProps {
    app: AppItem
}

const stripTrailingSlash = (path: string) => path.replace(/(.)\/+$/, '$1')

// The page you're on is the frontmost visible window. The URL can't tell us this:
// closing or minimizing every window leaves you on the bare desktop, still at a page's URL.
const getFrontmostPath = (windows: AppWindow[]) =>
    windows
        .filter((window) => !window.minimized)
        .reduce<AppWindow | undefined>(
            (highest, current) => (current.zIndex > (highest?.zIndex ?? -1) ? current : highest),
            undefined
        )?.path

// Memoized so window changes (drags, resizes) only re-render the icons whose active state flips.
const DesktopIconLink = React.memo(AppLink)

export default function DesktopIcon({ app }: DesktopIconProps) {
    const { windows } = useAppWindows()
    const frontmostPath = getFrontmostPath(windows)
    const isActive = !!app.url && !!frontmostPath && stripTrailingSlash(frontmostPath) === stripTrailingSlash(app.url)

    return (
        <li data-icon-label={app.label} className="w-28 min-h-[84px] flex justify-center items-start">
            {/* Same offset as ZoomHover's hover state, so the active icon looks hovered. */}
            <ZoomHover className={isActive ? 'top-[-.5px]' : ''}>
                <DesktopIconLink {...app} isActive={isActive} />
            </ZoomHover>
        </li>
    )
}
