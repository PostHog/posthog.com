import React from 'react'
import { WindowOg } from './window'

type ForumOgProps = {
    title: string
}

const textSecondary = '#4D4F46'

// Long titles overflow the card at this size, so cut them at a word.
const MAX_TITLE_LENGTH = 110

export const truncateTitle = (title: string) => {
    const trimmed = title.trim()
    if (trimmed.length <= MAX_TITLE_LENGTH) return trimmed
    const cut = trimmed.slice(0, MAX_TITLE_LENGTH)
    return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : MAX_TITLE_LENGTH)}…`
}

// Link preview for a forum post: the post title and the detective hog.
export const ForumOg = ({ title }: ForumOgProps) => (
    <WindowOg>
        <div style={{ display: 'flex', flexDirection: 'column', width: 700, height: '100%' }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: textSecondary }}>Community forum</div>
            <div style={{ marginTop: 14, width: 700, fontSize: 56, fontWeight: 800, lineHeight: '54px' }}>
                {truncateTitle(title)}
            </div>
        </div>
        <img
            src="detective-hog"
            width={340}
            height={340}
            style={{ position: 'absolute', right: 12, bottom: 12, objectFit: 'contain' }}
        />
    </WindowOg>
)
