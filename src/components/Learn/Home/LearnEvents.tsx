import React, { Suspense, useState } from 'react'
import dayjs from 'dayjs'
import { IconArrowLeft } from '@posthog/icons'
import OSButton from 'components/OSButton'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'
import { type Event, EventDetails, EventListItem, splitEvents, useEvents } from 'components/Events'

// Lazy, so other Learn pages never load Mapbox. It loads when a reader opens an event.
const EventMap = React.lazy(() =>
    import('components/HogMap/EventsMap').then(({ default: EventsMap, LAYER_EVENTS_PAST, LAYER_EVENTS_UPCOMING }) => ({
        default: function EventMap({ event, isPast }: { event: Event; isPast: boolean }) {
            return (
                <EventsMap
                    layers={[isPast ? LAYER_EVENTS_PAST : LAYER_EVENTS_UPCOMING]}
                    selectedEventId={event.id}
                    onlyEventId={event.id}
                />
            )
        },
    }))
)

type Tab = 'upcoming' | 'past'

/**
 * Events at /events?sidenav=learn: the events as one list, with Upcoming and Past tabs. Click an event to see
 * its details, with a map of where it is, in place of the list.
 */
export default function LearnEvents(): JSX.Element {
    const { events } = useEvents()
    const { upcoming, past } = splitEvents(events)
    const [tab, setTab] = useState<Tab>('upcoming')
    const [selected, setSelected] = useState<Event | null>(null)
    const shown = tab === 'upcoming' ? upcoming : past

    if (selected) {
        return (
            <section className="max-w-2xl">
                <OSButton size="md" icon={<IconArrowLeft />} onClick={() => setSelected(null)}>
                    All events
                </OSButton>
                <h1 className="m-0 mt-4 text-xl font-bold">{selected.name}</h1>
                <p className="mb-0 mt-1 text-secondary">{dayjs(selected.date).format('MMMM D, YYYY')}</p>
                {/* Online events have no place to show */}
                {!selected.online && (
                    <div className="mt-4 h-64 @2xl:h-[19rem]">
                        <Suspense fallback={null}>
                            <EventMap event={selected} isPast={past.some((event) => event.id === selected.id)} />
                        </Suspense>
                    </div>
                )}
                <div className="mt-4 space-y-3 text-sm">
                    <EventDetails event={selected} />
                </div>
            </section>
        )
    }

    return (
        <section className="max-w-2xl">
            <h1 className="m-0 text-xl font-bold">Events</h1>
            <p className="mb-0 mt-1 text-secondary">Meetups, hack nights, and hangouts with the PostHog team.</p>
            <div className="mt-5">
                <ToggleGroup
                    title=""
                    hideTitle
                    options={[
                        { label: `Upcoming (${upcoming.length})`, value: 'upcoming' },
                        { label: `Past (${past.length})`, value: 'past' },
                    ]}
                    onValueChange={(value) => {
                        if (!value || value === tab) return
                        setTab(value as Tab)
                        window.posthog?.capture('learn_community_action', { action: 'events_tab_changed', tab: value })
                    }}
                    value={tab}
                />
            </div>
            {events.length === 0 ? (
                <p className="mb-0 mt-6 text-secondary">Loading events…</p>
            ) : shown.length === 0 ? (
                <p className="mb-0 mt-6 rounded-md border border-dashed border-primary p-6 text-center text-secondary">
                    No {tab} events right now.
                </p>
            ) : (
                <ul className="m-0 mt-6 list-none space-y-3 p-0">
                    {shown.map((event) => (
                        <li key={event.id}>
                            <EventListItem
                                event={event}
                                onClick={() => {
                                    setSelected(event)
                                    window.posthog?.capture('learn_community_action', {
                                        action: 'event_opened',
                                        event: event.name,
                                        tab,
                                    })
                                }}
                            />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}
