import React, { useMemo, useState } from 'react'
import { navigate } from 'gatsby'
import Link from 'components/Link'
import { OSInput } from 'components/OSForm'
import { getDarkClassForLogo } from '../../constants/logos'
import { useInstallGuides, type InstallGuide } from './Integrate'

const CATEGORIES = {
    Web: [
        'js',
        'react',
        'next-js',
        'vue-js',
        'nuxt-js',
        'angular',
        'svelte',
        'astro',
        'remix',
        'react-router',
        'gatsby',
        'docusaurus',
    ],
    'Mobile and games': ['ios', 'android', 'react-native', 'flutter', 'kmp', 'unity', 'roblox'],
    Server: [
        'node',
        'python',
        'django',
        'flask',
        'ruby',
        'ruby-on-rails',
        'php',
        'laravel-php',
        'laravel-rs',
        'go',
        'java',
        'rust',
        'elixir',
        'phoenix',
        'dotnet',
    ],
    'No-code and integrations': [
        'wordpress',
        'webflow',
        'shopify',
        'woocommerce',
        'framer',
        'bubble',
        'google-tag-manager',
        'segment',
        'rudderstack',
        'retool',
        'slack',
        'discord',
        'github',
    ],
}
type Category = keyof typeof CATEGORIES
const ALL = 'All'

const slugOf = (url: string): string => url.replace(/\/$/, '').split('/').pop() || ''
const categoryOf = (guide: InstallGuide): Category | undefined =>
    (Object.keys(CATEGORIES) as Category[]).find((category) => CATEGORIES[category].includes(slugOf(guide.url)))
// Web first, then the order each category lists its guides in, so the most common stacks lead.
const rank = (guide: InstallGuide): number => {
    const category = categoryOf(guide)
    const categories = Object.keys(CATEGORIES) as Category[]
    return category ? categories.indexOf(category) * 100 + CATEGORIES[category].indexOf(slugOf(guide.url)) : 1000
}

function Logo({ image }: { image?: string }): JSX.Element {
    return image ? (
        <img className={`size-6 shrink-0 object-contain ${getDarkClassForLogo(image)}`} src={image} alt="" />
    ) : (
        <span className="size-6 shrink-0" />
    )
}

// The manual install options in one place: a search that drops down the matching guides, and every library and
// framework guide as tiles that the category chips filter.
export default function InstallPicker(): JSX.Element {
    const { sdks, frameworks } = useInstallGuides()
    const guides = useMemo(() => {
        const byUrl = new Map<string, InstallGuide>()
        ;[...sdks, ...frameworks].forEach((guide) => byUrl.has(guide.url) || byUrl.set(guide.url, guide))
        return [...byUrl.values()].sort((a, b) => rank(a) - rank(b) || a.label.localeCompare(b.label))
    }, [sdks, frameworks])
    const [category, setCategory] = useState<Category | typeof ALL>(ALL)
    const [query, setQuery] = useState('')
    const [highlighted, setHighlighted] = useState(0)

    const matches = query.trim()
        ? guides.filter((guide) => guide.label.toLowerCase().includes(query.trim().toLowerCase()))
        : []
    const shown = category === ALL ? guides : guides.filter((guide) => categoryOf(guide) === category)

    const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            const step = event.key === 'ArrowDown' ? 1 : -1
            setHighlighted((index) => (index + step + matches.length) % Math.max(matches.length, 1))
        } else if (event.key === 'Enter' && matches[highlighted]) {
            event.preventDefault()
            navigate(matches[highlighted].url)
        } else if (event.key === 'Escape') {
            setQuery('')
        }
    }

    return (
        <div className="not-prose">
            <div className="relative">
                <OSInput
                    type="text"
                    label="Search languages and frameworks"
                    showLabel={false}
                    placeholder={`Search ${guides.length} languages and frameworks`}
                    value={query}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                        setQuery(event.target.value)
                        setHighlighted(0)
                    }}
                    onKeyDown={onKeyDown}
                    onClear={() => setQuery('')}
                    showClearButton
                    width="full"
                    name="install-guide-search"
                    autoComplete="off"
                    role="combobox"
                    aria-expanded={query.trim() !== ''}
                    aria-controls="install-guide-matches"
                />
                {query.trim() && (
                    <ul
                        id="install-guide-matches"
                        role="listbox"
                        className="absolute z-20 mt-1 max-h-72 w-full list-none overflow-y-auto rounded-md border border-primary bg-primary p-1 shadow-lg"
                    >
                        {matches.length === 0 ? (
                            <li className="px-3 py-2 text-sm text-secondary">
                                No guide matches. Try the JS snippet or the API below.
                            </li>
                        ) : (
                            matches.map((guide, index) => (
                                <li key={guide.url} role="option" aria-selected={index === highlighted}>
                                    <Link
                                        to={guide.url}
                                        onMouseEnter={() => setHighlighted(index)}
                                        className={`flex items-center gap-3 rounded px-3 py-2 !text-primary ${
                                            index === highlighted ? 'bg-accent' : ''
                                        }`}
                                    >
                                        <Logo image={guide.image} />
                                        <span className="font-semibold">{guide.label}</span>
                                    </Link>
                                </li>
                            ))
                        )}
                    </ul>
                )}
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
                {[ALL, ...Object.keys(CATEGORIES)].map((name) => (
                    <button
                        key={name}
                        type="button"
                        aria-pressed={category === name}
                        onClick={() => setCategory(name as Category | typeof ALL)}
                        className={`rounded-full border border-primary px-3 py-1 text-sm font-semibold ${
                            category === name
                                ? 'bg-black text-white dark:bg-white dark:text-black'
                                : 'text-secondary hover:bg-accent'
                        }`}
                    >
                        {name}
                    </button>
                ))}
            </div>

            <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-2 p-0 @sm:grid-cols-2 @xl:grid-cols-3">
                {shown.map((guide) => (
                    <li key={guide.url}>
                        <Link
                            to={guide.url}
                            className="flex items-center gap-3 rounded-md border border-primary bg-primary px-3 py-2.5 font-semibold !text-primary hover:bg-accent"
                        >
                            <Logo image={guide.image} />
                            <span className="truncate">{guide.label}</span>
                        </Link>
                    </li>
                ))}
            </ul>

            <p className="m-0 mt-4 text-[15px]">
                No library for your stack? Add the <Link to="/docs/libraries/js">JS snippet</Link> to your site, or send
                events with the <Link to="/docs/api">API</Link>.
            </p>
        </div>
    )
}
