import React, { useState } from 'react'
import { IconPlay } from '@posthog/icons'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'
import Figure from '../Figure'
import EmailMap from './EmailMap'
import { CodeResult, JourneyButton, Mailbox, Panel, StepBar } from './Panels'
import { EMPTY_WORLD, OPEN_ROAD } from './simulation'
import type { SendRequest } from './simulation'
import { useJourney } from './useJourney'

const FIRST_STAY: SendRequest = { to: 'edgar@example.com', booking: 'B17' }
const SECOND_STAY: SendRequest = { ...FIRST_STAY, booking: 'B18' }
const KEY = 'booking-confirmation-B18'

function FigureLayout({ children }: { children: React.ReactNode }): JSX.Element {
    return (
        <Figure>
            <div className="@container flex flex-col gap-4">{children}</div>
        </Figure>
    )
}

function SendButton({ onClick, isBusy }: { onClick: () => void; isBusy: boolean }): JSX.Element {
    return (
        <JourneyButton variant="primary" icon={<IconPlay />} isBusy={isBusy} onClick={onClick}>
            Send it
        </JourneyButton>
    )
}

export function EmailRequestFigure(): JSX.Element {
    const journey = useJourney('request_figure')
    return (
        <FigureLayout>
            <EmailMap frame={journey.frame} endsAt="queue" />
            <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1 basis-72">
                    <StepBar journey={journey} idle="Send Edgar's confirmation, and watch what comes back." />
                </div>
                <SendButton
                    isBusy={journey.isPlaying}
                    onClick={() => journey.run(FIRST_STAY, OPEN_ROAD, { until: 'queue', before: EMPTY_WORLD })}
                />
            </div>
            <Panel title="Twig's code gets">
                <CodeResult frame={journey.frame} />
            </Panel>
        </FigureLayout>
    )
}

const GUESTS = {
    edgar: { name: 'Edgar', to: 'edgar@example.com', idle: 'Send it, and follow the email.' },
    ana: { name: 'Ana', to: 'anna@example.com', idle: "Send Ana's confirmation, and see where it stops." },
}

export function EmailDeliveryFigure({ guest = 'edgar' }: { guest?: keyof typeof GUESTS }): JSX.Element {
    const journey = useJourney(`delivery_figure_${guest}`)
    const { name, to, idle } = GUESTS[guest]
    return (
        <FigureLayout>
            <EmailMap frame={journey.frame} guest={name} />
            <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1 basis-72">
                    <StepBar journey={journey} idle={idle} />
                </div>
                <SendButton
                    isBusy={journey.isPlaying}
                    onClick={() =>
                        journey.run({ ...FIRST_STAY, to }, OPEN_ROAD, { until: 'server', before: EMPTY_WORLD })
                    }
                />
            </div>
        </FigureLayout>
    )
}

const LOST_ON_THE_WAY = {
    'request-lost': 'It will get lost before it reaches PostHog.',
    'answer-lost': "PostHog will get it, but the answer won't make it back.",
}

export function EmailLostFigure({ retry = false }: { retry?: boolean }): JSX.Element {
    const journey = useJourney(retry ? 'retry_figure' : 'lost_figure')
    const [connection, setConnection] = useState<keyof typeof LOST_ON_THE_WAY>(retry ? 'answer-lost' : 'request-lost')
    const [step, setStep] = useState<'send' | 'retry' | 'start-over'>('send')

    const isBusy = journey.isPlaying || (step === 'retry' && !journey.isDone)
    const sendAgain = (key: string): void => {
        journey.run({ ...SECOND_STAY, key }, OPEN_ROAD)
        setStep('start-over')
    }
    const startOver = (): void => {
        journey.clear()
        setStep('send')
    }
    const primary = {
        send: {
            label: 'Send it',
            onClick: () => {
                journey.run(
                    retry ? { ...SECOND_STAY, key: KEY } : SECOND_STAY,
                    { ...OPEN_ROAD, connection },
                    { before: EMPTY_WORLD }
                )
                if (retry) setStep('retry')
            },
        },
        retry: { label: 'Try again with the same key', onClick: () => sendAgain(KEY) },
        'start-over': { label: 'Start over', onClick: startOver },
    }[step]

    return (
        <FigureLayout>
            <ToggleGroup
                title="What gets lost?"
                hideTitle
                size="sm"
                options={[
                    { label: 'The request gets lost', value: 'request-lost' },
                    { label: 'The answer gets lost', value: 'answer-lost' },
                ]}
                value={connection}
                onValueChange={(value) => {
                    setConnection(value as keyof typeof LOST_ON_THE_WAY)
                    startOver()
                }}
            />
            <EmailMap frame={journey.frame} />
            <StepBar
                journey={journey}
                idle={`Send the confirmation for the beach house. ${LOST_ON_THE_WAY[connection]}`}
            />
            <div className="flex flex-wrap items-center gap-3">
                <JourneyButton
                    variant={step === 'start-over' ? 'secondary' : 'primary'}
                    icon={step === 'send' ? <IconPlay /> : undefined}
                    isBusy={isBusy}
                    onClick={primary.onClick}
                >
                    {primary.label}
                </JourneyButton>
                {retry && step !== 'send' && (
                    <JourneyButton
                        variant="secondary"
                        isBusy={isBusy || step === 'start-over'}
                        onClick={() => sendAgain(`${KEY}-2`)}
                    >
                        Try again with a new key
                    </JourneyButton>
                )}
            </div>
            <div className="grid gap-3 @xl:grid-cols-2">
                <Panel title="Twig's code gets">
                    <CodeResult frame={journey.frame} />
                </Panel>
                <Panel title="Edgar has">
                    <Mailbox world={journey.world} />
                </Panel>
            </div>
        </FigureLayout>
    )
}
