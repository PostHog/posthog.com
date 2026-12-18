import React, { useCallback, useEffect, useState } from 'react'
import dayjs from 'dayjs'
import qs from 'qs'
import OSButton from 'components/OSButton'
import TeamMember from 'components/TeamMember'
import { ZoomImage } from 'components/ZoomImage'
import EventGraphic, { type EventGraphicProps, type EventGraphicSpeaker } from 'components/EventGraphic'
import { eventGraphicStyleIndex } from 'constants/eventGraphicPalette'
import { useUser } from 'hooks/useUser'
import { useToast } from '../../context/Toast'

// Event data, the list card, and the details body. /events uses them with its map, and /events?sidenav=learn as a plain list.

export type Event = {
    date: string // YYYY-MM-DD
    name: string
    description?: string
    location: {
        label: string // Location display name
        lat?: number
        lng?: number
        venue?: {
            name: string
        }
    }
    private?: boolean
    format?: string[]
    audience?: string[]
    speakers?: string[]
    speakerProfiles?: EventGraphicSpeaker[]
    speakerTopic?: string
    partners?: Array<{ name: string; url?: string; logoUrl?: string }>
    attendees?: number
    vibeScore?: number
    photos?: { id: number; url: string; name?: string }[]
    video?: string
    presentation?: string
    link?: string
    startTime?: string // HH:mm format
    online?: boolean
    id: number
}

export const transformStrapiEvent = (strapiEvent: any): Event => {
    const {
        private: isPrivate,
        speakers: speakersData,
        partners: partnersData,
        photos: photosData,
    } = strapiEvent.attributes

    const photos = photosData?.data?.map((photo: any) => ({
        id: photo.id,
        url: photo.attributes?.url,
        // The generated graphic is saved as a regular photo — the form uses the file name to find it again
        name: photo.attributes?.name,
    }))
    const speakers = speakersData?.data?.map((s: any) =>
        [s.attributes?.firstName, s.attributes?.lastName].filter(Boolean).join(' ')
    )
    const speakerProfiles = speakersData?.data?.map((s: any) => ({
        name: [s.attributes?.firstName, s.attributes?.lastName].filter(Boolean).join(' '),
        color: s.attributes?.color || undefined,
        avatarUrl: s.attributes?.avatar?.data?.attributes?.url || undefined,
        companyRole: s.attributes?.companyRole || undefined,
    }))
    const partners = partnersData?.map((p: any) => ({
        name: p.name,
        url: p.url || undefined,
        // Optional — partners without an uploaded logo fall back to their name set in Squeak
        logoUrl: p.logo?.data?.attributes?.url || p.logo?.url || undefined,
    }))

    return {
        ...strapiEvent.attributes,
        private: isPrivate === true,
        speakers,
        speakerProfiles,
        partners,
        photos,
        id: strapiEvent.id,
    }
}

// The generated graphic stands in as the event's photo wherever none has been uploaded
export const eventGraphicProps = (event: Event): EventGraphicProps => ({
    title: event.name,
    date: event.date,
    startTime: event.startTime,
    venue: event.location?.venue?.name,
    location: event.location?.label,
    online: event.online,
    speaker: event.speakerProfiles?.[0],
    partners: event.partners,
    // Keyed to the event so the list card and the detail panel always agree
    styleIndex: eventGraphicStyleIndex(`${event.id}-${event.name}`),
})

