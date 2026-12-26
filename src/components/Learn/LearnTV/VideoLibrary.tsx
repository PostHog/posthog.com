import React, { useEffect, useRef, useState } from 'react'
import { IconCheck, IconCopy, IconPlayFilled } from '@posthog/icons'
import OSButton from 'components/OSButton'
import { Select } from 'components/RadixUI/Select'
import usePostHog from 'hooks/usePostHog'
import { learnShareUrl } from '../learnTracking'
import { TAPE_SERIES, type VhsTape } from './tapes'
import { learnVideoUrl, type LearnVideo } from './videos'

const COPIED_MS = 2000

function CopyLinkButton({ path, slug }: { path: string; slug: string }): JSX.Element {
    const [copied, setCopied] = useState(false)
    const timer = useRef<ReturnType<typeof setTimeout>>()
    useEffect(() => () => clearTimeout(timer.current), [])

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(learnShareUrl(path, window.location.origin, slug))
        } catch {
            return
        }
        window.posthog?.capture('learn_shared', {
            resource: 'video',
            option: slug,
            surface: 'video_library',
            method: 'copy_link',
        })
        setCopied(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), COPIED_MS)
    }

    return (
        <OSButton
            type="button"
            variant="secondary"
            size="md"
            icon={copied ? <IconCheck /> : <IconCopy />}
            onClick={copy}
        >
            {copied ? 'Copied' : 'Copy link'}
        </OSButton>
    )
}

/** A video's card: the poster with its length, the title, the description, and the way to play it. */
function VideoLessonCard({
    tape,
    video,
    onPlay,
}: {
    tape: VhsTape
    video: LearnVideo
    onPlay: () => void
}): JSX.Element {
    return (
        <div className="flex h-full flex-col overflow-hidden rounded-md border border-primary bg-primary">
            <div className="relative aspect-video shrink-0 bg-accent">
                <img src={video.poster} alt="" loading="lazy" className="block size-full object-cover" />
                {tape.duration && (
                    <span
                        className="absolute bottom-2 right-1.5 rounded-sm px-1.5 text-xs font-bold leading-[17px]"
                        style={{ background: 'rgb(0 0 0 / 0.78)', color: '#FFF' }}
                    >
                        {tape.duration}
                    </span>
                )}
            </div>
            <div className="flex flex-1 flex-col p-3.5">
                <h4 className="m-0 truncate text-[17px] font-bold !leading-5">{tape.title}</h4>
                <p className="m-0 mt-1 line-clamp-3 text-[13px] !leading-[17px] text-secondary">{tape.description}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-2.5">
                    <OSButton
                        asLink
                        variant="primary"
                        size="md"
                        to={learnVideoUrl(video)}
                        icon={<IconPlayFilled />}
                        onClick={onPlay}
                    >
                        Play
                    </OSButton>
                    <CopyLinkButton path={learnVideoUrl(video)} slug={video.slug} />
                </div>
            </div>
        </div>
    )
}

const ALL = 'all'
const PRODUCTS = Array.from(new Set(TAPE_SERIES.flatMap((group) => group.tapes.map((tape) => tape.product))))
const toTitleCase = (label: string): string =>
    label
        .toLowerCase()
        .replace(/\b(\w)/g, (letter) => letter.toUpperCase())
        .replace(/\bAi\b/g, 'AI')
        .replace(/\bMcp\b/g, 'MCP')

/**
 * The Videos section of the Learn home: a card for each video, in the series from `tapes.ts`, with a product filter.
 * A tape with no video (a placeholder) has no card. The grid shows more cards in a row as the window gets wider.
 */
export default function VideoLibrary(): JSX.Element {
    const posthog = usePostHog()
    const [product, setProduct] = useState(ALL)
    const groups = TAPE_SERIES.map((group) => ({
        ...group,
        tapes: group.tapes.filter((tape) => tape.video && (product === ALL || tape.product === product)),
    })).filter((group) => group.tapes.length > 0)
    const count = groups.reduce((total, group) => total + group.tapes.length, 0)

    return (
        <section className="@container">
            <h2 className="m-0 text-xl font-bold">Video lessons</h2>
            <p className="mb-0 mt-1 text-secondary">Short videos, one concept each.</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
                <Select
                    groups={[
                        {
                            label: '',
                            items: [
                                { value: ALL, label: 'All products' },
                                ...PRODUCTS.map((label) => ({ value: label, label: toTitleCase(label) })),
                            ],
                        },
                    ]}
                    placeholder="Product"
                    ariaLabel="Filter by product"
                    value={product}
                    onValueChange={(value) => {
                        if (value === product) return
                        setProduct(value)
                        window.posthog?.capture('learn_filter_changed', { surface: 'video_library', product: value })
                    }}
                    dataScheme="primary"
                />
                <span className="text-sm text-secondary">{count === 1 ? '1 video' : `${count} videos`}</span>
            </div>
            {groups.map((group) => (
                <div key={group.title} className="mt-7">
                    <h3 className="m-0 text-base font-bold">{group.title}</h3>
                    <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-4 p-0 @md:grid-cols-2 @3xl:grid-cols-3">
                        {group.tapes.map(
                            (tape) =>
                                tape.video && (
                                    <li key={tape.slug}>
                                        <VideoLessonCard
                                            tape={tape}
                                            video={tape.video}
                                            onPlay={() =>
                                                posthog?.capture('learn_resource_selected', {
                                                    resource: 'video',
                                                    option: tape.slug,
                                                    surface: 'learn_home',
                                                })
                                            }
                                        />
                                    </li>
                                )
                        )}
                    </ul>
                </div>
            ))}
        </section>
    )
}
