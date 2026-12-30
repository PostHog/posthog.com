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
        <div className="flex justify-end border-b border-primary px-4 py-1.5 @2xl:px-6">
            <Switch
                label="Tim Runner mode"
                checked={isTimRunnerOn}
                onChange={(isEnabled) => {
                    setTimRunnerMode(isEnabled)
                    posthog?.capture('learn_tim_runner_toggled', { enabled: isEnabled })
                }}
                className="font-rounded [&_label]:text-[13px] [&_label]:font-bold [&_label]:pr-2"
            />
        </div>
    )
})
