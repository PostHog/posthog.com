import React, { useEffect, useMemo, useState } from 'react'
import { Combobox } from 'components/UI/Combobox'
import { Spinner } from 'components/UI/Spinner'
import { useUser } from 'hooks/useUser'

// Emoji name to image URL, from src/api/slack-emojis.ts.
export type SlackEmojiIndex = Record<string, string>

// The list has thousands of emojis. Render only the best matches.
const MAX_RESULTS = 50

let emojiRequest: Promise<SlackEmojiIndex> | null = null

// The list is for moderators only, so it comes from an authenticated function, not from the build.
function loadSlackEmojis(getJwt: () => Promise<string | null>): Promise<SlackEmojiIndex> {
    if (!emojiRequest) {
        emojiRequest = (async () => {
            const jwt = await getJwt()
            if (!jwt) throw new Error('Sign in as a moderator to load Slack emojis')
            const res = await fetch('/api/slack-emojis', { headers: { Authorization: `Bearer ${jwt}` } })
            if (!res.ok) throw new Error(`Failed to load Slack emojis (${res.status})`)
            return res.json()
        })()
        // Let the next caller try again.
        emojiRequest.catch(() => {
            emojiRequest = null
        })
    }
    return emojiRequest
}

// Loads the list once per session, and only after `enabled` is true. Keeps it after `enabled` goes back to false.
export function useSlackEmojis(enabled: boolean): { emojis: SlackEmojiIndex | null; failed: boolean } {
    const { getJwt } = useUser()
    const [emojis, setEmojis] = useState<SlackEmojiIndex | null>(null)
    const [failed, setFailed] = useState(false)
    useEffect(() => {
        if (!enabled || emojis) return
        let active = true
        setFailed(false)
        loadSlackEmojis(getJwt)
            .then((loaded) => active && setEmojis(loaded))
            .catch((err) => {
                console.error(err)
                if (active) setFailed(true)
            })
        return () => {
            active = false
        }
    }, [enabled, emojis])
    return { emojis, failed }
}

// Names that start with the query come first, then names that contain it. Colons are ignored, so ":tada:" works.
function findEmojis(names: string[], query: string): string[] {
    const q = query.replace(/:/g, '').trim().toLowerCase()
    if (!q) return names.slice(0, MAX_RESULTS)
    const startsWith: string[] = []
    const contains: string[] = []
    for (const name of names) {
        if (name.startsWith(q)) {
            startsWith.push(name)
            if (startsWith.length === MAX_RESULTS) break
        } else if (contains.length < MAX_RESULTS && name.includes(q)) {
            contains.push(name)
        }
    }
    return [...startsWith, ...contains].slice(0, MAX_RESULTS)
}

const EmojiImage = ({ url, className }: { url?: string; className: string }) =>
    url ? (
        <img src={url} alt="" loading="lazy" decoding="async" className={`shrink-0 object-contain ${className}`} />
    ) : (
        <span aria-hidden className={`shrink-0 ${className}`} />
    )

export default function EmojiPicker({
    emojis,
    failed,
    value,
    onChange,
}: {
    emojis: SlackEmojiIndex | null
    failed: boolean
    value: string[]
    onChange: (value: string[]) => void
}): JSX.Element {
    const [query, setQuery] = useState('')
    const names = useMemo(() => Object.keys(emojis || {}), [emojis])
    const matches = useMemo(() => findEmojis(names, query), [names, query])

    return (
        <Combobox.Root
            items={matches}
            filter={null}
            multiple
            value={value}
            onValueChange={(next: string[]) => onChange(next)}
            inputValue={query}
            onInputValueChange={setQuery}
        >
            <Combobox.InputGroup>
                <Combobox.Chips>
                    {value.map((name) => (
                        <Combobox.Chip key={name} aria-label={`:${name}:`}>
                            {emojis?.[name] && <EmojiImage url={emojis[name]} className="size-4" />}
                            {name}
                            <Combobox.ChipRemove aria-label={`Remove :${name}:`} />
                        </Combobox.Chip>
                    ))}
                    <Combobox.Input
                        aria-label="Custom emojis"
                        placeholder={value.length > 0 ? '' : 'Search Slack emojis'}
                    />
                </Combobox.Chips>
                <Combobox.Clear aria-label="Remove all emojis" />
            </Combobox.InputGroup>
            <Combobox.Popup>
                {failed ? (
                    <Combobox.Status className="leading-snug">
                        Could not load the Slack emojis. Close edit mode and try again.
                    </Combobox.Status>
                ) : !emojis ? (
                    <Combobox.Status>
                        <Spinner size="sm" />
                        Loading emojis
                    </Combobox.Status>
                ) : (
                    <Combobox.Empty>No emojis match</Combobox.Empty>
                )}
                <Combobox.List>
                    {(name: string) => (
                        <Combobox.Item key={name} value={name}>
                            <EmojiImage url={emojis?.[name]} className="inline-block size-5 mr-2 align-middle" />
                            {`:${name}:`}
                        </Combobox.Item>
                    )}
                </Combobox.List>
            </Combobox.Popup>
        </Combobox.Root>
    )
}
