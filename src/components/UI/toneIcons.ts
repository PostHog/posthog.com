import { IconCheckCircle, IconInfo, IconSparkles, IconWarning } from '@posthog/icons'
import { isStatusAlias } from './colors'
import type { ColorOrStatus, StatusAlias } from './colors'

export const toneIcons: Record<StatusAlias, typeof IconInfo> = {
    neutral: IconInfo,
    info: IconInfo,
    success: IconCheckCircle,
    warning: IconWarning,
    error: IconWarning,
    brand: IconSparkles,
}

export const statusIcon = (value: ColorOrStatus): typeof IconInfo =>
    isStatusAlias(value) ? toneIcons[value] : IconInfo
