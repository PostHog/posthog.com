import React, { useEffect, useState } from 'react'
import SEO from 'components/seo'
import Explorer from 'components/Explorer'
import ScrollArea from 'components/RadixUI/ScrollArea'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'
import OSButton from 'components/OSButton'
import dayjs from 'dayjs'
import { AnimatePresence, motion } from 'framer-motion'
import EventForm from 'components/EventForm'
import { useUser } from 'hooks/useUser'
import { IconPencil, IconTrash } from '@posthog/icons'
import EventsMap, { LAYER_EVENTS_UPCOMING, LAYER_EVENTS_PAST } from 'components/HogMap/EventsMap'
import MobileDrawer from 'components/MobileDrawer'
import { useApp } from '../context/App'
import { type Event, EventDetails, EventListItem, splitEvents, useEvents } from 'components/Events'
import { LearnLayout, useHasLearnSidebar } from 'components/Learn/Home/LearnSidebar'
import LearnEvents from 'components/Learn/Home/LearnEvents'

export { transformStrapiEvent, useEvents } from 'components/Events'
export type { Event } from 'components/Events'

const EventCard = ({
    children,
    onClose,
    title,
    isOpen,
}: {
    children: React.ReactNode
    onClose: () => void
    title: string
    isOpen: boolean
}) => {
    const { isMobile } = useApp()

    if (isMobile) {
        return (
            <MobileDrawer isOpen={isOpen} onClose={onClose} title={title}>
                {children}
            </MobileDrawer>
        )
    }

    return (
        <motion.div
            initial={{ opacity: 0, translateX: '-50%' }}
            animate={{ opacity: 1, translateX: 0 }}
            exit={{ opacity: 0, translateX: '-50%' }}
            transition={{ duration: 0.3 }}
            className="absolute left-4 top-4 bottom-4 w-96 rounded bg-primary border border-primary shadow-lg z-10 overflow-hidden flex flex-col"
        >
            <button
                onClick={onClose}
                className="absolute top-2 right-2 z-20 w-8 h-8 flex items-center justify-center rounded hover:bg-accent text-primary hover:text-primary text-xl leading-none"
            >
                ✕
            </button>

            <ScrollArea className="flex-1">{children}</ScrollArea>
        </motion.div>
    )
}

type EventsContentProps = {
    initialSelectedId?: number
    initialSelectedEvent?: Event
}

