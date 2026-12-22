import React, { useEffect, useState } from 'react'
import { useUser } from 'hooks/useUser'
import { useApp } from '../../context/App'
import { addRoadmapEmojiReaction, fetchRoadmapReactions, EmojiReaction } from 'hooks/useRoadmaps'
import { Popover } from 'components/RadixUI/Popover'
import { IconEmojiAdd } from '@posthog/icons'

export const emojiMap: Record<string, string> = {
    hedgehog: '🦔',
    'raised-hands': '🙌',
    clap: '👏',
    'thumbs-up': '👍',
    'pinched-fingers': '🤌',
    'rock-on': '🤘',
    'nail-polish': '💅',
    surprised: '😮',
    exhale: '😮‍💨',
    shaking: '🫨',
    'mind-blown': '🤯',
    laugh: '😂',
    grin: '😁',
    cool: '😎',
    'heart-eyes': '😍',
    cowboy: '🤠',
    chef: '👨‍🍳',
    robot: '🤖',
    wizard: '🧙',
    sparkles: '✨',
    rocket: '🚀',
    eyes: '👀',
    hundred: '💯',
    fire: '🔥',
    heart: '❤️',
    'blue-heart': '💙',
    boom: '💥',
    check: '✅',
    plus: '➕',
    party: '🎉',
    'hot-pepper': '🌶️',
    brain: '🧠',
    ship: '🚢',
    zap: '⚡️',
    ribbon: '🎀',
    beers: '🍻',
    champagne: '🍾',
    dancer: '💃',
    'disco-ball': '🪩',
    target: '🎯',
    siren: '🚨',
    unicorn: '🦄',
    dinosaur: '🦖',
    rainbow: '🌈',
    bouquet: '💐',
    flag: '🏁',
    toolbox: '🧰',
    camera: '📷',
    graph: '📈',
}

// The reaction pills and the emoji picker. The caller loads the reactions and saves a toggle, so roadmap items and
// forum posts share this UI. onToggle gets the emoji and whether the user is removing their reaction.
export const EmojiReactionBar = ({
    reactions,
    onToggle,
}: {
    reactions: EmojiReaction[]
    onToggle: (emoji: string, remove: boolean) => Promise<unknown>
}) => {
    const { user } = useUser()
    const { openSignIn } = useApp()
    const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false)

    const userHasReacted = (emoji: string) =>
        reactions
            .find((reaction) => reaction.emoji === emoji)
            ?.profiles?.some((profile) => profile.id === user?.profile?.id) ?? false

    const handleEmojiSelect = async (emoji: string) => {
        setIsEmojiPickerOpen(false)
        if (!user) return openSignIn()
        try {
            await onToggle(emoji, userHasReacted(emoji))
        } catch (error) {
            console.error('Failed to update emoji reaction:', error)
        }
    }

    return (
        <>
            {reactions.map((reaction) => {
                const reacted = userHasReacted(reaction.emoji)
                return (
                    <button
                        key={reaction.emoji}
                        onClick={() => handleEmojiSelect(reaction.emoji)}
                        aria-pressed={reacted}
                        title={reaction.profiles
                            ?.map((profile) => [profile.firstName, profile.lastName].filter(Boolean).join(' '))
                            .filter(Boolean)
                            .join(', ')}
                        className={`rounded-lg px-2 flex flex-row items-center gap-x-1 hover:cursor-pointer border ${
                            reacted
                                ? 'border-orange bg-orange/20 dark:bg-orange-dark/20 dark:border-orange-dark'
                                : 'bg-accent/30 hover:bg-accent/50 border-transparent hover:border-primary'
                        }`}
                    >
                        <span className="text-lg">{emojiMap[reaction.emoji]}</span>
                        <span className={`text-xs ${reacted ? 'font-semibold text-orange-dark dark:text-white' : ''}`}>
                            {(reaction.profiles?.length ?? 0).toLocaleString()}
                        </span>
                    </button>
                )
            })}
            <Popover
                trigger={
                    <button
                        aria-label="Add reaction"
                        className="bg-accent/30 rounded-lg px-3 py-1 flex flex-row items-center gap-x-1 hover:cursor-pointer hover:bg-accent/50 border border-transparent hover:border-primary mr-2"
                    >
                        <IconEmojiAdd className="w-4 h-4" />
                    </button>
                }
                contentClassName="border border-primary px-1 py-1"
                dataScheme="secondary"
                open={isEmojiPickerOpen}
                onOpenChange={setIsEmojiPickerOpen}
                side="top"
            >
                <div className="grid grid-cols-7 gap-1 px-2 max-h-[160px] overflow-y-auto scrollbar-hide">
                    {Object.keys(emojiMap).map((emojiKey) => (
                        <button
                            key={emojiKey}
                            onClick={() => handleEmojiSelect(emojiKey)}
                            className="text-xl hover:bg-accent/50 rounded transition-colors py-1 px-1.5"
                            title={emojiKey}
                        >
                            {emojiMap[emojiKey]}
                        </button>
                    ))}
                </div>
            </Popover>
        </>
    )
}

export const ChangelogEmojiReactions = ({ roadmapId }: { roadmapId: number | string }) => {
    const { getJwt } = useUser()
    const [reactions, setReactions] = useState<EmojiReaction[]>([])

    useEffect(() => {
        fetchRoadmapReactions(roadmapId).then(setReactions)
    }, [roadmapId])

    const toggleReaction = async (emoji: string, remove: boolean) => {
        const jwt = await getJwt()
        if (!jwt) throw new Error('No JWT token available')
        await addRoadmapEmojiReaction({
            roadmapId: typeof roadmapId === 'string' ? parseInt(roadmapId) : roadmapId,
            emoji,
            remove,
            jwt,
        })
        setReactions(await fetchRoadmapReactions(roadmapId))
    }

    return <EmojiReactionBar reactions={reactions} onToggle={toggleReaction} />
}

export default ChangelogEmojiReactions
