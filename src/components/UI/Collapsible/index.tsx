import React from 'react'
import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible'
import { IconChevronRight } from '@posthog/icons'
import { disclosureChevron, focusRing, heightRevealPanel } from '../styles'
import { mergeClassName } from '../utils'
import { wrapText } from '../truncation'

const collapsibleTrigger = `group flex cursor-default select-none items-center gap-1 rounded py-1 text-left text-sm font-semibold text-primary data-[disabled]:text-muted ${focusRing}`

const Trigger = React.forwardRef<HTMLButtonElement, BaseCollapsible.Trigger.Props>(function CollapsibleTrigger(
    { className, children, ...props },
    ref
) {
    return (
        <BaseCollapsible.Trigger ref={ref} className={mergeClassName(collapsibleTrigger, className)} {...props}>
            <IconChevronRight aria-hidden className={disclosureChevron} />
            <span className={wrapText}>{children}</span>
        </BaseCollapsible.Trigger>
    )
})

const collapsiblePanel = `${heightRevealPanel} text-sm text-primary`

const Panel = React.forwardRef<HTMLDivElement, BaseCollapsible.Panel.Props>(function CollapsiblePanel(
    { className, children, ...props },
    ref
) {
    return (
        <BaseCollapsible.Panel ref={ref} className={mergeClassName(collapsiblePanel, className)} {...props}>
            <div className="pb-2 pl-5 pt-1 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">{children}</div>
        </BaseCollapsible.Panel>
    )
})

export type CollapsibleProps = Omit<BaseCollapsible.Root.Props, 'title'> & { title: React.ReactNode }

const TitledCollapsible = React.forwardRef<HTMLDivElement, CollapsibleProps>(function Collapsible(
    { title, children, ...props },
    ref
) {
    return (
        <BaseCollapsible.Root ref={ref} {...props}>
            <Trigger>{title}</Trigger>
            <Panel>{children}</Panel>
        </BaseCollapsible.Root>
    )
})

export const Collapsible = Object.assign(TitledCollapsible, { Root: BaseCollapsible.Root, Trigger, Panel })
