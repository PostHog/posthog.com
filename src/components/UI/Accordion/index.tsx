import React from 'react'
import { Accordion as BaseAccordion } from '@base-ui/react/accordion'
import { IconChevronRight } from '@posthog/icons'
import { disclosureChevron, focusRing, heightReveal } from '../styles'
import { mergeClassName, withClassName } from '../utils'
import { wrapText } from '../truncation'

const Root = withClassName(BaseAccordion.Root, 'w-full')

const Header = withClassName(BaseAccordion.Header, 'my-0 flex')

const accordionTrigger = `group flex w-full flex-1 cursor-default select-none items-center gap-1 py-3 text-left text-base leading-snug text-primary data-[disabled]:text-muted ${focusRing}`

const Trigger = React.forwardRef<HTMLButtonElement, BaseAccordion.Trigger.Props>(function AccordionTrigger(
    { className, children, ...props },
    ref
) {
    return (
        <BaseAccordion.Trigger ref={ref} className={mergeClassName(accordionTrigger, className)} {...props}>
            <IconChevronRight aria-hidden className={disclosureChevron} />
            <span className={`flex flex-1 items-center gap-1 ${wrapText}`}>{children}</span>
        </BaseAccordion.Trigger>
    )
})

const accordionPanel = `h-[var(--accordion-panel-height)] ${heightReveal} text-base text-primary`

const Panel = React.forwardRef<HTMLDivElement, BaseAccordion.Panel.Props>(function AccordionPanel(
    { className, children, ...props },
    ref
) {
    return (
        <BaseAccordion.Panel ref={ref} className={mergeClassName(accordionPanel, className)} {...props}>
            <div className="pb-3 pl-5 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">{children}</div>
        </BaseAccordion.Panel>
    )
})

export type AccordionItemProps = Omit<BaseAccordion.Item.Props, 'title'> & { title?: React.ReactNode }

const Item = React.forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem(
    { title, className, children, ...props },
    ref
) {
    return (
        <BaseAccordion.Item
            ref={ref}
            className={mergeClassName('border-t border-primary first:border-t-0', className)}
            {...props}
        >
            {title === undefined ? (
                children
            ) : (
                <>
                    <Header>
                        <Trigger>{title}</Trigger>
                    </Header>
                    <Panel>{children}</Panel>
                </>
            )}
        </BaseAccordion.Item>
    )
})

export const Accordion = Object.assign(Root, { Root, Item, Header, Trigger, Panel })
