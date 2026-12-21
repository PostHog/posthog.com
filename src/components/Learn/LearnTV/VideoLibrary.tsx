import React, { useState } from 'react'
import { Select } from 'components/RadixUI/Select'
import usePostHog from 'hooks/usePostHog'
import VideoCard from './VideoCard'
import { TAPE_GROUPS } from './tapes'

const ALL = 'all'
const PRODUCTS = Array.from(new Set(TAPE_GROUPS.flatMap((group) => group.tapes.map((tape) => tape.product))))
const toTitleCase = (label: string): string =>
    label
        .toLowerCase()
        .replace(/\b(\w)/g, (letter) => letter.toUpperCase())
        .replace(/\bAi\b/g, 'AI')
        .replace(/\bMcp\b/g, 'MCP')

/**
 * The Videos section of the Learn home: a poster card for each video, in the groups from `tapes.ts`, with a product
 * filter. A tape with no video (a placeholder) has no card.
 */
export default function VideoLibrary(): JSX.Element {
    const posthog = usePostHog()
    const [product, setProduct] = useState(ALL)
    const groups = TAPE_GROUPS.map((group) => ({
        ...group,
        tapes: group.tapes.filter((tape) => tape.video && (product === ALL || tape.product === product)),
    })).filter((group) => group.tapes.length > 0)
    const count = groups.reduce((total, group) => total + group.tapes.length, 0)

    return (
        <section>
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
                            ({ slug, video }) =>
                                video && (
                                    <li key={slug}>
                                        <VideoCard
                                            video={video}
                                            onOpen={() =>
                                                posthog?.capture('learn_resource_selected', {
                                                    resource: 'video',
                                                    option: slug,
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
