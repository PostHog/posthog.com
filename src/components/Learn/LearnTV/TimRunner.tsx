import React from 'react'
import Switch from 'components/RadixUI/Switch'
import usePostHog from 'hooks/usePostHog'
import { useCommunityChecklist } from '../Home/Corkboard/useCommunityChecklist'
import { useTimRunnerMode } from './useTimRunnerMode'

const TIM_RUNNER_LOOP = 'https://res.cloudinary.com/dmukukwp6/video/upload/tim_runner_loop_886aa31645.mp4'

export const TimRunnerLoop = React.memo(function TimRunnerLoop(): JSX.Element | null {
    const { isTimRunnerOn } = useTimRunnerMode()
    if (!isTimRunnerOn) return null
    return (
        <video
            src={TIM_RUNNER_LOOP}
            aria-hidden="true"
            autoPlay
            muted
            loop
            playsInline
            className="pointer-events-none absolute left-4 top-4 hidden @md:block w-[13%] min-w-24 aspect-[9/16] object-cover rounded border border-primary"
        />
    )
})

export const TimRunnerSwitch = React.memo(function TimRunnerSwitch(): JSX.Element | null {
    const posthog = usePostHog()
    const { isTimRunnerOn, hasSetTimRunnerMode, setTimRunnerMode } = useTimRunnerMode()
    const { isComplete } = useCommunityChecklist({ shouldDeferForumCheck: true })
    if (!isComplete && !hasSetTimRunnerMode) return null
    return (
        <Switch
            label="Tim Runner mode"
            checked={isTimRunnerOn}
            onChange={(isEnabled) => {
                setTimRunnerMode(isEnabled)
                posthog?.capture('learn_tim_runner_toggled', { enabled: isEnabled })
            }}
            className="hidden @md:inline-flex [&_label]:text-sm [&_label]:font-semibold [&_label]:dark:text-white [&_label]:sr-only @2xl:[&_label]:not-sr-only @2xl:[&_label]:pr-2"
        />
    )
})
