import React from 'react'
import { HedgehogSelfie } from '@posthog/brand/hoggies'
import HoggieCallout from 'components/HoggieCallout'
import Link from 'components/Link'
import { IconInstagram, IconLinkedIn, IconXNotTwitter, IconYouTube, type IconProps } from 'components/OSIcons'
import creators from '../../../../contents/learn/creators.json'

// The videos live in contents/learn/creators.json, so a swap is a content change. Titles and thumbnails link to the
// video about PostHog. Creator names, avatars, and socials link to the creator's channel, and they are small.

type Platform = 'youtube' | 'x' | 'tiktok' | 'instagram' | 'linkedin'
type Social = { platform: Platform; handle: string }
type Video = { youtubeId: string; title: string; creator: string; channel?: string }
type FeaturedVideo = Video & { avatar?: string; note?: string; socials?: Social[] }

const FEATURED = creators.featured as FeaturedVideo[]
const MORE = creators.more as Video[]

// TODO: where creators get in touch. There is no creator program page or inbox yet, so the "Hit us up" callout at the
// end of the page stays hidden until this is set.
const GET_IN_TOUCH_URL: string | null = null

// What the selfie hog says when poked. 24 characters or fewer (see the HoggieCallout README).
const CREATOR_HOG_LINES = [
    'Smash that like button!',
    'Like and subscribe!',
    'Hit the bell!',
    'Link in bio.',
    'Wait, are we live?',
    'Let me get my good angle',
    'Ring light: on.',
    'Take 47. Action!',
    'Hog vlog, day 1.',
    'Doing my thumbnail face',
    'Chapters in description',
    'Content, but make it hog',
]

// The TikTok note, in currentColor so it matches the dark X icon. Only this page uses it, so it lives here.
const IconTikTok = ({ className = '', ...props }: IconProps): JSX.Element => (
    <svg
        className={`LemonIcon ${className}`}
        viewBox="0 0 24 24"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        {...props}
    >
        <path
            fill="currentColor"
            d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.59-2.6c0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.68 5.7 3.13 0 5.68-2.55 5.68-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"
        />
    </svg>
)

const SOCIALS: Record<Platform, { label: string; url: (handle: string) => string; Icon: typeof IconYouTube }> = {
    youtube: { label: 'YouTube', url: (handle) => `https://www.youtube.com/@${handle}`, Icon: IconYouTube },
    x: { label: 'X', url: (handle) => `https://x.com/${handle}`, Icon: IconXNotTwitter },
    tiktok: { label: 'TikTok', url: (handle) => `https://www.tiktok.com/@${handle}`, Icon: IconTikTok },
    instagram: { label: 'Instagram', url: (handle) => `https://www.instagram.com/${handle}`, Icon: IconInstagram },
    linkedin: { label: 'LinkedIn', url: (handle) => `https://www.linkedin.com/in/${handle}`, Icon: IconLinkedIn },
}

const videoUrl = ({ youtubeId }: Video): string => `https://www.youtube.com/watch?v=${youtubeId}`
// hqdefault is 4:3 with black bars; object-cover in a 16:9 box crops the bars off
// hqdefault is 480x360 with black bands above and below the 16:9 picture, so it needs a 16:9 crop. maxresdefault is a
// true 1280x720, with no bands, but not every video has one: YouTube then sends a 120x90 placeholder.
const thumbnailUrl = ({ youtubeId }: Video, size: 'hqdefault' | 'maxresdefault' = 'hqdefault'): string =>
    `https://i.ytimg.com/vi/${youtubeId}/${size}.jpg`

// Link wraps its anchor in a context menu element, so the size goes on this div, which is the flex or grid item.
// With `fill`, the image covers the whole div (the banner stretches it to its height) and crops its sides. Without
// it, the image is exactly 16:9 at the div's width. `sharp` loads the 1280x720 thumbnail, and falls back to hqdefault
// when the video has none.
function Thumbnail({
    video,
    className = '',
    fill = false,
    sharp = false,
}: {
    video: Video
    className?: string
    fill?: boolean
    sharp?: boolean
}): JSX.Element {
    const fallBack = (image: HTMLImageElement) => {
        const fallback = thumbnailUrl(video)
        if (image.src !== fallback) image.src = fallback
    }
    return (
        <div className={`relative shrink-0 overflow-hidden bg-black ${className}`}>
            <Link
                to={videoUrl(video)}
                externalNoIcon
                tabIndex={-1}
                aria-hidden="true"
                className={fill ? 'absolute inset-0 block' : 'block'}
            >
                <img
                    src={thumbnailUrl(video, sharp ? 'maxresdefault' : 'hqdefault')}
                    alt=""
                    loading="lazy"
                    onError={(event) => fallBack(event.currentTarget)}
                    onLoad={(event) => event.currentTarget.naturalWidth <= 120 && fallBack(event.currentTarget)}
                    className={`block w-full object-cover transition-opacity hover:opacity-90 ${
                        fill ? 'h-full' : 'aspect-video'
                    }`}
                />
            </Link>
        </div>
    )
}

function Title({ video, className = '' }: { video: Video; className?: string }): JSX.Element {
    return (
        <Link
            to={videoUrl(video)}
            externalNoIcon
            className={`line-clamp-2 font-bold !text-primary !no-underline hover:!underline ${className}`}
        >
            {video.title}
        </Link>
    )
}

