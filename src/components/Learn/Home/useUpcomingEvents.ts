import useSWR from 'swr'
import dayjs from 'dayjs'
import qs from 'qs'

const FETCH_TIMEOUT_MS = 8000
const PAGE_SIZE = 25

export interface InPersonEvent {
    id: number
    name: string
    date: string
    city: string
    url: string
}

type StrapiEvent = {
    id: number
    attributes: {
        name: string
        date: string
        private?: boolean | null
        online?: boolean | null
        link?: string | null
        location?: { label?: string | null } | null
    }
}

const isPublicInPerson = ({ attributes }: StrapiEvent): boolean => !attributes.private && !attributes.online

function toInPersonEvent({ id, attributes }: StrapiEvent): InPersonEvent {
    const link = attributes.link ?? ''
    return {
        id,
        name: attributes.name,
        date: attributes.date,
        city: (attributes.location?.label ?? '').split(',')[0].trim(),
        url: link.startsWith('https://') ? link : '/events',
    }
}

const fetchEvents = async (url: string): Promise<InPersonEvent[]> => {
    const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) })
    if (!response.ok) throw new Error(`${url} returned ${response.status}`)
    const { data } = (await response.json()) as { data: StrapiEvent[] }
    return data.filter(isPublicInPerson).map(toInPersonEvent)
}

/** Public in-person events from today on, soonest first. */
export function useUpcomingEvents(): { events: InPersonEvent[]; isLoading: boolean; hasFailed: boolean } {
    const today = dayjs().format('YYYY-MM-DD')
    const query = qs.stringify(
        {
            filters: { date: { $gte: today } },
            sort: ['date:asc'],
            fields: ['name', 'date', 'private', 'online', 'link'],
            populate: { location: true },
            pagination: { pageSize: PAGE_SIZE },
        },
        { encodeValuesOnly: true }
    )
    const { data, error } = useSWR<InPersonEvent[]>(
        `${process.env.GATSBY_SQUEAK_API_HOST}/api/events?${query}`,
        fetchEvents,
        { revalidateOnFocus: false }
    )
    return { events: data ?? [], isLoading: !data && !error, hasFailed: !!error }
}
