import React, { useEffect, useState } from 'react'
import { IconCheckCircle, IconPlay, IconRefresh } from '@posthog/icons'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'
import { Select } from 'components/UI/Select'
import Figure from '../Figure'
import EmailMap from './EmailMap'
import { CodeResult, JourneyButton, Log, Mailbox, Panel, StepBar } from './Panels'
import { lastOf } from './simulation'
import type { Road, World } from './simulation'
import { TASKS, requestFor, worldBefore } from './tasks'
import type { Code, Setup } from './tasks'
import { useJourney } from './useJourney'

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
    after,
}: MenuProps<T> & { after: string }): JSX.Element {
    return (
        <span className="inline-flex min-w-0 items-center">
            <Select<T>
                aria-label={label}
                size="sm"
                value={value}
                options={options}
                onValueChange={(next) => next && onChange(next)}
                className="min-w-0 border-dashed !border-orange font-code text-[13px]"
            />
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

function TaskCard({
    index,
    solved,
    onSelect,
    onShow,
    isBusy,
}: {
    index: number
    solved: number[]
    onSelect: (index: number) => void
    onShow: () => void
    isBusy: boolean
}): JSX.Element {
    const { title, hint, learned } = TASKS[index]
    const isSolved = solved.includes(index)
    const colorOf = (task: number): string => {
        if (solved.includes(task)) return 'bg-green'
        return task === index ? 'bg-orange' : 'bg-border'
    }
    return (
        <section className="mt-6 rounded border border-primary bg-primary p-4" aria-label="Task">
            <div className="mb-1 flex items-center gap-2">
                {TASKS.map((task, i) => (
                    <button
                        key={task.title}
                        type="button"
                        aria-label={`Task ${i + 1} of ${TASKS.length}${solved.includes(i) ? ', solved' : ''}`}
                        aria-current={i === index}
                        onClick={() => onSelect(i)}
                        className="py-1.5"
                    >
                        <span className={`block h-1.5 w-8 rounded-full ${colorOf(i)}`} />
                    </button>
                ))}
            </div>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 basis-72" aria-live="polite">
                    <h2 className="m-0 text-lg font-bold leading-snug">
                        {isSolved && <IconCheckCircle className="mr-1.5 inline size-5 text-green" />}
                        {title}
                    </h2>
                    <p className="m-0 mt-1 text-[15px] leading-relaxed">{isSolved ? learned : hint}</p>
                </div>
                {(!isSolved || index < TASKS.length - 1) && (
                    <JourneyButton
                        variant={isSolved ? 'primary' : 'secondary'}
                        isBusy={isBusy}
                        onClick={isSolved ? () => onSelect(index + 1) : onShow}
                    >
                        {isSolved ? 'Next' : 'Show me'}
                    </JourneyButton>
                )}
            </div>
        </section>
    )
}

export default function EmailPlayground(): JSX.Element {
    const [code, setCode] = useState<Code>(TASKS[0].start.code)
    const [road, setRoad] = useState<Road>(TASKS[0].start.road)
    const [task, setTask] = useState(0)
    const [solved, setSolved] = useState<number[]>([])
    const journey = useJourney('playground')
    const { frames, frame, isDone, isPlaying } = journey
    const worldAtStart = worldBefore(TASKS[task])
    const world = frame?.world ?? worldAtStart

    useEffect(() => {
        const last = lastOf(frames)
        if (!isDone || !last || solved.includes(task) || !TASKS[task].isSolvedBy(last)) return
        setSolved([...solved, task])
        window.posthog?.capture('learn_playground_interaction', { action: 'email_task_solved', task: task + 1 })
    }, [isDone, frames])

    const setUp = ({ code, road }: Setup): void => {
        setCode(code)
        setRoad(road)
    }
    const openTask = (index: number): void => {
        setTask(index)
        setUp(TASKS[index].start)
        journey.clear()
    }
    const startOver = (): void => {
        setSolved(solved.filter((index) => index !== task))
        openTask(task)
    }
    const run = ({ code, road }: Setup, before: World): void => {
        journey.run(requestFor(code, before), road, { before })
    }
    const runCode = (): void => {
        const lastWorld = solved.includes(task) ? lastOf(frames)?.world : undefined
        run({ code, road }, lastWorld ?? worldAtStart)
    }
    const showSolution = (): void => {
        setUp(TASKS[task].solution)
        run(TASKS[task].solution, worldAtStart)
    }

    return (
        <div className="not-prose @container min-w-0">
            <div className="mb-3 flex items-center gap-3">
                <IconPlay className="size-6 shrink-0 text-orange" />
                <h1 className="m-0 text-2xl font-bold">Follow an email</h1>
            </div>
            <p className="m-0 leading-relaxed">
                This is the road from Twig's code to Edgar's inbox. Send an email down it, break something, and see who
                notices. No real email gets sent, and every try at a task starts fresh.
            </p>
            <TaskCard index={task} solved={solved} onSelect={openTask} onShow={showSolution} isBusy={isPlaying} />
            <Figure>
                <div className="flex flex-col gap-4">
                    <div className="rounded border border-primary bg-primary p-3 font-code text-[13px]">
                        <CodeLine>
                            {'const booking = { id: '}
                            <CodeMenu
                                label="Booking"
                                value={code.booking}
                                options={BOOKINGS}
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
                                onChange={(key) => setCode({ ...code, key })}
                                after="`,"
                            />
                        </CodeLine>
                        <CodeLine indented>
                            {'...confirmation, '}
                            <span className="text-secondary">{'// subject, HTML, and template key'}</span>
                        </CodeLine>
                        <CodeLine>{'})'}</CodeLine>
                        <div className="mt-2 flex flex-wrap items-center gap-2 font-sans">
                            <JourneyButton variant="primary" icon={<IconPlay />} onClick={runCode} isBusy={isPlaying}>
                                Run this code
                            </JourneyButton>
                            <JourneyButton
                                variant="secondary"
                                icon={<IconRefresh />}
                                onClick={startOver}
                                isBusy={false}
                            >
                                Restart this task
                            </JourneyButton>
                        </div>
                    </div>
                    <StepBar
                        journey={journey}
                        idle={
                            task
                                ? 'The Log and the mailbox show what was sent before this task.'
                                : 'Run the code to send an email. The buttons in the picture break things.'
                        }
                    />
                    <EmailMap
                        frame={frame}
                        showHelp
                        controls={{
                            twig: (
                                <RoadToggle
                                    label="Connection to PostHog"
                                    value={road.connection}
                                    options={CONNECTIONS}
                                    onChange={(connection) => setRoad({ ...road, connection })}
                                />
                            ),
                            provider: (
                                <RoadToggle
                                    label="Email provider"
                                    value={road.provider}
                                    options={PROVIDERS}
                                    onChange={(provider) => setRoad({ ...road, provider })}
                                />
                            ),
                            inbox: (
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
