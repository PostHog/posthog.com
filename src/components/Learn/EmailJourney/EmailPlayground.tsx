import React, { useEffect, useState } from 'react'
import { IconArrowRight, IconCheck, IconCheckCircle, IconPlay, IconRefresh } from '@posthog/icons'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'
import { Select } from 'components/UI/Select'
import Figure from '../Figure'
import EmailMap from './EmailMap'
import { CodeResult, JourneyButton, Log, Mailbox, Panel, StepBar } from './Panels'
import { lastOf } from './simulation'
import type { Road } from './simulation'
import { FREE_PLAY, TASKS, requestFor, worldBefore } from './tasks'
import type { Code, Control, Setup } from './tasks'
import { useJourney } from './useJourney'

const STEPS = [...TASKS, FREE_PLAY]

type Options<T extends string> = { value: T; label: string }[]

const BOOKINGS: Options<Code['booking']> = [
    { value: 'B17', label: '"B17"' },
    { value: 'B18', label: '"B18"' },
    { value: 'B19', label: '"B19"' },
]
const ADDRESSES: Options<string> = [
    { value: 'edgar@example.com', label: '"edgar@example.com"' },
    { value: 'edgra@example.com', label: '"edgra@example.com"' },
    { value: 'edgar@example.con', label: '"edgar@example.con"' },
]
const KEYS: Options<Code['key']> = [
    { value: 'booking', label: '${booking.id}' },
    { value: 'guest', label: '${booking.guestId}' },
    { value: 'time', label: '${Date.now()}' },
]
const CONNECTIONS: Options<Road['connection']> = [
    { value: 'works', label: 'Online' },
    { value: 'request-lost', label: 'Request lost' },
    { value: 'answer-lost', label: 'Answer lost' },
]
const PROVIDERS: Options<Road['provider']> = [
    { value: 'works', label: 'Ready' },
    { value: 'busy', label: 'Busy' },
]
const MAILBOXES: Options<Road['mailbox']> = [
    { value: 'works', label: 'Has room' },
    { value: 'full', label: 'Is full' },
    { value: 'spam', label: 'Spam filter' },
]

interface MenuProps<T extends string> {
    label: string
    value: T
    options: Options<T>
    onChange: (value: T) => void
}

function CodeMenu<T extends string>({
    label,
    value,
    options,
    onChange,
    isFixed,
    after,
}: MenuProps<T> & { isFixed: boolean; after: string }): JSX.Element {
    return (
        <span className="inline-flex min-w-0 items-center">
            {isFixed ? (
                options.find((option) => option.value === value)?.label
            ) : (
                <Select<T>
                    aria-label={label}
                    size="sm"
                    value={value}
                    options={options}
                    onValueChange={(next) => next && onChange(next)}
                    className="min-w-0 border-dashed !border-orange font-code text-[13px]"
                />
            )}
            {after}
        </span>
    )
}

function RoadToggle<T extends string>({ label, value, options, onChange }: MenuProps<T>): JSX.Element {
    return (
        <ToggleGroup
            title={label}
            hideTitle
            size="sm"
            options={options}
            value={value}
            onValueChange={(next) => onChange(next as T)}
            className={`max-w-xs @2xl:max-w-none ${
                value === 'works' ? '' : '!border-red [&_[data-state=on]]:text-red'
            }`}
        />
    )
}

function CodeLine({ indented, children }: { indented?: boolean; children: React.ReactNode }): JSX.Element {
    return (
        <div className={`flex min-h-7 flex-wrap items-center whitespace-pre-wrap ${indented ? 'pl-4' : ''}`}>
            {children}
        </div>
    )
}

