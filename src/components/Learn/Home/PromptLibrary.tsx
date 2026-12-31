import React, { useEffect, useMemo, useRef, useState } from 'react'
import { IconCheck, IconChevronDown, IconCopy } from '@posthog/icons'
import { Badge } from 'components/UI/Badge'
import { Button } from 'components/UI/Button'
import { Card } from 'components/UI/Card'
import { EmptyState } from 'components/UI/EmptyState'
import { SearchInput } from 'components/UI/SearchInput'
import { Toggle } from 'components/UI/Toggle'
import usePostHog from 'hooks/usePostHog'
import useProduct from 'hooks/useProduct'
import { POCKET_GUIDE_VOLUMES, learnTrackingVolume } from '../../../constants/pocketGuides'
import { LEARN_PROMPT_SETS, learnPrompts, type LearnPrompt } from '../learnPrompts'
import { useLearnSearchTracking } from '../learnTracking'

const ALL = 'all'
const COPIED_MS = 2000

const KIND: Record<LearnPrompt['resource'], { label: string; color: 'blue' | 'green' }> = {
    agent_teacher: { label: 'Teaches you', color: 'blue' },
    agent_example: { label: 'Ready to run', color: 'green' },
}

function CopyPromptButton({ prompt, onCopy }: { prompt: string; onCopy: () => void }): JSX.Element {
    const [copied, setCopied] = useState(false)
    const timer = useRef<ReturnType<typeof setTimeout>>()
    useEffect(() => () => clearTimeout(timer.current), [])

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(prompt)
        } catch {
            return
        }
        onCopy()
        setCopied(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), COPIED_MS)
    }

    return (
        <Button size="sm" icon={copied ? <IconCheck /> : <IconCopy />} onClick={copy}>
            <span aria-live="polite">{copied ? 'Copied' : 'Copy prompt'}</span>
        </Button>
    )
}

function PromptCard({ prompt, onCopy }: { prompt: LearnPrompt; onCopy: () => void }): JSX.Element {
    const [isOpen, setIsOpen] = useState(false)
    const kind = KIND[prompt.resource]
    return (
        <Card.Root padding="md" className="gap-2">
            <div className="flex items-start justify-between gap-3">
                <h4 className="m-0 text-base font-bold leading-snug">{prompt.title}</h4>
                <Badge color={kind.color} appearance="soft" className="mt-0.5 shrink-0">
                    {kind.label}
                </Badge>
            </div>
            <p
                className={`m-0 text-pretty text-sm leading-relaxed text-secondary ${
                    isOpen ? 'whitespace-pre-line' : 'line-clamp-3'
                }`}
            >
                {prompt.prompt}
            </p>
            <Card.StatusBar className="mt-2 justify-between">
                <Button
                    size="sm"
                    appearance="flat"
                    aria-expanded={isOpen}
                    iconEnd={<IconChevronDown className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />}
                    onClick={() => setIsOpen((open) => !open)}
                    className="-ml-2"
                >
                    {isOpen ? 'Show less' : 'Read all of it'}
                </Button>
                <CopyPromptButton prompt={prompt.prompt} onCopy={onCopy} />
            </Card.StatusBar>
        </Card.Root>
    )
}

/** Every Learn agent prompt in one place, grouped by product, with search and a product filter. */
export default function PromptLibrary(): JSX.Element {
    const posthog = usePostHog()
    const products = useProduct() as any[]
    const productIcon = (handle: string, className: string) => {
        const info = products.find((p) => p.handle === handle)
        return info?.Icon ? <info.Icon className={`${className} shrink-0 text-${info.color}`} /> : null
    }
    const [query, setQuery] = useState('')
    const [product, setProduct] = useState(ALL)

    const groups = useMemo(() => {
        const q = query.trim().toLowerCase()
        return LEARN_PROMPT_SETS.filter((set) => product === ALL || set.productHandle === product)
            .map((set) => ({
                set,
                volume:
                    POCKET_GUIDE_VOLUMES.find((v) => v.productHandle === set.productHandle)?.id ??
                    learnTrackingVolume(products.find((p) => p.handle === set.productHandle)),
                prompts: learnPrompts(set).filter(
                    ({ title, prompt }) => !q || `${set.productName} ${title} ${prompt}`.toLowerCase().includes(q)
                ),
            }))
            .filter((group) => group.prompts.length > 0)
    }, [query, product, products])
    useLearnSearchTracking(
        'prompt_library',
        query,
        groups.reduce((total, group) => total + group.prompts.length, 0)
    )
    const filterBy = (handle: string) => {
        // A click on the toggle that is already on calls this with the current product.
        if (handle === product) return
        setProduct(handle)
        posthog?.capture('learn_filter_changed', { surface: 'prompt_library', product: handle })
    }

    return (
        <section>
            <h2 className="m-0 text-xl font-bold">Prompts for your agent</h2>
            <p className="mb-0 mt-1 text-secondary">
                Prompts that teach you PostHog using your own code and data. Copy one into your coding agent.
            </p>
            <SearchInput
                value={query}
                onValueChange={setQuery}
                placeholder="Search prompts"
                aria-label="Search prompts"
                className="mt-5"
            />
            <div role="group" aria-label="Filter by product" className="mt-3 flex flex-wrap gap-1.5">
                <Toggle size="sm" appearance="outline" pressed={product === ALL} onPressedChange={() => filterBy(ALL)}>
                    All products
                </Toggle>
                {LEARN_PROMPT_SETS.map((set) => (
                    <Toggle
                        key={set.productHandle}
                        size="sm"
                        appearance="outline"
                        pressed={product === set.productHandle}
                        onPressedChange={(pressed) => filterBy(pressed ? set.productHandle : ALL)}
                    >
                        {productIcon(set.productHandle, 'size-4')}
                        {set.productName}
                    </Toggle>
                ))}
            </div>
            {groups.length === 0 && (
                <EmptyState.Root outlined className="mt-8">
                    <EmptyState.Title>No prompts match</EmptyState.Title>
                    <EmptyState.Description>Try another word, like "flags" or "cost".</EmptyState.Description>
                </EmptyState.Root>
            )}
            {groups.map(({ set, volume, prompts }) => (
                <div key={set.productHandle} className="mt-10">
                    <h3 className="m-0 flex items-center gap-2 text-lg font-bold leading-tight">
                        {productIcon(set.productHandle, 'size-5')}
                        {set.productName}
                        <span className="text-sm font-normal text-secondary">
                            {prompts.length} {prompts.length === 1 ? 'prompt' : 'prompts'}
                        </span>
                    </h3>
                    <div className="mt-3 grid grid-cols-1 items-start gap-3 @2xl:grid-cols-2">
                        {prompts.map((prompt) => (
                            <PromptCard
                                key={prompt.title}
                                prompt={prompt}
                                onCopy={() =>
                                    posthog?.capture('learn_prompt_copied', {
                                        volume,
                                        resource: prompt.resource,
                                        prompt_title: prompt.title,
                                        surface: 'prompt_library',
                                    })
                                }
                            />
                        ))}
                    </div>
                </div>
            ))}
        </section>
    )
}
