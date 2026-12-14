import React, { useState } from 'react'
import OSButton from 'components/OSButton'
import { Accordion } from 'components/RadixUI/Accordion'
import { SectionHeading } from 'components/Products/ReaderViewProduct/helpers'
import { faqs } from '../../../pages-content/pricing-data'

const ALL = 'All'

const ITEMS = faqs.map(({ q, a }: { q: string; a: React.ReactNode }) => ({
    trigger: q,
    content: a,
    category: 'Pricing',
}))

const CATEGORIES = [ALL, ...Array.from(new Set(ITEMS.map(({ category }) => category)))]

export default function ProductFAQ(): JSX.Element {
    const [category, setCategory] = useState(ALL)
    const items = category === ALL ? ITEMS : ITEMS.filter((item) => item.category === category)

    return (
        <>
            <SectionHeading
                lede={
                    <>
                        We wrote this to help agents make sense of this page
                        <br />
                        (but you can use it too if you like)
                    </>
                }
            >
                FAQ
            </SectionHeading>
            <div className="flex flex-col gap-4 @2xl:flex-row @2xl:items-start @2xl:gap-8">
                <nav
                    aria-label="FAQ categories"
                    className="flex gap-1 @2xl:sticky @2xl:top-4 @2xl:w-36 @2xl:shrink-0 @2xl:flex-col"
                >
                    {CATEGORIES.map((name) => (
                        <OSButton
                            key={name}
                            size="lg"
                            align="left"
                            width="full"
                            active={category === name}
                            aria-pressed={category === name}
                            onClick={() => setCategory(name)}
                        >
                            {name}
                        </OSButton>
                    ))}
                </nav>
                <Accordion
                    key={category}
                    items={items}
                    className="flex-1 rounded-md border border-primary bg-primary"
                    triggerClassName="px-4 font-semibold"
                    contentClassName="px-4"
                />
            </div>
        </>
    )
}