function StepList({
    current,
    solved,
    onSelect,
}: {
    current: number
    solved: number[]
    onSelect: (index: number) => void
}): JSX.Element {
    const colorOf = (index: number): string => {
        if (index === current) return 'border-orange bg-orange/10'
        return solved.includes(index) ? 'border-green text-green' : 'border-primary'
    }
    return (
        <ol className="m-0 flex list-none items-center gap-1.5 border-b border-primary p-0 pb-3" aria-label="Steps">
            {STEPS.map(({ name }, index) => (
                <React.Fragment key={name}>
                    {index > 0 && <li aria-hidden="true" className="m-0 h-px min-w-1 flex-1 bg-border" />}
                    <li className="m-0">
                        <button
                            type="button"
                            aria-label={`Step ${index + 1} of ${STEPS.length}: ${name}${
                                solved.includes(index) ? ', solved' : ''
                            }`}
                            aria-current={index === current ? 'step' : undefined}
                            onClick={() => onSelect(index)}
                            className={`flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold hover:text-primary ${
                                index === current ? 'text-primary' : 'text-secondary'
                            }`}
                        >
                            <span
                                className={`flex size-6 shrink-0 items-center justify-center rounded-md border border-b-4 text-sm font-bold ${colorOf(
                                    index
                                )}`}
                            >
                                {solved.includes(index) ? <IconCheck className="size-4" /> : index + 1}
                            </span>
                            <span className={index === current ? 'hidden @md:inline' : 'hidden @2xl:inline'}>
                                {name}
                            </span>
                        </button>
                    </li>
                </React.Fragment>
            ))}
        </ol>
    )
}

