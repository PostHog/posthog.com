import assert from 'node:assert/strict'
import test from 'node:test'

import {
    activeThreads,
    answerOfTheMonth,
    communityRepliesByReplier,
    helpedLine,
    humanReplies,
    isCommunityReply,
    isOutsideIntroductions,
    isStaff,
    isSubstantive,
    quoteOf,
    quotedReplyOf,
    rankedWeekReplies,
    repliesSince,
    thankYouList,
    threadUrl,
    topRepliers,
    trendingForYou,
} from './rules.ts'

const AI_ID = 999
const DAY_MS = 24 * 60 * 60 * 1000
const daysAgo = (days: number): string => new Date(Date.now() - days * DAY_MS).toISOString()
const LONG = 'This reply explains the fix in enough detail to count as a substantive answer for the forum rules here.'

type Attrs = Record<string, unknown>
const member = (id: number, attrs: Attrs = {}) => ({ id, attributes: { firstName: `Member${id}`, ...attrs } })
const staff = (id: number) => member(id, { teams: { data: [{ id: 1 }] } })
const reply = (id: number, profile: unknown, createdAt: string, body = 'Thanks!') => ({
    id,
    attributes: { createdAt, body, profile: { data: profile } },
})
const thread = (
    id: number,
    {
        author = member(100),
        replies = [] as unknown[],
        resolvedById = null as number | null,
        numReplies = replies.length,
        topic = 'general',
        activeAt = daysAgo(1),
        subject = `Thread ${id}`,
    } = {}
) =>
    ({
        id,
        attributes: {
            subject,
            permalink: `thread-${id}`,
            body: '',
            profile: { data: author },
            replies: { data: replies },
            resolvedBy: { data: resolvedById === null ? null : { id: resolvedById } },
            numReplies,
            forumTopic: { data: { attributes: { slug: topic } } },
            activeAt,
        },
    } as any)

test('isStaff: a team or a start date makes a profile staff', () => {
    assert.equal(isStaff({ teams: { data: [{}] } }), true)
    assert.equal(isStaff({ startDate: '2024-01-01' }), true)
    assert.equal(isStaff({ teams: { data: [] }, startDate: null }), false)
    assert.equal(isStaff({}), false)
})

test('threadUrl links to the thread by permalink', () => {
    assert.equal(threadUrl(thread(7)), '/forum/p/thread-7')
})

test('quoteOf strips markdown and mention ids, collapses whitespace, and cuts long text at a word', () => {
    assert.equal(quoteOf('**Hi** @max/28378,\n\n  see [the docs](/docs).'), 'Hi @max, see the docs.')
    const long = 'word '.repeat(100)
    const quote = quoteOf(long)
    assert.ok(quote.endsWith('…'))
    assert.ok(quote.length <= 221, `quote is ${quote.length} characters`)
    assert.ok(!quote.slice(0, -1).endsWith(' '))
})

test('humanReplies flattens replies newest first and leaves out PostHog AI and replies with no profile', () => {
    const posts = [
        thread(1, { replies: [reply(11, member(1), daysAgo(3)), reply(12, member(AI_ID), daysAgo(1))] }),
        thread(2, { replies: [reply(21, null, daysAgo(1)), reply(22, member(2), daysAgo(2))] }),
    ]
    const replies = humanReplies(posts, AI_ID)
    assert.deepEqual(
        replies.map(({ replyId }) => replyId),
        [22, 11]
    )
    assert.equal(replies[0].post.id, 2)
})

test('isCommunityReply leaves out staff and the thread author', () => {
    const author = member(100)
    const [byMember, byStaff, byAuthor] = humanReplies(
        [
            thread(1, {
                author,
                replies: [
                    reply(1, member(1), daysAgo(1)),
                    reply(2, staff(2), daysAgo(2)),
                    reply(3, author, daysAgo(3)),
                ],
            }),
        ],
        AI_ID
    )
    assert.equal(isCommunityReply(byMember), true)
    assert.equal(isCommunityReply(byStaff), false)
    assert.equal(isCommunityReply(byAuthor), false)
})

test('isSubstantive needs 80 characters after quoteOf', () => {
    const [short, long] = humanReplies(
        [
            thread(1, {
                replies: [
                    reply(1, member(1), daysAgo(1), 'x'.repeat(79)),
                    reply(2, member(1), daysAgo(2), 'x'.repeat(80)),
                ],
            }),
        ],
        AI_ID
    )
    assert.equal(isSubstantive(short), false)
    assert.equal(isSubstantive(long), true)
})

