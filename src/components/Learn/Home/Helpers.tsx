import React, { useState } from 'react'
import Link from 'components/Link'
import getAvatarURL from 'components/Squeak/util/getAvatar'
import { Avatar } from 'components/UI/Avatar'
import { Badge } from 'components/UI/Badge'
import { Card } from 'components/UI/Card'
import { Carousel } from 'components/UI/Carousel'
import { Chip } from 'components/UI/Chip'
import { Emphasis } from 'components/UI/Emphasis'
import { RoughAnnotation } from 'components/UI/RoughAnnotation'
import { AI_PROFILE_ID, feedFields, feedPopulate } from 'components/Forum/hooks'
import { useQuestions } from 'hooks/useQuestions'
import { replyPopulate } from './forum/queries'
import {
    humanReplies,
    MAX_THREAD_PAGES,
    NAMED_HELPED_LIMIT,
    quoteOf,
    Thanks,
    thankYouList,
    threadUrl,
    THREADS_PER_PAGE,
    WINDOW_DAYS,
} from './forum/rules'

const NAME_COLORS = ['blue', 'tangerine', 'green', 'purple', 'teal', 'coral'] as const

const SHOUTOUTS: [beforeName: string, afterName: string][] = [
    ['Thank you, ', ''],
    ["You're a LEGEND, ", '!'],
    ['we <3 u, ', ''],
    ['Nice, ', ''],
    ['Hats off, ', '!'],
    ['Big brain move, ', ''],
    ['Absolute hero, ', '!'],
    ['You rock, ', '!'],
]

const nameColor = (profileId: number) => NAME_COLORS[profileId % NAME_COLORS.length]

function HelpedMembers({ thanks }: { thanks: Thanks }): JSX.Element {
    const { helpedNames, helpedProfiles } = thanks
    const shownNames = helpedNames.slice(0, NAMED_HELPED_LIMIT)
    const hiddenCount = helpedNames.length - shownNames.length
    return (
        <>
            {shownNames.map((name, index) => {
                const profile = helpedProfiles.find(({ attributes }) => attributes.firstName === name)
                return (
                    <React.Fragment key={name}>
                        {index > 0 && (hiddenCount > 0 ? ', ' : ' and ')}
                        {profile ? (
                            <Chip
                                size="inline"
                                color={nameColor(profile.id)}
                                appearance="soft"
                                to={`/community/profiles/${profile.id}`}
                                image={getAvatarURL(profile)}
                                className="relative z-[1] [&>img]:bg-white"
                            >
                                {name}
                            </Chip>
                        ) : (
                            name
                        )}
                    </React.Fragment>
                )
            })}
            {hiddenCount > 0 && `, and ${hiddenCount} more`}
        </>
    )
}

function ThankYouCard({ thanks, shoutout }: { thanks: Thanks; shoutout: (typeof SHOUTOUTS)[number] }): JSX.Element {
    const { replier, quotedReply, isAnswer } = thanks
    const firstName = replier.attributes.firstName || 'friend'
    const [beforeName, afterName] = shoutout
    const photo = getAvatarURL({ ...replier, id: 0 } as Parameters<typeof getAvatarURL>[0])
    return (
        <Card.Root
            padding="none"
            className="group relative h-full transition-[filter] duration-150 ease-out hover:brightness-[0.97]"
        >
            <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-center gap-3">
                    <Avatar.Root size="lg">
                        <Avatar.Image src={photo} alt="" />
                        <Avatar.Fallback>{firstName[0]}</Avatar.Fallback>
                    </Avatar.Root>
                    <Card.Title className="min-w-0 flex-1 truncate text-lg">
                        <Link
                            to={threadUrl(quotedReply.post)}
                            className="!text-primary !no-underline after:absolute after:inset-0 group-hover:!underline group-hover:decoration-dotted"
                        >
                            {beforeName}
                            <Emphasis color={nameColor(replier.id)}>{firstName}</Emphasis>
                            {afterName}
                        </Link>
                    </Card.Title>
                    {isAnswer && <Badge color="green">Solved it</Badge>}
                </div>
                <Card.Description className="line-clamp-3 min-h-[3lh] text-15 leading-snug">
                    &ldquo;{quoteOf(quotedReply.body)}&rdquo;
                </Card.Description>
            </div>
            <Card.StatusBar>
                <span className="min-w-0 flex-1 truncate">
                    helped <HelpedMembers thanks={thanks} /> on {quotedReply.post.attributes.subject || 'a thread'}
                </span>
            </Card.StatusBar>
        </Card.Root>
    )
}

export default function ThankYou(): JSX.Element | null {
    const now = new Date()
    const windowStartIso = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - WINDOW_DAYS)
    ).toISOString()
    const { questions, isFirstLoad, hasFailed } = useQuestions({
        limit: THREADS_PER_PAGE,
        initialPages: MAX_THREAD_PAGES,
        sort: ['activeAt:desc', 'id:desc'],
        fields: feedFields,
        populate: {
            ...feedPopulate,
            resolvedBy: { fields: ['id'] },
            replies: { ...replyPopulate, filters: { createdAt: { $gte: windowStartIso } } },
        },
        filters: { activeAt: { $gte: windowStartIso } },
    })
    // SWR retries a failed request with isLoading true again, so the first settle decides the state.
    const [hasSettled, setHasSettled] = useState(false)
    if (!isFirstLoad && !hasFailed && !hasSettled) setHasSettled(true)
    const [firstShoutout] = useState(() => Math.floor(Math.random() * SHOUTOUTS.length))
    const thanksList = thankYouList(humanReplies(questions.data, AI_PROFILE_ID))
    if (!hasSettled || thanksList.length === 0) return null
    return (
        <section data-learn-area="thank_you">
            <h2 className="relative m-0 text-xl font-bold">
                <RoughAnnotation type="underline" color="brand">
                    Cracked
                </RoughAnnotation>{' '}
                contributors
            </h2>
            <p className="mb-0 mt-1 text-secondary">Shoutout to these users for sharing advice with other builders</p>
            <Carousel label="Cracked contributors" slidesPerView={2} peek="both" arrows className="mt-4">
                {thanksList.map((thanks, position) => (
                    <ThankYouCard
                        key={thanks.replier.id}
                        thanks={thanks}
                        shoutout={SHOUTOUTS[(firstShoutout + position) % SHOUTOUTS.length]}
                    />
                ))}
            </Carousel>
        </section>
    )
}
