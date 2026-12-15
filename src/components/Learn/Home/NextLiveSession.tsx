import React from 'react'
import { IconCalendar } from '@posthog/icons'
import { IconDiscord } from 'components/OSIcons'
import { Badge } from 'components/UI/Badge'
import { Button, ButtonLink } from 'components/UI/Button'
import { Skeleton } from 'components/UI/Skeleton'
import type { DiscordSession } from '../../../api/discord-sessions'
import {
    DiscordSessionsStatus,
    FALLBACK_COPY,
    PLACEHOLDER_SESSION,
    PLACEHOLDER_TIME_LABELS,
    POSTHOG_DISCORD_INVITE_URL,
    SESSION_LENGTH_MS,
    describePlace,
    labelSessionTime,
    useDiscordSessions,
} from './useDiscordSessions'

const toCalendarTimestamp = (timeMs: number): string => new Date(timeMs).toISOString().replace(/[-:]|\.\d{3}/g, '')

function googleCalendarUrl({ name, url, startTimes }: DiscordSession): string {
    const startsAtMs = Date.parse(startTimes[0])
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: name,
        dates: `${toCalendarTimestamp(startsAtMs)}/${toCalendarTimestamp(startsAtMs + SESSION_LENGTH_MS)}`,
        details: url,
        location: url,
    })
    return `https://calendar.google.com/calendar/render?${params}`
}

const pickNextSession = (sessions: DiscordSession[]): DiscordSession =>
    sessions.find((session) => session.isLive) ??
    sessions.reduce((soonest, session) =>
        Date.parse(session.startTimes[0]) < Date.parse(soonest.startTimes[0]) ? session : soonest
    )

interface StripContent {
    title: string
    detail: string
    joinUrl: string
    calendarUrl: string | null
    isLive: boolean
}

function stripContent(sessions: DiscordSession[], status: DiscordSessionsStatus): StripContent {
    if (status === 'empty' || status === 'failed') {
        return {
            ...FALLBACK_COPY[status],
            joinUrl: POSTHOG_DISCORD_INVITE_URL,
            calendarUrl: null,
            isLive: false,
        }
    }
    const isLoading = status === 'loading'
    const next = isLoading ? PLACEHOLDER_SESSION : pickNextSession(sessions)
    const { dateTime } = isLoading ? PLACEHOLDER_TIME_LABELS : labelSessionTime(next)
    return {
        title: next.name,
        detail: `${dateTime} · ${describePlace(next)}`,
        joinUrl: next.url,
        calendarUrl: googleCalendarUrl(next),
        isLive: next.isLive,
    }
}

/** The hero's next Discord session: the one live now, else the soonest. Empty and failed feeds keep the strip's height, with Add to calendar disabled. */
export default function NextLiveSession(): JSX.Element {
    const { sessions, status } = useDiscordSessions()
    const isLoading = status === 'loading'
    const content = stripContent(sessions, status)
    return (
        <div aria-busy={isLoading} className="@container mt-6 border-t border-primary pt-5">
            <div className="flex h-5 items-center justify-between gap-2">
                <p className="m-0 text-sm font-bold text-secondary">Next live session</p>
                {content.isLive && !isLoading && (
                    <Badge color="coral" appearance="soft">
                        Live now
                    </Badge>
                )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-3">
                <Skeleton loading={isLoading} className="min-w-0 basis-full text-sm @xl:mr-1 @xl:basis-0 @xl:flex-1">
                    <p className="m-0 truncate text-base font-bold">{content.title}</p>
                    <p className="m-0 truncate text-secondary">{content.detail}</p>
                </Skeleton>
                <Skeleton shape="rect" loading={isLoading} className="@xl:order-last">
                    <ButtonLink
                        to={content.joinUrl}
                        external
                        target="_blank"
                        size="sm"
                        variant="primary"
                        icon={<IconDiscord className="size-4" />}
                    >
                        Join on Discord
                    </ButtonLink>
                </Skeleton>
                <Skeleton shape="rect" loading={isLoading}>
                    {content.calendarUrl ? (
                        <ButtonLink
                            to={content.calendarUrl}
                            external
                            target="_blank"
                            size="sm"
                            appearance="outline"
                            icon={<IconCalendar className="size-4" />}
                        >
                            Add to calendar
                        </ButtonLink>
                    ) : (
                        <Button size="sm" appearance="outline" icon={<IconCalendar className="size-4" />} disabled>
                            Add to calendar
                        </Button>
                    )}
                </Skeleton>
            </div>
        </div>
    )
}