function Byline({ video, size }: { video: FeaturedVideo; size: 'sm' | 'lg' }): JSX.Element {
    const avatarSize = size === 'lg' ? 'size-10' : 'size-6'
    const profile = (
        <div className="flex items-center gap-2">
            {video.avatar ? (
                <img src={video.avatar} alt="" className={`${avatarSize} shrink-0 rounded-full object-cover`} />
            ) : (
                <span
                    aria-hidden="true"
                    className={`${avatarSize} flex shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-secondary`}
                >
                    {video.creator[0]}
                </span>
            )}
            <span className={`font-bold ${size === 'lg' ? 'text-base' : 'text-sm'}`}>{video.creator}</span>
        </div>
    )
    if (!video.channel) return profile
    return (
        <Link
            to={video.channel}
            externalNoIcon
            className="inline-flex !text-primary !no-underline hover:!underline [&_img]:hover:opacity-90"
        >
            {profile}
        </Link>
    )
}

function Socials({ socials = [] }: { socials?: Social[] }): JSX.Element | null {
    if (socials.length === 0) return null
    return (
        <ul className="m-0 flex list-none flex-wrap gap-x-3 gap-y-1 p-0">
            {socials.map(({ platform, handle }) => {
                const { label, url, Icon } = SOCIALS[platform]
                return (
                    <li key={platform}>
                        <Link
                            to={url(handle)}
                            externalNoIcon
                            className="flex items-center gap-1 text-xs font-semibold !text-secondary !no-underline hover:!text-primary"
                        >
                            <Icon className="size-3.5" />
                            <span className="sr-only">{label}: </span>@{handle}
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}

function Banner({ video }: { video: FeaturedVideo }): JSX.Element {
    return (
        <article className="flex flex-col overflow-hidden rounded-md border border-primary bg-primary @2xl:flex-row">
            {/* At least 16:9 at its width, so it sets the banner's height unless the text is taller. Then the image
            covers the extra height and crops a little from its sides, with no black bars. */}
            <Thumbnail video={video} fill sharp className="aspect-video @2xl:w-[55%]" />
            <div className="flex flex-1 flex-col gap-3 p-5">
                <Title video={video} className="text-xl leading-snug" />
                {video.note && <p className="m-0 text-sm text-secondary">{video.note}</p>}
                {/* mt-auto pushes the creator to the bottom of the card */}
                <div className="mt-auto flex flex-col gap-3 pt-2">
                    <Byline video={video} size="lg" />
                    <Socials socials={video.socials} />
                </div>
            </div>
        </article>
    )
}

function Card({ video }: { video: FeaturedVideo }): JSX.Element {
    return (
        <article className="flex overflow-hidden rounded-md border border-primary bg-primary">
            <Thumbnail video={video} fill className="min-h-[5.625rem] w-40 @3xl:w-44" />
            <div className="flex min-w-0 flex-1 flex-col gap-2 p-3">
                <Title video={video} className="text-sm leading-snug" />
                <div className="mt-auto flex flex-col gap-2 pt-1">
                    <Byline video={video} size="sm" />
                    <Socials socials={video.socials} />
                </div>
            </div>
        </article>
    )
}

function MoreVideo({ video }: { video: Video }): JSX.Element {
    return (
        <li className="flex items-center gap-3">
            <Thumbnail video={video} className="w-28 rounded" />
            <div className="min-w-0">
                <Title video={video} className="text-sm leading-snug" />
                {video.channel ? (
                    <Link
                        to={video.channel}
                        externalNoIcon
                        className="mt-0.5 block text-xs !text-secondary !no-underline hover:!text-primary hover:!underline"
                    >
                        {video.creator}
                    </Link>
                ) : (
                    <p className="m-0 mt-0.5 text-xs text-secondary">{video.creator}</p>
                )}
            </div>
        </li>
    )
}

/** The Creators page at `/community/creators`: one banner video, two featured cards, then more videos in two columns. */
export default function LearnCreators(): JSX.Element {
    const [banner, ...cards] = FEATURED
    return (
        <section>
            <h1 className="m-0 text-xl font-bold">Creators</h1>
            <p className="mb-0 mt-1 text-secondary">Builders who create content and build products with PostHog</p>
            <div className="mt-6 flex flex-col gap-4">
                {banner && <Banner video={banner} />}
                {cards.length > 0 && (
                    <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
                        {cards.map((video) => (
                            <Card key={video.youtubeId} video={video} />
                        ))}
                    </div>
                )}
            </div>
            <h2 className="m-0 mt-8 text-xl font-bold">More</h2>
            <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-4 p-0 @2xl:grid-cols-2">
                {MORE.map((video) => (
                    <MoreVideo key={video.youtubeId} video={video} />
                ))}
            </ul>
            {GET_IN_TOUCH_URL && (
                <HoggieCallout
                    layout="featured"
                    tight
                    hoggie={HedgehogSelfie}
                    hoggieTitle="A hedgehog taking a selfie"
                    ariaLabel="Make videos building products?"
                    title="Make videos building products?"
                    description="We'd love to see what you make and maybe feature it here."
                    buttonLabel="Hit us up"
                    to={GET_IN_TOUCH_URL}
                    hoggieLines={CREATOR_HOG_LINES}
                    hoggieLinesOnly
                    boxColor="bg-brand-purple-lighter"
                    className="!mt-16"
                />
            )}
        </section>
    )
}
