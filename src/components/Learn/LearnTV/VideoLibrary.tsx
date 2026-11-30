import React, { useState } from 'react'
import { Select } from 'components/RadixUI/Select'
import VhsTape from './VhsTape'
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
 * The Videos section of the Learn home: VHS tapes in groups, with a product filter. Most tapes are placeholders
 * (see `tapes.ts`).
 */
export default function VideoLibrary(): JSX.Element {
    const [product, setProduct] = useState(ALL)
    // One preview at a time.
    const [openSlug, setOpenSlug] = useState<string | null>(null)
    const groups = TAPE_GROUPS.map((group) => ({
        ...group,
        tapes: group.tapes.filter((tape) => product === ALL || tape.product === product),
    })).filter((group) => group.tapes.length > 0)
    const count = groups.reduce((total, group) => total + group.tapes.length, 0)

    return (
        <section>
            <h2 className="m-0 text-xl font-bold">Video lessons</h2>
            <p className="mb-0 mt-1 text-secondary">
                Short videos, one concept each. Grab a tape and press play. Be kind, rewind.
            </p>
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
                    onValueChange={setProduct}
                    dataScheme="primary"
                />
                <span className="text-sm text-secondary">{count === 1 ? '1 video' : `${count} videos`}</span>
            </div>
            {groups.map((group) => (
                <div key={group.title} className="mt-7">
                    <h3 className="m-0 text-base font-bold">{group.title}</h3>
                    <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-x-9 gap-y-5 p-0 @md:grid-cols-2 @3xl:grid-cols-3">
                        {group.tapes.map((tape) => (
                            <li key={tape.slug}>
                                <VhsTape
                                    tape={tape}
                                    color={group.color}
                                    open={openSlug === tape.slug}
                                    onOpenChange={(open) =>
                                        setOpenSlug((current) =>
                                            open ? tape.slug : current === tape.slug ? null : current
                                        )
                                    }
                                />
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </section>
    )
}
