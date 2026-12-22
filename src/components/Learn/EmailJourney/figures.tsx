import React, { useState } from 'react'
import { IconPlay } from '@posthog/icons'
import OSButton from 'components/OSButton'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'
import Figure from '../Figure'
import EmailMap from './EmailMap'
import { CodeResult, Mailbox, Panel, StepBar } from './Panels'
import { EMPTY_WORLD, OPEN_ROAD } from './simulation'
import type { Road, SendRequest } from './simulation'
import { useJourney } from './useJourney'

const FIRST_STAY: SendRequest = { to: 'edgar@example.com', key: 'booking-confirmation-B17', booking: 'B17' }
const SECOND_STAY: SendRequest = { ...FIRST_STAY, key: 'booking-confirmation-B18', booking: 'B18' }

function FigureLayout({ children }: { children: React.ReactNode }): JSX.Element {
    return (
        <Figure>
            <div className="@container flex flex-col gap-4">{children}</div>
        </Figure>
    )
}

function SendButton({ onClick, disabled }: { onClick: () => void; disabled: boolean }): JSX.Element {
    return (
        <OSButton variant="primary" size="md" icon={<IconPlay />} disabled={disabled} onClick={onClick}>
            Send it
        </OSButton>
    )
}

export function EmailRequestFigure(): JSX.Element {
    const journey = useJourney('request_figure')
    return (
        <FigureLayout>
            <EmailMap frame={journey.frame} endsAt="queue" />
            <StepBar journey={journey} idle="Send Edgar's confirmation, and watch what comes back." />
            <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-primary bg-primary p-3">
                <CodeResult frame={journey.frame} />
                <SendButton
                    disabled={journey.isPlaying}
                    onClick={() => journey.run(FIRST_STAY, OPEN_ROAD, { until: 'queue', before: EMPTY_WORLD })}
                />
            </div>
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
                    disabled={journey.isPlaying}
                    onClick={() =>
                        journey.run({ ...FIRST_STAY, to }, OPEN_ROAD, { until: 'server', before: EMPTY_WORLD })
                    }
                />
            </div>
        </FigureLayout>
    )
}

export function EmailLostFigure({ retry = false }: { retry?: boolean }): JSX.Element {
    const journey = useJourney(retry ? 'retry_figure' : 'lost_figure')
    const [connection, setConnection] = useState<Road['connection']>('request-lost')
    const [tries, setTries] = useState(0)

    const sendAgain = (key: string): void => {
        journey.run({ ...SECOND_STAY, key }, OPEN_ROAD)
        setTries(tries + 1)
    }
    const startOver = (): void => {
        journey.reset()
        setTries(0)
    }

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
                    setConnection(value as Road['connection'])
                    startOver()
                }}
            />
            <EmailMap frame={journey.frame} />
            <StepBar
                journey={journey}
                idle="Send the confirmation for the beach house. The connection will drop on the way."
            />
            <div className="flex flex-wrap items-center gap-3">
                {retry && tries > 0 ? (
                    <>
                        <OSButton
                            variant="primary"
                            size="md"
                            disabled={journey.isPlaying}
                            onClick={() => sendAgain(SECOND_STAY.key)}
                        >
                            Try again with the same key
                        </OSButton>
                        <OSButton
                            variant="secondary"
                            size="md"
                            disabled={journey.isPlaying}
                            onClick={() => sendAgain(`${SECOND_STAY.key}-${tries + 1}`)}
                        >
                            Try again with a new key
                        </OSButton>
                        <OSButton variant="secondary" size="md" disabled={journey.isPlaying} onClick={startOver}>
                            Start over
                        </OSButton>
                    </>
                ) : (
                    <SendButton
                        disabled={journey.isPlaying}
                        onClick={() => {
                            journey.run(SECOND_STAY, { ...OPEN_ROAD, connection }, { before: EMPTY_WORLD })
                            setTries(1)
                        }}
                    />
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
