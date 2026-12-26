import React from 'react'
import { EmojiReactionBar, emojiMap } from 'components/EmojiReactions'
import { useForumReactions } from './hooks'

// Emoji reactions on a forum post, or on one of its replies when replyId is set. They replace upvotes: post reactions
// feed the Popular sort, and old upvotes became ⬆️ reactions. Only the forum offers ⬆️.
const forumEmojis = { upvote: '⬆️', ...emojiMap }

export default function Reactions({ questionId, replyId }: { questionId: number; replyId?: number }) {
    const { reactions, toggle } = useForumReactions(questionId)
    const list = (replyId ? reactions?.replies?.[replyId] : reactions?.post) ?? []
    return (
        <div className="flex items-center gap-1 flex-wrap">
            <EmojiReactionBar
                reactions={list}
                emojis={forumEmojis}
                onToggle={(emoji, remove) => toggle({ replyId, emoji, remove })}
            />
        </div>
    )
}
