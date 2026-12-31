import React from 'react'
import { IconArrowLeft, IconArrowRight } from '@posthog/icons'
import OSButton from 'components/OSButton'
import Envelope from './Envelope'
import type { Frame, LoggedEmail, World } from './simulation'
import type { Journey } from './useJourney'

export function JourneyButton({
    isBusy,
    onClick,
    ...props
}: React.ComponentProps<typeof OSButton> & { isBusy: boolean; onClick: () => void }): JSX.Element {
    return (
        <OSButton
            size="md"
            {...props}
            aria-disabled={isBusy}
            className={isBusy ? 'cursor-default opacity-50' : ''}
            onClick={isBusy ? undefined : onClick}
        />
    )
}

export function Panel({ title, children }: { title: string; children: React.ReactNode }): JSX.Element {
    return (
        <div className="rounded border border-primary bg-primary p-3">
            <div className="mb-2 text-sm font-bold">{title}</div>
            {children}
        </div>
    )
}

export function CodeResult({ frame }: { frame?: Frame }): JSX.Element {
    const answer = frame?.answer
    if (!answer) {
        return (
            <p className="m-0 font-code text-xs text-secondary">{frame ? 'Waiting for an answer…' : 'Not sent yet.'}</p>
        )
    }
    if (answer.code) {
        return (
            <div className="font-code text-xs leading-relaxed">
                <div className="text-secondary">data: null</div>
                <div className="break-words">
                    error.code: <strong className="text-red">"{answer.code}"</strong>
                </div>
            </div>
        )
    }
    return (
        <div className="font-code text-xs leading-relaxed">
            <div>
                data.id: <strong className="text-green">"{answer.id}"</strong>
            </div>
            {answer.replayed && <div>data.replayed: true</div>}
            <div className="text-secondary">error: null</div>
        </div>
    )
}

const STATUS_COLORS: Record<LoggedEmail['status'], string> = {
    queued: 'text-secondary',
    sent: 'text-secondary',
    delivered: 'text-green',
    bounced: 'text-red',
}

export function Log({ world }: { world: World }): JSX.Element {
    if (!world.log.length) return <p className="m-0 text-sm text-secondary">Nothing here yet.</p>
    return (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {world.log.map(({ id, key, status, reason }) => (
                <li key={id} className="m-0 font-code text-xs leading-snug">
                    <div className="flex items-baseline justify-between gap-2">
                        <span>{id}</span>
                        <strong className={STATUS_COLORS[status]}>{reason ? `${status} · ${reason}` : status}</strong>
                    </div>
                    <div className="break-all text-secondary">{key}</div>
                </li>
            ))}
            {world.suppressed.map((address) => (
                <li key={address} className="m-0 border-t border-primary pt-1.5 text-xs leading-snug">
                    Won't send again to <span className="block break-words font-code">{address}</span>
                </li>
            ))}
        </ul>
    )
}

const STAYS: Record<string, string> = {
    B17: 'Cabin, this weekend',
    B18: 'Beach house, next month',
    B19: 'Lake house, in spring',
}

export function Mailbox({ world }: { world: World }): JSX.Element {
    const received = world.log.filter(({ folder }) => folder)
    if (!received.length) return <p className="m-0 text-sm text-secondary">No email.</p>
    return (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {received.map(({ id, booking, folder }) => (
                <li key={id} className="m-0 flex gap-2 rounded-sm border border-primary p-1.5 text-xs leading-snug">
                    <Envelope className="mt-0.5 size-4 shrink-0 text-orange" />
                    <div className="min-w-0">
                        <div className="font-semibold">Your stay is confirmed</div>
                        <div className="text-secondary">{STAYS[booking]}</div>
                        {folder === 'spam' && <div className="font-semibold text-red">In the spam folder</div>}
                    </div>
                </li>
            ))}
        </ul>
    )
}

export function StepBar({ journey: { frames, index, goTo }, idle }: { journey: Journey; idle: string }): JSX.Element {
    return (
        <div className="flex items-start gap-3">
            <p className="m-0 min-h-12 flex-1 text-[15px] leading-relaxed" aria-live="polite">
                {frames[index]?.text ?? idle}
            </p>
            {frames.length > 0 && (
                <div className="flex shrink-0 items-center gap-1.5">
                    <JourneyButton
                        icon={<IconArrowLeft />}
                        isBusy={index === 0}
                        onClick={() => goTo(index - 1)}
                        aria-label="Previous step"
                    />
                    <span className="w-9 text-center text-xs tabular-nums text-secondary">
                        {index + 1} / {frames.length}
                    </span>
                    <JourneyButton
                        icon={<IconArrowRight />}
                        isBusy={index === frames.length - 1}
                        onClick={() => goTo(index + 1)}
                        aria-label="Next step"
                    />
                </div>
            )}
        </div>
    )
}
