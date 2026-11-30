import React, { useEffect, useState } from 'react'
import { Accordion as RadixAccordion } from 'radix-ui'
import { AccordionContent, AccordionItem, AccordionTrigger } from 'components/RadixUI/Accordion'

/** The id for a question: its text in lowercase, with runs of other characters turned into dashes. */
export const faqQuestionId = (question: string): string =>
    question
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')

type FaqQuestionProps = { question: string; children: React.ReactNode }

/**
 * One FAQ row: the shared site accordion item, styled like the /mcp FAQ. The answer is
 * force-mounted by `AccordionContent`, so a closed answer is still in the HTML.
 */
export const FaqQuestion = ({ question, children }: FaqQuestionProps): JSX.Element => {
    const id = faqQuestionId(question)
    return (
        <AccordionItem value={id}>
            <AccordionTrigger className="!px-3 !py-2">
                <span id={id} className="scroll-mt-20">
                    {question}
                </span>
            </AccordionTrigger>
            <AccordionContent className="!px-3 !py-2.5 !text-base !leading-relaxed">{children}</AccordionContent>
        </AccordionItem>
    )
}

/**
 * Wraps a group of `FaqQuestion` rows. A link to `#<question-id>` opens that row on load.
 */
export const FaqGroup = ({ children }: { children: React.ReactNode }): JSX.Element => {
    const [open, setOpen] = useState<string[]>([])

    useEffect(() => {
        const id = decodeURIComponent(window.location.hash.slice(1))
        if (!id) return
        const ids = React.Children.toArray(children).map((child) =>
            React.isValidElement<FaqQuestionProps>(child) && child.props.question
                ? faqQuestionId(child.props.question)
                : null
        )
        if (!ids.includes(id)) return
        setOpen([id])
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
    }, [])

    return (
        <RadixAccordion.Root
            type="multiple"
            value={open}
            onValueChange={setOpen}
            data-scheme="primary"
            className="my-4 [&_h3]:!text-base"
        >
            {children}
        </RadixAccordion.Root>
    )
}
