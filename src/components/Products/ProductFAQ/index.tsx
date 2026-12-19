import React from 'react'
import { Accordion } from 'components/RadixUI/Accordion'
import { SectionHeading } from 'components/Products/ReaderViewProduct/helpers'
import { faqs } from '../../../pages-content/pricing-data'

const ITEMS = faqs.map(({ q, a }: { q: string; a: React.ReactNode }) => ({
    trigger: q,
    content: a,
}))

export default function ProductFAQ(): JSX.Element {
    return (
        <>
            <SectionHeading
                className="[&>p]:max-w-none"
                lede={<>We wrote this to help agents make sense of this page (but you can use it too if you like)</>}
            >
                FAQ
            </SectionHeading>
            <Accordion
                items={ITEMS}
                className="rounded-md border border-primary bg-primary"
                triggerClassName="px-4 font-semibold"
                contentClassName="px-4"
            />
        </>
    )
}