export const EventsContent = ({ initialSelectedId, initialSelectedEvent }: EventsContentProps) => {
    const { isModerator } = useUser()
    const { events: eventsData, refreshEvents, deleteEvent } = useEvents()
    const [activeTab, setActiveTab] = useState<'past' | 'upcoming'>('upcoming')
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(initialSelectedEvent || null)
    const [creatingEvent, setCreatingEvent] = useState(false)
    const [editingEvent, setEditingEvent] = useState<boolean>(false)
    const [pendingSelectedId, setPendingSelectedId] = useState<number | null>(
        initialSelectedEvent?.id ?? initialSelectedId ?? null
    )
    const [isInitialized, setIsInitialized] = useState(false)

    // Generate unique event key
    const getEventKey = (event: Event) => {
        const slug = event.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        return `${event.date}-${event.id}-${slug}`
    }

    const { upcoming: upcomingEvents, past: pastEvents } = splitEvents(eventsData)

    const displayEvents = activeTab === 'past' ? pastEvents : upcomingEvents

    const handleEventClick = (event: Event, updateUrl = true) => {
        setSelectedEvent(event)
        setEditingEvent(false)
        setCreatingEvent(false)

        if (updateUrl) {
            window.history.replaceState(null, '', `/events/${event.id}`)
        }
    }
    const handleMapEventClick = (eventOrId: number) => {
        const event = eventsData.find((e) => e.id === eventOrId)
        if (event) {
            handleEventClick(event)
        } else {
            // Store for selection once events load/refresh
            setPendingSelectedId(eventOrId)
        }
    }

    const handleCloseEvent = () => {
        setSelectedEvent(null)
        window.history.replaceState(null, '', '/events')
    }

    // Handle ESC key to close detail panel
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && selectedEvent) {
                handleCloseEvent()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [selectedEvent])

    // Map is handled by EventsMap component now

    useEffect(() => {
        const newSelectedEvent = selectedEvent && eventsData.find((event) => selectedEvent.id === event.id)
        if (newSelectedEvent && newSelectedEvent !== selectedEvent) {
            setSelectedEvent(newSelectedEvent)
        }
    }, [eventsData])

    // If a map click happened before events loaded, select once data is available
    useEffect(() => {
        if (pendingSelectedId != null && eventsData.length > 0) {
            const found = eventsData.find((e) => e.id === pendingSelectedId)
            if (found) {
                handleEventClick(found)
                setPendingSelectedId(null)
            }
        }
    }, [eventsData, pendingSelectedId])

    // Initialize from URL hash on page load
    useEffect(() => {
        if (!isInitialized && eventsData.length > 0 && !initialSelectedId && !initialSelectedEvent) {
            const hash = window.location.hash
            const match = hash.match(/#eventId=(\d+)/)

            if (match) {
                const eventId = parseInt(match[1], 10)
                const event = eventsData.find((e) => e.id === eventId)

                if (event) {
                    // Determine if event is past or upcoming and switch tab
                    const today = new Date()
                    const isUpcoming = new Date(event.date) >= today
                    setActiveTab(isUpcoming ? 'upcoming' : 'past')

                    // Select event without updating hash (since we're reading from it)
                    handleEventClick(event, false)
                }
            }

            setIsInitialized(true)
        }
    }, [eventsData, isInitialized, initialSelectedEvent, initialSelectedId])

    return (
        <Explorer
            template="generic"
            slug="events"
            title="Cool tech events"
            headerBarOptions={['showBack', 'showForward']}
            fullScreen
            viewportClasses="[&>div>div]:h-full"
            showAddressBar={false}
        >
            <div data-scheme="primary" className="flex flex-col @xl:flex-row text-primary h-full">
                <aside
                    data-scheme="secondary"
                    className="basis-3/5 @xl:basis-80 bg-primary @xl:border-r border-primary flex flex-col h-full"
                >
                    <div className="border-b border-primary px-4 pt-4 pb-4">
                        <ToggleGroup
                            title=""
                            hideTitle
                            options={[
                                { label: `Upcoming (${upcomingEvents.length})`, value: 'upcoming' },
                                { label: `Past (${pastEvents.length})`, value: 'past' },
                            ]}
                            onValueChange={(value) => setActiveTab(value as 'past' | 'upcoming')}
                            value={activeTab}
                        />
                    </div>

                    <ScrollArea className="flex-1">
                        <div className="p-4 h-96 @xl:h-full">
                            <div className="space-y-3">
                                {isModerator && (
                                    <OSButton
                                        variant="primary"
                                        width="full"
                                        size="md"
                                        onClick={() => {
                                            setCreatingEvent(true)
                                            setSelectedEvent(null)
                                            setEditingEvent(false)
                                        }}
                                    >
                                        Add event
                                    </OSButton>
                                )}
                                {displayEvents.map((event) => (
                                    <EventListItem
                                        key={getEventKey(event)}
                                        event={event}
                                        selected={!!selectedEvent && getEventKey(selectedEvent) === getEventKey(event)}
                                        onClick={() => handleEventClick(event)}
                                    />
                                ))}
                            </div>
                        </div>
                    </ScrollArea>
                </aside>

                <div className="flex-1 relative border-primary border-t @xl:border-t-0">
                    <AnimatePresence>
                        {(editingEvent || creatingEvent) && isModerator ? (
                            <EventCard
                                isOpen={editingEvent || creatingEvent}
                                title={editingEvent ? 'Edit event' : 'Add event'}
                                onClose={() => {
                                    setCreatingEvent(false)
                                    setEditingEvent(false)
                                    handleCloseEvent()
                                }}
                            >
                                <div className="p-4">
                                    <EventForm
                                        event={editingEvent && selectedEvent ? selectedEvent : undefined}
                                        onSuccess={() => {
                                            if (editingEvent) {
                                                setEditingEvent(false)
                                            } else {
                                                setCreatingEvent(false)
                                            }
                                            refreshEvents()
                                        }}
                                    />
                                </div>
                            </EventCard>
                        ) : (
                            selectedEvent && (
                                <EventCard
                                    isOpen={!!selectedEvent}
                                    title={selectedEvent.name}
                                    onClose={handleCloseEvent}
                                >
                                    <div className="p-4">
                                        <h2 className="text-xl font-bold mb-1 pr-12 @3xl:block hidden">
                                            {selectedEvent.name}
                                        </h2>
                                        <div className="mb-2 text-secondary">
                                            {dayjs(selectedEvent.date).format('MMMM D, YYYY')}
                                        </div>

                                        <div className="space-y-3 text-sm mb-4">
                                            <EventDetails event={selectedEvent} />
                                            {isModerator && (
                                                <div className="mt-2 flex justify-end gap-1">
                                                    <OSButton
                                                        size="md"
                                                        tooltip="Edit this event"
                                                        icon={<IconPencil />}
                                                        onClick={() => {
                                                            setEditingEvent(true)
                                                        }}
                                                    />
                                                    <OSButton
                                                        size="md"
                                                        tooltip="Delete this event"
                                                        icon={<IconTrash />}
                                                        onClick={() => {
                                                            deleteEvent(selectedEvent.id)
                                                            handleCloseEvent()
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </EventCard>
                            )
                        )}
                    </AnimatePresence>

                    <EventsMap
                        layers={activeTab === 'upcoming' ? [LAYER_EVENTS_UPCOMING] : [LAYER_EVENTS_PAST]}
                        onEventClick={handleMapEventClick}
                        selectedEventId={selectedEvent?.id || null}
                    />
                </div>
            </div>
        </Explorer>
    )
}

const EventsPage = () => {
    // /events?sidenav=learn shows the events as a plain list in the Learn window, without the map
    const hasLearnSidebar = useHasLearnSidebar()
    return (
        <>
            <SEO
                title="Cool tech events - PostHog"
                description="Real-life events for people who like tech and people who build things"
                image={`/images/og/default.png`}
            />
            {hasLearnSidebar ? (
                <LearnLayout>
                    <LearnEvents />
                </LearnLayout>
            ) : (
                <EventsContent />
            )}
        </>
    )
}

export default EventsPage
