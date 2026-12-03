import React, { useState } from 'react'
import removeMarkdown from 'remove-markdown'
import { feedFields, feedPopulate } from 'components/Forum/hooks'
import { commentCount, ProfileAvatar, TagPills } from 'components/Forum/PostRow'
import Link from 'components/Link'
import OSButton from 'components/OSButton'
import { useQuestions } from 'hooks/useQuestions'
import { QuestionData, StrapiRecord } from 'lib/strapi'

const TOPIC_SLUG = 'shipping-and-learning'
const POST_LIMIT = 6
const MARKDOWN_IMAGE = /!\[([^\]]*)\]\(([^)\s]+)/
const IMAGE_FILE_NAME = /\.(png|jpe?g|gif|webp|avif|svg)$/i
const CLOUDINARY_THUMBNAIL_TRANSFORMATION = 'c_fill,w_448,h_252,pg_1,f_auto,q_auto'

type BodyImage = { url: string; alt: string }

function findFirstBodyImage(body: string, subject: string): BodyImage | null {
    const match = body.match(MARKDOWN_IMAGE)
    if (!match) return null
    const [, markdownAlt, url] = match
    if (!url.startsWith('https://')) return null
    const trimmedAlt = markdownAlt.trim()
    const isAltUseful = trimmedAlt !== '' && !IMAGE_FILE_NAME.test(trimmedAlt)
    return { url, alt: isAltUseful ? trimmedAlt : subject }
}

function thumbnailUrl(url: string): string {
    if (!url.startsWith('https://res.cloudinary.com/')) return url
    return url.replace('/upload/', `/upload/${CLOUDINARY_THUMBNAIL_TRANSFORMATION}/`)
}

function Thumbnail({ image }: { image: BodyImage }): JSX.Element | null {
    const [hasImageFailed, setHasImageFailed] = useState(false)
    if (hasImageFailed) return null
    return (
        <div className="aspect-video w-32 shrink-0 self-start overflow-hidden rounded-sm border border-primary bg-accent @2xl:w-56">
            <img
                src={thumbnailUrl(image.url)}
                alt={image.alt}
                loading="lazy"
                onError={() => setHasImageFailed(true)}
                className="h-full w-full object-cover"
            />
        </div>
    )
}

function PostListItem({ post }: { post: StrapiRecord<QuestionData> }): JSX.Element {
    const { subject, permalink, body, numReplies, profile, forumTags } = post.attributes
    const author = profile?.data
    const excerpt = removeMarkdown(body || '', { useImgAltText: false }).slice(0, 280)
    const threadUrl = `/forum/p/${permalink}`
    const bodyImage = findFirstBodyImage(body || '', subject)
    return (
        <li className="flex gap-4 p-4">
            <div className="flex min-w-0 flex-1 flex-col">
                <Link to={threadUrl} className="text-[15px] font-semibold !text-primary hover:underline">
                    {subject}
                </Link>
                <div className="mt-2 flex items-center gap-1.5 text-[13px] text-secondary">
                    <ProfileAvatar profile={author} />
                    <span className="truncate font-medium">{author?.attributes?.firstName || 'Anonymous'}</span>
                </div>
                {excerpt && <p className="m-0 mt-3 line-clamp-2 text-sm leading-snug text-secondary">{excerpt}</p>}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-4">
                    <span className="flex flex-wrap gap-1.5">
                        <TagPills tags={forumTags} />
                    </span>
                    <Link to={threadUrl} className="text-[13px] text-muted hover:underline">
                        {numReplies ? commentCount(numReplies) : 'No replies'}
                    </Link>
                </div>
            </div>
            {bodyImage && <Thumbnail image={bodyImage} />}
        </li>
    )
}

export default function ShippingAndLearning(): JSX.Element | null {
    const { questions } = useQuestions({
        limit: POST_LIMIT,
        sort: ['publishedAt:desc', 'id:desc'],
        fields: feedFields,
        populate: feedPopulate,
        filters: { $and: [{ forumTopic: { slug: { $eq: TOPIC_SLUG } } }] },
    })
    const posts = questions.data
    const topic = posts[0]?.attributes.forumTopic?.data
    if (!topic) return null

    return (
        <section className="mt-12 leading-normal">
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="m-0 text-xl font-bold">{topic.attributes.label}</h2>
                <Link
                    to={`/forum/t/${TOPIC_SLUG}`}
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline"
                >
                    All posts &rarr;
                </Link>
            </div>
            <ul className="m-0 mt-4 list-none divide-y divide-primary rounded-md border border-primary bg-primary p-0">
                {posts.map((post) => (
                    <PostListItem key={post.id} post={post} />
                ))}
            </ul>
            <div className="mt-4 flex flex-col gap-3 rounded-md border border-dashed border-primary p-4 @xl:flex-row @xl:items-center @xl:justify-between">
                <p className="m-0 text-secondary">
                    Shipped something with PostHog? Post what you made and what you learned.
                </p>
                <OSButton
                    asLink
                    to="/forum/new"
                    state={{ topicId: topic.id }}
                    variant="secondary"
                    size="md"
                    className="shrink-0 whitespace-nowrap"
                >
                    Share yours
                </OSButton>
            </div>
        </section>
    )
}