test('isOutsideIntroductions leaves out #introductions', () => {
    const [inIntros] = humanReplies(
        [thread(1, { topic: 'introductions', replies: [reply(1, member(1), daysAgo(1))] })],
        AI_ID
    )
    const [elsewhere] = humanReplies([thread(2, { replies: [reply(2, member(1), daysAgo(1))] })], AI_ID)
    assert.equal(isOutsideIntroductions(inIntros), false)
    assert.equal(isOutsideIntroductions(elsewhere), true)
})

test('repliesSince keeps replies at or after the time', () => {
    const replies = humanReplies(
        [thread(1, { replies: [reply(1, member(1), daysAgo(2)), reply(2, member(1), daysAgo(9))] })],
        AI_ID
    )
    assert.deepEqual(
        repliesSince(replies, daysAgo(7)).map(({ replyId }) => replyId),
        [1]
    )
})

test('rankedWeekReplies keeps community replies, or all replies when there are none', () => {
    const author = member(100)
    const mixed = humanReplies(
        [thread(1, { author, replies: [reply(1, member(1), daysAgo(1)), reply(2, staff(2), daysAgo(1))] })],
        AI_ID
    )
    assert.deepEqual(
        rankedWeekReplies(mixed).map(({ replyId }) => replyId),
        [1]
    )
    const staffOnly = humanReplies([thread(2, { author, replies: [reply(3, staff(2), daysAgo(1))] })], AI_ID)
    assert.deepEqual(
        rankedWeekReplies(staffOnly).map(({ replyId }) => replyId),
        [3]
    )
})

test('activeThreads puts the thread with the most replies first, and quotedReplyOf prefers a substantive reply', () => {
    const replies = humanReplies(
        [
            thread(1, { replies: [reply(1, member(1), daysAgo(1))] }),
            thread(2, {
                replies: [
                    reply(2, member(1), daysAgo(1)),
                    reply(3, member(2), daysAgo(2), LONG),
                    reply(4, member(3), daysAgo(3)),
                ],
            }),
        ],
        AI_ID
    )
    const threads = activeThreads(replies)
    assert.deepEqual(
        threads.map(({ post }) => post.id),
        [2, 1]
    )
    assert.equal(quotedReplyOf(threads[0]).replyId, 3)
    assert.equal(quotedReplyOf(threads[1]).replyId, 1)
})

test('answerOfTheMonth prefers a resolving reply, then a substantive one, then the busier thread', () => {
    const me = member(1)
    const resolving = humanReplies(
        [
            thread(1, { replies: [reply(1, me, daysAgo(1), LONG)], numReplies: 9 }),
            thread(2, { replies: [reply(2, me, daysAgo(2), 'Short fix')], resolvedById: 2 }),
        ],
        AI_ID
    )
    assert.equal(answerOfTheMonth(resolving).replyId, 2)

    const substantive = humanReplies(
        [
            thread(3, { replies: [reply(3, me, daysAgo(1), 'Short')], numReplies: 9 }),
            thread(4, { replies: [reply(4, me, daysAgo(2), LONG)], numReplies: 1 }),
        ],
        AI_ID
    )
    assert.equal(answerOfTheMonth(substantive).replyId, 4)

    const busier = humanReplies(
        [
            thread(5, { replies: [reply(5, me, daysAgo(1), LONG)], numReplies: 2 }),
            thread(6, { replies: [reply(6, me, daysAgo(2), LONG)], numReplies: 5 }),
        ],
        AI_ID
    )
    assert.equal(answerOfTheMonth(busier).replyId, 6)
})

test('communityRepliesByReplier and topRepliers rank members by community replies, top 3', () => {
    const replies = humanReplies(
        [
            thread(1, {
                replies: [
                    reply(1, member(1), daysAgo(1)),
                    reply(2, member(2), daysAgo(1)),
                    reply(3, member(2), daysAgo(2)),
                    reply(4, member(3), daysAgo(1)),
                    reply(5, member(3), daysAgo(2)),
                    reply(6, member(3), daysAgo(3)),
                    reply(7, member(4), daysAgo(4)),
                    reply(8, staff(5), daysAgo(1)),
                    reply(9, staff(5), daysAgo(2)),
                    reply(10, staff(5), daysAgo(3)),
                    reply(11, staff(5), daysAgo(4)),
                ],
            }),
        ],
        AI_ID
    )
    assert.equal(communityRepliesByReplier(replies).length, 4)
    assert.deepEqual(
        topRepliers(replies).map(({ replier, replies: own }) => [replier.id, own.length]),
        [
            [3, 3],
            [2, 2],
            [1, 1],
        ]
    )
})

