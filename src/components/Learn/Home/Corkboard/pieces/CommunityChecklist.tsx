import React from 'react'
import { colors } from '@posthog/brand/colors'
import { useApp } from '../../../../../context/App'
import { LINE, INK, SHADOW, Pin } from '../ink'
import { useCommunityChecklist } from '../useCommunityChecklist'

/** Corn blue from @posthog/brand, `lighter`: the checklist's paper. The pad under it is the same paper, 8% darker. */
const CHECKLIST_PAPER = colors['corn-blue'].lighter
const CHECKLIST_PAD = '#9DCFDE'
/** Coral from @posthog/brand, `darker`: the red marker that ticks the boxes and says hello. */
const MARKER_RED = colors.coral.darker
const CHECKLIST_WIDTH = 305
const MARKER_FONT = { fontFamily: "'Permanent Marker', sans-serif" }

/** A checkbox, ticked in red marker when the step is done. */
function Checkbox({ isDone }: { isDone: boolean }): JSX.Element {
    return (
        <svg aria-hidden="true" className="mt-1 shrink-0 overflow-visible" width={16} height={16} viewBox="0 0 16 16">
            <rect x="1.25" y="2.25" width="12.5" height="12.5" rx="1" fill="none" stroke="#000" strokeWidth={LINE} />
            {isDone && (
                <path
                    d="M3 8.6 L6.8 12.6 L15.6 1"
                    fill="none"
                    stroke={MARKER_RED}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            )}
        </svg>
    )
}

function ChecklistReward({ isComplete }: { isComplete: boolean }): JSX.Element {
    return (
        <li
            className="m-0 pt-3 text-[16px] leading-6"
            style={{ ...MARKER_FONT, color: isComplete ? MARKER_RED : undefined }}
        >
            {isComplete ? 'Unlocked: Tim Runner mode in Learn TV!' : 'Finish the list to unlock a Learn TV secret'}
        </li>
    )
}

/**
 * The steps into the community, as a to-do list on a notepad hanging off the bottom of the board. It reads the
 * signed-in profile: visiting PostHog.com is always done, the profile is done once someone is signed in, the forum
 * once they've posted or replied there, and Discord once it's connected to their profile. Signed in, it says
 * hi by first name in red marker. Until it's done, creating a profile is a button that opens sign in. The forum and
 * the Discord steps aren't links: the sticky note and the personals ad on the board already are.
 */
export default function CommunityChecklist(): JSX.Element {
    const { openSignIn } = useApp()
    const { steps: checklist, isComplete, firstName } = useCommunityChecklist()
    const steps: { label: string; isDone: boolean; onClick?: () => void; hello?: string }[] = checklist.map((step) =>
        step.id === 'profile'
            ? {
                  ...step,
                  onClick: () => {
                      window.posthog?.capture('learn_community_action', { action: 'create_profile_click' })
                      openSignIn()
                  },
                  hello: firstName ? `Hi ${firstName}!` : undefined,
              }
            : step
    )
    return (
        <div className="relative -rotate-[0.5deg] !text-black" style={{ width: CHECKLIST_WIDTH + 4 }}>
            {/* The pad: the next sheet, peeking out behind. */}
            <div
                aria-hidden="true"
                className={`absolute inset-0 left-1 top-1 ${INK}`}
                style={{ backgroundColor: CHECKLIST_PAD, boxShadow: `0 4px 0 ${SHADOW}` }}
            />
            <ul
                aria-label="Join the PostHog community"
                className={`relative m-0 flex list-none flex-col gap-1.5 px-[22px] py-[26px] ${INK}`}
                style={{ width: CHECKLIST_WIDTH, backgroundColor: CHECKLIST_PAPER }}
            >
                {steps.map(({ label, isDone, onClick, hello }) => {
                    const row = (
                        <>
                            <Checkbox isDone={isDone} />
                            <span className="flex min-w-0 flex-col gap-0.5" style={MARKER_FONT}>
                                <span className="text-[18px] leading-6 group-hover:underline">{label}</span>
                                {isDone && hello && (
                                    <span
                                        className="rotate-[-3deg] self-start text-[18.5px] leading-[27px]"
                                        style={{ color: MARKER_RED }}
                                    >
                                        {hello}
                                    </span>
                                )}
                            </span>
                            <span className="sr-only">{isDone ? '(done)' : '(to do)'}</span>
                        </>
                    )
                    return (
                        <li key={label} className="m-0 border-b border-black/45 pb-[3px] pt-2">
                            {/* A step to do is one button, checkbox and words, so the whole step takes the pointer. */}
                            {!isDone && onClick ? (
                                <button
                                    type="button"
                                    onClick={onClick}
                                    className="group flex w-full cursor-pointer gap-2.5 text-left !text-black"
                                >
                                    {row}
                                </button>
                            ) : (
                                <span className="flex gap-2.5">{row}</span>
                            )}
                        </li>
                    )
                })}
                <ChecklistReward isComplete={isComplete} />
            </ul>
            <Pin color="orange" />
        </div>
    )
}