export const useEvents = (): { events: Event[]; refreshEvents: () => void; deleteEvent: (eventId: number) => void } => {
    const { getJwt } = useUser()
    const { addToast } = useToast()
    const [events, setEvents] = useState<Event[]>([])
    const fetchEvents = async (page = 1) => {
        try {
            const eventsQuery = qs.stringify(
                {
                    pagination: {
                        page,
                        pageSize: 100,
                    },
                    sort: ['date:desc'],
                    populate: {
                        location: {
                            populate: ['venue'],
                        },
                        photos: true,
                        speakers: {
                            populate: ['avatar'],
                        },
                        partners: {
                            populate: ['logo'],
                        },
                    },
                },
                { encodeValuesOnly: true }
            )
            const eventsUrl = `${process.env.GATSBY_SQUEAK_API_HOST}/api/events?${eventsQuery}`
            const response = await fetch(eventsUrl)

            if (!response.ok) {
                throw new Error(`Failed to fetch events: ${response.statusText}`)
            }

            const { data: events, meta } = await response.json()

            if (!events || !Array.isArray(events)) {
                throw new Error('Invalid response format: events data is missing or malformed')
            }

            setEvents((prev) => [...prev, ...events.map(transformStrapiEvent)])

            if (meta?.pagination?.pageCount > meta?.pagination?.page) {
                await fetchEvents(page + 1)
            }
        } catch (error: any) {
            console.error('Error fetching events:', error)
            addToast({
                title: 'Failed to load events',
                description: error?.message || 'An unexpected error occurred while loading events.',
                error: true,
            })
        }
    }

    const deleteEvent = async (eventId: number) => {
        if (confirm('Are you sure you want to delete this event?')) {
            try {
                const response = await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/events/${eventId}`, {
                    headers: {
                        Authorization: `Bearer ${await getJwt()}`,
                    },
                    method: 'DELETE',
                })

                if (!response.ok) {
                    throw new Error(response.statusText)
                }

                addToast({ title: 'Event deleted', description: 'The event was deleted successfully.' })
                refreshEvents()
            } catch (error: any) {
                addToast({
                    title: 'Failed to delete event',
                    description: error?.message || 'An unexpected error occurred while deleting the event.',
                    error: true,
                })
            }
        }
    }

    const refreshEvents = useCallback(() => {
        setEvents([])
        fetchEvents()
    }, [])

    useEffect(() => {
        refreshEvents()
    }, [])

    return { events, refreshEvents, deleteEvent }
}

/** Splits events into upcoming (soonest first) and past (latest first). */
export const splitEvents = (events: Event[]): { upcoming: Event[]; past: Event[] } => {
    const today = new Date()
    return {
        upcoming: events
            .filter((event) => new Date(event.date) >= today)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
        past: events
            .filter((event) => new Date(event.date) < today)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    }
}

/** One event in a list: date, name, place, vibe, and a photo or the generated graphic. */
export function EventListItem({
    event,
    selected = false,
    onClick,
}: {
    event: Event
    selected?: boolean
    onClick: () => void
}): JSX.Element {
    return (
        <OSButton
            data-scheme="primary"
            onClick={onClick}
            align="left"
            width="full"
            zoomHover="md"
            className={`bg-primary border border-primary active:bg-primary ${
                selected ? 'outline outline-orange outline-2 outline-offset-1' : ''
            }`}
        >
            <div className="w-full">
                <div className="float-right ml-2 max-w-20">
                    {event.photos && event.photos.length > 0 ? (
                        <img
                            src={event.photos[0].url}
                            alt={`Event photo`}
                            className="w-20 max-h-20 object-cover rounded"
                        />
                    ) : (
                        <EventGraphic {...eventGraphicProps(event)} className="w-20 rounded" />
                    )}
                </div>
                <div className="text-secondary text-[13px]">
                    {new Date(event.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                    })}
                </div>
                <div className="font-semibold text-sm line-clamp-2">{event.name}</div>
                <div className="text-[13px] text-secondary">
                    <div>{event.location.label}</div>

                    {event.vibeScore && (
                        <div className="flex items-center gap-1">
                            {Array.from({ length: event.vibeScore }).map((_, i) => (
                                <span key={i}>🔥</span>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </OSButton>
    )
}

/** Everything about one event: time, place, description, speakers, photos, and links. */
export function EventDetails({ event }: { event: Event }): JSX.Element {
    return (
        <>
            {event.private && (
                <div data-scheme="secondary" className="border border-primary bg-primary rounded p-2">
                    <div className="text-secondary text-[13px]">This event is closed to the public</div>
                </div>
            )}

            {event.startTime && (
                <div>
                    <div className="text-secondary text-[13px] mb-1">Start time</div>
                    <div>{dayjs(`${event.date} ${event.startTime}`).format('h:mm A')}</div>
                </div>
            )}

            <div>
                <div className="text-secondary text-[13px] mb-1">Location</div>
                {event.location.venue && (
                    <div className="text-primary font-semibold mt-1">{event.location.venue.name}</div>
                )}
                <div>{event.location.label}</div>
            </div>

            {event.description && (
                <div>
                    <div className="text-secondary text-[13px] mb-1">Description</div>
                    <div className="text-sm leading-relaxed">{event.description}</div>
                </div>
            )}

            {event.speakers && event.speakers.length > 0 && (
                <div>
                    <div className="text-secondary text-[13px] mb-1">Speaker{event.speakers.length > 1 ? 's' : ''}</div>
                    <div className="flex flex-wrap gap-2">
                        {event.speakers.map((speaker, i) => (
                            <TeamMember key={i} name={speaker} photo />
                        ))}
                    </div>
                </div>
            )}

            {event.speakerTopic && (
                <div>
                    <div className="text-secondary text-[13px] mb-1">Topic</div>
                    <div>{event.speakerTopic}</div>
                    {event.presentation && (
                        <a
                            href={event.presentation}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block mt-1 font-semibold underline"
                        >
                            View slide deck
                        </a>
                    )}
                </div>
            )}

            {event.format && (
                <div>
                    <div className="text-secondary text-[13px] mb-1">Format</div>
                    <div>{event.format.join(', ')}</div>
                </div>
            )}

            {event.audience && event.audience.length > 0 && (
                <div>
                    <div className="text-secondary text-[13px] mb-1">Audience</div>
                    <div>{event.audience.join(', ')}</div>
                </div>
            )}

            {event.partners && event.partners.length > 0 && (
                <div>
                    <div className="text-secondary text-[13px] mb-1">Partners</div>
                    <div className="flex flex-wrap gap-2">
                        {event.partners.map((partner, i) =>
                            partner.url ? (
                                <a
                                    key={i}
                                    href={partner.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-orange hover:underline"
                                >
                                    {partner.name}
                                </a>
                            ) : (
                                <span key={i}>{partner.name}</span>
                            )
                        )}
                    </div>
                </div>
            )}

            {event.attendees && (
                <div>
                    <div className="text-secondary text-[13px] mb-1">Attendees</div>
                    <div>{event.attendees} people</div>
                </div>
            )}

            {event.vibeScore && (
                <div>
                    <div className="text-secondary text-[13px] mb-1">Vibe Score</div>
                    <div className="flex gap-1">
                        {Array.from({ length: event.vibeScore }).map((_, i) => (
                            <span key={i} className="text-lg">
                                🔥
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {event.photos && event.photos.length > 0 ? (
                <div>
                    <div className="text-secondary text-[13px] mb-1">Photos</div>
                    <div className="grid grid-cols-2 gap-2">
                        {event.photos.map((photo, i) => (
                            <ZoomImage key={i}>
                                <img
                                    src={photo.url}
                                    alt={`Event photo ${i + 1}`}
                                    className="w-full h-32 object-cover rounded"
                                />
                            </ZoomImage>
                        ))}
                    </div>
                </div>
            ) : (
                <div>
                    <EventGraphic {...eventGraphicProps(event)} className="rounded border border-primary" />
                </div>
            )}

            {event.video && (
                <div>
                    <div className="text-secondary text-[13px] mb-1">Video</div>
                    <a
                        href={event.video}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-orange hover:underline text-sm"
                    >
                        Watch video →
                    </a>
                </div>
            )}

            {event.link && (
                <div>
                    <OSButton
                        asLink
                        to={event.link}
                        variant={
                            new Date(event.date) >= new Date(new Date().toISOString().split('T')[0])
                                ? 'primary'
                                : 'secondary'
                        }
                        width="full"
                        size="md"
                        external
                    >
                        View details
                    </OSButton>
                </div>
            )}
        </>
    )
}