test('thankYouList thanks substantive community replies outside #introductions, newest first, up to 4', () => {
    const replies = humanReplies(
        [
            thread(1, {
                author: member(100),
                replies: [reply(1, member(1), daysAgo(5), LONG), reply(2, member(2), daysAgo(1), 'ok')],
            }),
            thread(2, {
                author: member(101, { firstName: '' }),
                replies: [reply(3, member(1), daysAgo(2), LONG)],
                resolvedById: 3,
            }),
            thread(3, { topic: 'introductions', replies: [reply(4, member(3), daysAgo(1), LONG)] }),
            thread(4, { replies: [reply(5, staff(4), daysAgo(1), LONG)] }),
        ],
        AI_ID
    )
    const thanks = thankYouList(replies)
    assert.equal(thanks.length, 1)
    assert.equal(thanks[0].replier.id, 1)
    assert.equal(thanks[0].quotedReply.replyId, 3)
    assert.equal(thanks[0].isAnswer, true)
    assert.deepEqual(thanks[0].helpedNames, ['Member100', 'a member'])

    const shortOnly = humanReplies([thread(5, { replies: [reply(6, member(6), daysAgo(1), 'ok')] })], AI_ID)
    assert.equal(thankYouList(shortOnly).length, 1, 'with no substantive reply, short replies still count')

    const many = humanReplies(
        [thread(6, { replies: [1, 2, 3, 4, 5, 6].map((id) => reply(id, member(id), daysAgo(id), LONG)) })],
        AI_ID
    )
    assert.deepEqual(
        thankYouList(many).map(({ replier }) => replier.id),
        [1, 2, 3, 4]
    )
})

test('helpedLine names up to two members', () => {
    assert.equal(helpedLine(['Ann']), 'Ann')
    assert.equal(helpedLine(['Ann', 'Bo']), 'Ann and Bo')
    assert.equal(helpedLine(['Ann', 'Bo', 'Cy', 'Di']), 'Ann, Bo, and 2 more')
})

test('trendingForYou lists guide threads first, then busy threads, leaving out hidden threads', () => {
    const guide = { volume: { title: 'Product analytics' }, forumTag: 'product-analytics' } as any
    const tagged = new Set([1, 4])
    const hasGuideTag = (post: { id: number }, forumTag: string) =>
        forumTag === 'product-analytics' && tagged.has(post.id)
    const posts = [
        thread(1, { activeAt: daysAgo(2), replies: [reply(1, member(1), daysAgo(2))] }),
        thread(2, { replies: [reply(2, member(1), daysAgo(1)), reply(3, member(2), daysAgo(1))] }),
        thread(3, { replies: [reply(4, member(1), daysAgo(1))] }),
        thread(4, { activeAt: daysAgo(20), replies: [reply(5, member(1), daysAgo(20))] }),
        thread(5, { replies: [reply(6, member(1), daysAgo(1))] }),
    ]
    const replies = humanReplies(posts, AI_ID)
    const picks = trendingForYou(posts, replies, [guide], new Set([5]), hasGuideTag)
    assert.deepEqual(
        picks.map(({ post, reason }) => [post.id, reason]),
        [
            [1, 'Product analytics'],
            [2, 'Builders are talking'],
            [3, 'Builders are talking'],
        ]
    )
    assert.equal(picks[1].replies.length, 2)
})

test('quoteOf takes a shorter length, still strips mention ids, and cuts at a word', () => {
    const body = '@ann/42 ' + 'word '.repeat(60)
    const quote = quoteOf(body, 140)
    assert.ok(quote.startsWith('@ann word'))
    assert.ok(quote.endsWith('…'))
    assert.ok(quote.length <= 141, `quote is ${quote.length} characters`)
    assert.equal(quoteOf(body), quoteOf(body, 220))
})
