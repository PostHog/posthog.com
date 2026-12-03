import React, { useState } from 'react'
import removeMarkdown from 'remove-markdown'
import { feedFields, feedPopulate } from 'components/Forum/hooks'
import { commentCount, ProfileAvatar } from 'components/Forum/PostRow'
import Link from 'components/Link'
import OSButton from 'components/OSButton'
import { useQuestions } from 'hooks/useQuestions'
import { QuestionData, StrapiRecord } from 'lib/strapi'

const TOPIC_SLUG = 'shipping-and-learning'
const POST_LIMIT = 6
const MARKDOWN_IMAGE = /!\[([^\]]*)\]\(([^)\s]+)/
const IMAGE_FILE_NAME = /\.(png|jpe?g|gif|webp|avif|svg)$/i
const CLOUDINARY_PRINT_TRANSFORMATION = 'c_fill,w_800,h_450,pg_1,f_auto,q_auto'
const PINBOARD_TILTS = [
    '-rotate-1',
    'rotate-[0.75deg]',
    '-rotate-[0.5deg]',
    'rotate-1',
    '-rotate-[0.75deg]',
    'rotate-[0.5deg]',
]

type BodyImage = { url: string; alt: string }

type ShippedPost = {
    subject: string
    threadUrl: string
    excerpt: string
    replyLabel: string
    author: NonNullable<QuestionData['profile']>['data'] | undefined
    image: BodyImage | null
}

function findFirstBodyImage(body: string, subject: string): BodyImage | null {
    const match = body.match(MARKDOWN_IMAGE)
    if (!match) return null
    const [, markdownAlt, url] = match
    if (!url.startsWith('https://')) return null
    const trimmedAlt = markdownAlt.trim()
    const isAltUseful = trimmedAlt !== '' && !IMAGE_FILE_NAME.test(trimmedAlt)
    return { url, alt: isAltUseful ? trimmedAlt : subject }
}

function printUrl(url: string): string {
    if (!url.startsWith('https://res.cloudinary.com/')) return url
    return url.replace('/upload/', `/upload/${CLOUDINARY_PRINT_TRANSFORMATION}/`)
}

function toShippedPost(post: StrapiRecord<QuestionData>): ShippedPost {
    const { subject, permalink, body, numReplies, profile } = post.attributes
    return {
        subject,
        threadUrl: `/forum/p/${permalink}`,
        excerpt: removeMarkdown(body || '', { useImgAltText: false }).slice(0, 900),
        replyLabel: numReplies ? commentCount(numReplies) : 'No replies',
        author: profile?.data,
        image: findFirstBodyImage(body || '', subject),
    }
}

function Placeholder({ className }: { className: string }): JSX.Element {
    return <span aria-hidden="true" className={`block rounded-sm bg-black/10 ${className}`} />
}

function Title({ post }: { post?: ShippedPost }): JSX.Element {
    if (!post) {
        return (
            <span className="flex h-10 flex-col justify-center gap-2">
                <Placeholder className="h-3 w-11/12" />
                <Placeholder className="h-3 w-2/3" />
            </span>
        )
    }
    return (
        <Link
            to={post.threadUrl}
            className="line-clamp-2 h-10 text-[15px] font-bold leading-5 !text-black after:absolute after:inset-0 hover:underline"
        >
            {post.subject}
        </Link>
    )
}

function Excerpt({ post }: { post?: ShippedPost }): JSX.Element {
    if (!post) {
        return (
            <span className="flex flex-col gap-2 pt-1.5">
                <Placeholder className="h-2.5 w-full" />
                <Placeholder className="h-2.5 w-full" />
                <Placeholder className="h-2.5 w-4/5" />
            </span>
        )
    }
    return (
        <p className="m-0 line-clamp-4 text-sm leading-5 text-black/70 @[11.25rem]:[-webkit-line-clamp:5] @[13.5rem]:[-webkit-line-clamp:6] @[18rem]:[-webkit-line-clamp:8] @[22.5rem]:[-webkit-line-clamp:10] @[26.75rem]:[-webkit-line-clamp:12]">
            {post.excerpt}
        </p>
    )
}