export default function EmailPlayground(): JSX.Element {
    const [code, setCode] = useState<Code>(TASKS[0].start.code)
    const [road, setRoad] = useState<Road>(TASKS[0].start.road)
    const [current, setCurrent] = useState(0)
    const [solved, setSolved] = useState<number[]>([])
    const journey = useJourney('playground')
    const { frames, frame, isDone, isPlaying } = journey
    const step = STEPS[current]
    const task = TASKS[current]
    const isSolved = solved.includes(current)
    const worldAtStart = worldBefore(step)
    const world = frame?.world ?? worldAtStart
    const isFixed = (control: Control): boolean => !step.controls.includes(control)

    useEffect(() => {
        const last = lastOf(frames)
        if (!isDone || !last || isSolved || !task?.isSolvedBy(last)) return
        setSolved([...solved, current])
        window.posthog?.capture('learn_playground_interaction', { action: 'email_task_solved', task: current + 1 })
    }, [isDone, frames])

    const setUp = ({ code, road }: Setup): void => {
        setCode(code)
        setRoad(road)
    }
    const openStep = (index: number): void => {
        setCurrent(index)
        setUp(STEPS[index].start)
        journey.clear()
    }
    const run = ({ code, road }: Setup): void => {
        const before = (!task && lastOf(frames)?.world) || worldAtStart
        journey.run(requestFor(code, before), road, { before })
    }
    const showSolution = (): void => {
        setUp(task.solution)
        run(task.solution)
    }

    return (
        <div className="not-prose @container min-w-0">
            <div className="mb-3 flex items-center gap-3">
                <IconPlay className="size-6 shrink-0 text-orange" />
                <h1 className="m-0 text-2xl font-bold">Follow an email</h1>
            </div>
            <p className="m-0 leading-relaxed">
                Edgar books his stays on Twig, our example vacation rental site, and Twig's code emails him each
                confirmation through PostHog. Follow one to his inbox. Then break things on the way, and see who
                notices. It's a simulation, so no real email gets sent.
            </p>
            <Figure>
                <div className="flex flex-col gap-4">
                    <StepList current={current} solved={solved} onSelect={openStep} />
                    <div className="flex min-h-20 flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0 flex-1 basis-72" aria-live="polite">
                            {!isSolved && <p className="m-0 text-[15px] leading-relaxed">{step.context}</p>}
                            <h2 className="m-0 text-lg font-bold leading-snug">
                                {isSolved && <IconCheckCircle className="mr-1.5 inline size-5 text-green" />}
                                {step.goal}
                            </h2>
                            {isSolved && <p className="m-0 mt-1 text-[15px] leading-relaxed">{task.learned}</p>}
                        </div>
                        {isSolved && (
                            <JourneyButton
                                variant="primary"
                                icon={<IconArrowRight />}
                                iconPosition="right"
                                isBusy={isPlaying}
                                onClick={() => openStep(current + 1)}
                            >
                                Next step
                            </JourneyButton>
                        )}
                    </div>
                    <div className="rounded border border-primary bg-primary p-3 font-code text-[13px]">
                        <CodeLine>
                            {'const booking = { id: '}
                            <CodeMenu
                                label="Booking"
                                value={code.booking}
                                options={BOOKINGS}
                                isFixed={isFixed('booking')}
                                onChange={(booking) => setCode({ ...code, booking })}
                                after=","
                            />
                            {' guestId: "user_812" }'}
                        </CodeLine>
                        <CodeLine>{'const { data, error } = await posthog.emails.send({'}</CodeLine>
                        <CodeLine indented>
                            {'to: '}
                            <CodeMenu
                                label="Address"
                                value={code.to}
                                options={ADDRESSES}
                                isFixed={isFixed('to')}
                                onChange={(to) => setCode({ ...code, to })}
                                after=","
                            />
                        </CodeLine>
                        <CodeLine indented>
                            {'idempotencyKey: `booking-confirmation-'}
                            <CodeMenu
                                label="End of the idempotency key"
                                value={code.key}
                                options={KEYS}
                                isFixed={isFixed('key')}
                                onChange={(key) => setCode({ ...code, key })}
                                after="`,"
                            />
                        </CodeLine>
                        <CodeLine indented>{'...confirmation,'}</CodeLine>
                        <CodeLine>{'})'}</CodeLine>
                        <div className="mt-2 flex flex-wrap items-center gap-2 font-sans">
                            <JourneyButton
                                variant={isSolved ? 'secondary' : 'primary'}
                                icon={<IconPlay />}
                                onClick={() => run({ code, road })}
                                isBusy={isPlaying}
                            >
                                Run this code
                            </JourneyButton>
                            {task && !isSolved && task.solution !== task.start && (
                                <JourneyButton variant="secondary" onClick={showSolution} isBusy={isPlaying}>
                                    Solve it for me
                                </JourneyButton>
                            )}
                            {!task && (
                                <JourneyButton
                                    variant="secondary"
                                    icon={<IconRefresh />}
                                    onClick={() => openStep(current)}
                                    isBusy={false}
                                >
                                    Start over
                                </JourneyButton>
                            )}
                        </div>
                    </div>
                    <StepBar
                        journey={journey}
                        idle={
                            step.sent.length
                                ? 'The Log and the mailbox show what was sent before.'
                                : 'This is the road that the email takes.'
                        }
                    />
                    <EmailMap
                        frame={frame}
                        showHelp
                        controls={{
                            twig: !isFixed('connection') && (
                                <RoadToggle
                                    label="Connection to PostHog"
                                    value={road.connection}
                                    options={CONNECTIONS}
                                    onChange={(connection) => setRoad({ ...road, connection })}
                                />
                            ),
                            provider: !isFixed('provider') && (
                                <RoadToggle
                                    label="Email provider"
                                    value={road.provider}
                                    options={PROVIDERS}
                                    onChange={(provider) => setRoad({ ...road, provider })}
                                />
                            ),
                            inbox: !isFixed('mailbox') && (
                                <RoadToggle
                                    label="Edgar's mailbox"
                                    value={road.mailbox}
                                    options={MAILBOXES}
                                    onChange={(mailbox) => setRoad({ ...road, mailbox })}
                                />
                            ),
                        }}
                    />
                    <div className="grid gap-3 @xl:grid-cols-3">
                        <Panel title="Twig's code gets">
                            <CodeResult frame={frame} />
                        </Panel>
                        <Panel title="PostHog's Log says">
                            <Log world={world} />
                        </Panel>
                        <Panel title="Edgar has">
                            <Mailbox world={world} />
                        </Panel>
                    </div>
                </div>
            </Figure>
        </div>
    )
}
