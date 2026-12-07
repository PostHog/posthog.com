import React from 'react'
import Link from 'components/Link'
import { Skeleton } from 'components/UI/Skeleton'
import { InPersonEvent, useUpcomingEvents } from './useUpcomingEvents'

const SHOWN_EVENT_LIMIT = 4

const PLACEHOLDER_EVENT: InPersonEvent = {
    id: 0,
    name: 'Product for Engineers demo night',
    startsAt: '2026-12-10T18:30:00.000Z',
    city: 'London',
    url: '/events',
}

function DateStack({ startsAt, isLoading }: { startsAt: string; isLoading: boolean }): JSX.Element {
    const startsAtDate = new Date(startsAt)
    const format = (options: Intl.DateTimeFormatOptions) =>
        isLoading ? '' : new Intl.DateTimeFormat(undefined, options).format(startsAtDate)
    return (
        <Skeleton
            loading={isLoading}
            className="flex w-12 shrink-0 flex-col items-center rounded-sm border border-primary py-1"
        >
            <span className="h-4 text-[11px] font-bold uppercase leading-4 tracking-widest text-red dark:text-yellow">
                {format({ month: 'short' })}
            </span>
            <span className="h-6 text-xl font-bold leading-6 tabular-nums">{format({ day: 'numeric' })}</span>
        </Skeleton>
    )
}

function EventCell({ event, isLoading }: { event: InPersonEvent; isLoading: boolean }): JSX.Element {
    return (
        <li className="relative -mb-px -mr-px flex min-w-0 gap-3 border-b border-r border-primary p-4">
            <DateStack startsAt={event.startsAt} isLoading={isLoading} />
            <div className="min-w-0 flex-1">
                <Skeleton loading={isLoading}>
                    <p className="m-0 truncate text-sm font-semibold text-secondary">{event.city}</p>
                </Skeleton>
                <Skeleton loading={isLoading}>
                    <Link
                        to={event.url}
                        externalNoIcon={event.url.startsWith('https://')}
                        className="line-clamp-2 text-[15px] font-bold leading-5 !text-primary after:absolute after:inset-0 hover:underline"
                    >
                        {event.name}
                    </Link>
                </Skeleton>
            </div>
        </li>
    )
}

export default function InPersonEvents(): JSX.Element | null {
    const { events, isLoading, hasFailed } = useUpcomingEvents()
    if (hasFailed || (!isLoading && events.length === 0)) return null
    const shownEvents = isLoading
        ? Array.from({ length: SHOWN_EVENT_LIMIT }, (_, position) => ({ ...PLACEHOLDER_EVENT, id: -position }))
        : events.slice(0, SHOWN_EVENT_LIMIT)
    return (
        <section className="mt-12" aria-busy={isLoading}>
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="m-0 text-xl font-bold">In person</h2>
                <Link
                    to="/events"
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline"
                >
                    All events &rarr;
                </Link>
            </div>
            <ul className="m-0 mt-4 grid list-none grid-cols-1 overflow-hidden rounded-md border border-primary bg-primary p-0 @lg:grid-cols-2 @5xl:grid-cols-4">
                {shownEvents.map((event) => (
                    <EventCell key={event.id} event={event} isLoading={isLoading} />
                ))}
            </ul>
        </section>
    )
}