function Meta({ post }: { post?: ShippedPost }): JSX.Element {
    if (!post) {
        return (
            <span className="flex h-5 items-center gap-2">
                <Placeholder className="size-5 !rounded-full" />
                <Placeholder className="h-2.5 w-24" />
            </span>
        )
    }
    return (
        <span className="flex h-5 items-center justify-between gap-3 text-[13px] leading-5 text-black/60">
            <span className="flex min-w-0 items-center gap-1.5">
                <ProfileAvatar profile={post.author} />
                <span className="truncate font-semibold">{post.author?.attributes?.firstName || 'Anonymous'}</span>
            </span>
            <span className="shrink-0 tabular-nums">{post.replyLabel}</span>
        </span>
    )
}

function PinboardItem({ post, position }: { post?: ShippedPost; position: number }): JSX.Element {
    const [hasImageFailed, setHasImageFailed] = useState(false)
    const image = hasImageFailed ? null : post?.image ?? null
    const tilt = PINBOARD_TILTS[position % PINBOARD_TILTS.length]
    const slot = image ? (
        <div className="aspect-video overflow-hidden bg-black/10">
            <img
                src={printUrl(image.url)}
                alt={image.alt}
                loading="lazy"
                onError={() => setHasImageFailed(true)}
                className="block size-full object-cover"
            />
        </div>
    ) : (
        <div className="@container aspect-video overflow-hidden">
            <Excerpt post={post} />
        </div>
    )
    return (
        <li className={`relative ${tilt}`}>
            {image && (
                <span
                    aria-hidden="true"
                    className="absolute -top-2 left-1/2 z-10 h-5 w-16 -translate-x-1/2 rotate-2 bg-white/70 shadow-sm"
                />
            )}
            {!image && (
                <span
                    aria-hidden="true"
                    className="absolute -top-1.5 left-1/2 z-10 size-3 -translate-x-1/2 rounded-full bg-red shadow-md"
                />
            )}
            <article
                className={`relative flex flex-col gap-3 p-3 pb-4 text-black shadow-lg ${
                    image ? 'bg-white' : 'bg-light-yellow'
                }`}
            >
                {image && slot}
                <Title post={post} />
                {!image && slot}
                <Meta post={post} />
            </article>
        </li>
    )
}

export default function ShippingAndLearning(): JSX.Element | null {
    const { questions, isFirstLoad } = useQuestions({
        limit: POST_LIMIT,
        sort: ['publishedAt:desc', 'id:desc'],
        fields: feedFields,
        populate: feedPopulate,
        filters: { $and: [{ forumTopic: { slug: { $eq: TOPIC_SLUG } } }] },
    })
    const posts = questions.data
    const topic = posts[0]?.attributes.forumTopic?.data
    if (!isFirstLoad && !topic) return null

    const shippedPosts: (ShippedPost | undefined)[] = isFirstLoad
        ? Array.from({ length: POST_LIMIT }, () => undefined)
        : posts.map(toShippedPost)

    return (
        <section className="mt-12 leading-normal">
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="m-0 h-7 text-xl font-bold leading-7">{topic?.attributes.label ?? '\u00a0'}</h2>
                <Link
                    to={`/forum/t/${TOPIC_SLUG}`}
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline"
                >
                    All posts &rarr;
                </Link>
            </div>
            <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-8 rounded-md border border-primary bg-accent p-6 @md:grid-cols-2 @2xl:grid-cols-3 @xl:p-8">
                {shippedPosts.map((post, position) => (
                    <PinboardItem key={post?.threadUrl ?? position} post={post} position={position} />
                ))}
            </ul>
            <div className="mt-6 flex flex-col gap-3 rounded-md border border-dashed border-primary p-4 @xl:flex-row @xl:items-center @xl:justify-between">
                <p className="m-0 flex min-h-12 items-center text-secondary">
                    Shipped something with PostHog? Post what you made and what you learned.
                </p>
                <OSButton
                    asLink={topic !== undefined}
                    disabled={topic === undefined}
                    to="/forum/new"
                    state={{ topicId: topic?.id }}
                    variant="secondary"
                    size="md"
                    className="shrink-0 self-start whitespace-nowrap @xl:self-auto"
                >
                    Share yours
                </OSButton>
            </div>
        </section>
    )
}
