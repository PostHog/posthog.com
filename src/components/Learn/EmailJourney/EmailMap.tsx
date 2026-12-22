import React from 'react'
import { IconCheck, IconCode, IconLetter, IconSend, IconServer, IconShield, IconStack, IconX } from '@posthog/icons'
import { MotionConfig, motion } from 'framer-motion'
import { useId } from 'components/UI/utils'
import Envelope from './Envelope'
import { STOPS } from './simulation'
import type { Frame, StopId, Tone } from './simulation'

const STOP_DETAILS: Record<StopId, { name: string; note: string; Icon: React.ComponentType<{ className?: string }> }> =
    {
        twig: { name: "Twig's code", note: 'Asks for an email', Icon: IconCode },
        checks: { name: 'Checks', note: 'Can it go out?', Icon: IconShield },
        queue: { name: 'Queue', note: 'Waits its turn', Icon: IconStack },
        provider: { name: 'Provider', note: 'Sends it on', Icon: IconSend },
        server: { name: 'Mail server', note: 'Takes it, or not', Icon: IconServer },
        inbox: { name: 'Mailbox', note: 'Inbox or spam', Icon: IconLetter },
    }

const ENVELOPES: Record<Tone, { color: string; Icon: React.ComponentType<{ className?: string }> }> = {
    moving: { color: 'bg-orange text-black', Icon: Envelope },
    waiting: { color: 'bg-yellow text-black', Icon: Envelope },
    good: { color: 'bg-green text-white', Icon: IconCheck },
    bad: { color: 'bg-red text-white', Icon: IconX },
}

const CHIP_COLORS: Record<Tone, string> = {
    moving: 'border-primary text-primary',
    waiting: 'border-yellow text-primary',
    good: 'border-green text-primary',
    bad: 'border-red text-red dark:text-white',
}

function Chip({ tone, slideIn, children }: { tone: Tone; slideIn?: boolean; children: string }): JSX.Element {
    return (
        <span className="z-30 @2xl:absolute @2xl:left-1/2 @2xl:top-2 @2xl:-translate-x-1/2">
            <motion.span
                key={children}
                initial={slideIn ? { opacity: 0, x: 120 } : false}
                animate={{ opacity: 1, x: 0 }}
                className={`block whitespace-nowrap rounded-sm border bg-primary px-1.5 py-0.5 font-code text-xs leading-tight ${CHIP_COLORS[tone]}`}
            >
                {children}
            </motion.span>
        </span>
    )
}

function HalfRoad({ side, isTraveled }: { side: 'in' | 'out'; isTraveled: boolean }): JSX.Element {
    const position =
        side === 'in'
            ? '-top-[29px] h-11 @2xl:-left-[13px] @2xl:right-1/2'
            : '-bottom-4 top-8 @2xl:-right-[13px] @2xl:bottom-auto @2xl:left-1/2'
    return (
        <span
            aria-hidden="true"
            className={`absolute left-[17px] z-10 w-0.5 @2xl:top-[53px] @2xl:h-0.5 @2xl:w-auto ${position} ${
                isTraveled ? 'bg-green' : 'bg-border'
            }`}
        />
    )
}

function Stop({
    id,
    frame,
    isLast,
    envelopeId,
    control,
}: {
    id: StopId
    frame?: Frame
    isLast: boolean
    envelopeId: string
    control?: React.ReactNode
}): JSX.Element {
    const { name, note, Icon } = STOP_DETAILS[id]
    const index = STOPS.indexOf(id)
    const heading = frame ? STOPS.indexOf(frame.at) : -1
    const reached = frame?.lostBefore ? heading - 1 : heading
    const envelope = frame?.at === id ? ENVELOPES[frame.tone] : undefined
    const answer = id === 'twig' && frame?.at !== 'twig' ? frame?.answer : undefined
    const answerLabel = answer?.code ?? answer?.id

    return (
        <li
            aria-current={envelope && !frame?.lostBefore ? 'step' : undefined}
            className="relative m-0 flex min-w-0 flex-1 gap-3 py-2 @2xl:flex-col @2xl:items-center @2xl:gap-1.5 @2xl:pb-0 @2xl:pt-9 @2xl:text-center"
        >
            {index > 0 && <HalfRoad side="in" isTraveled={index <= reached} />}
            {!isLast && <HalfRoad side="out" isTraveled={index < reached} />}
            <div className="relative z-20 size-9 shrink-0">
                <div
                    className={`flex size-9 items-center justify-center rounded-full border-2 bg-accent dark:bg-accent-dark ${
                        index < heading ? 'border-green text-green' : 'border-primary'
                    }`}
                >
                    <Icon className="size-5" />
                </div>
                {envelope && (
                    <motion.div
                        layoutId={envelopeId}
                        className={`absolute -left-1 z-30 flex h-9 w-11 items-center justify-center rounded border-2 border-black shadow-md dark:border-white ${
                            envelope.color
                        } ${frame?.lostBefore ? '-top-9 @2xl:-left-[4.2rem] @2xl:top-0' : 'top-0'}`}
                    >
                        <envelope.Icon className="size-6" />
                    </motion.div>
                )}
            </div>
            <div className="min-w-0 flex-1 @2xl:w-full">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold leading-tight @2xl:justify-center">
                    {name}
                    {envelope && frame?.label && <Chip tone={frame.tone}>{frame.label}</Chip>}
                    {answerLabel && (
                        <Chip tone={answer?.code ? 'bad' : 'good'} slideIn>
                            {answerLabel}
                        </Chip>
                    )}
                </div>
                <div className="mt-0.5 text-xs leading-tight text-secondary">{note}</div>
                {control && <div className="mt-2">{control}</div>}
            </div>
        </li>
    )
}

export default function EmailMap({
    frame,
    endsAt = 'inbox',
    guest = 'Edgar',
    controls = {},
}: {
    frame?: Frame
    endsAt?: 'queue' | 'inbox'
    guest?: string
    controls?: Partial<Record<StopId, React.ReactNode>>
}): JSX.Element {
    const envelopeId = `email-${useId()}`
    const zones: { name: string; width: number; stops: StopId[] }[] = [
        { name: 'Twig', width: 1.25, stops: ['twig'] },
        { name: 'PostHog', width: 1.8, stops: ['checks', 'queue'] },
        { name: 'Amazon SES', width: 0.95, stops: ['provider'] },
        { name: guest, width: 2.25, stops: ['server', 'inbox'] },
    ]
    const visibleZones = endsAt === 'queue' ? zones.slice(0, 2) : zones

    return (
        <MotionConfig reducedMotion="user" transition={{ type: 'spring', duration: 0.8, bounce: 0.15 }}>
            <motion.div layoutRoot className="@container relative">
                <ol className="m-0 flex list-none flex-col gap-3 p-0 @2xl:flex-row @2xl:gap-2">
                    {visibleZones.map(({ name, width, stops }) => (
                        <li
                            key={name}
                            className="relative m-0 min-w-0 rounded border border-primary bg-primary p-2 pt-1.5"
                            style={{ flex: `${width} 1 0%` }}
                        >
                            <div className="pl-12 text-xs font-bold text-secondary @2xl:pl-0">{name}</div>
                            <ol className="m-0 flex list-none flex-col p-0 @2xl:flex-row">
                                {stops.map((id) => (
                                    <Stop
                                        key={id}
                                        id={id}
                                        frame={frame}
                                        isLast={id === endsAt}
                                        envelopeId={envelopeId}
                                        control={controls[id]}
                                    />
                                ))}
                            </ol>
                        </li>
                    ))}
                </ol>
            </motion.div>
        </MotionConfig>
    )
}
