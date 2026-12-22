import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { EMPTY_WORLD, OPEN_ROAD, lastOf, send } from './simulation.ts'
import type { Frame, Road, SendRequest, World } from './simulation.ts'
import { TASKS, worldBefore, requestFor } from './tasks.ts'
import type { Setup } from './tasks.ts'

const B17 = { to: 'edgar@example.com', key: 'booking-confirmation-B17', booking: 'B17' }

const outcome = (world: World, request: SendRequest = B17, road: Partial<Road> = {}): Frame => {
    const last = lastOf(send(world, request, { ...OPEN_ROAD, ...road }))
    assert.ok(last)
    return last
}
const copiesFor = ({ world }: Frame): number => world.log.filter(({ folder }) => folder).length

describe('the email simulation', () => {
    test('gives the same error for a lost request and a lost answer, but only one of them reaches Edgar', () => {
        const requestLost = outcome(EMPTY_WORLD, B17, { connection: 'request-lost' })
        const answerLost = outcome(EMPTY_WORLD, B17, { connection: 'answer-lost' })
        assert.deepEqual(requestLost.answer, { code: 'network_error' })
        assert.deepEqual(answerLost.answer, { code: 'network_error' })
        assert.equal(copiesFor(requestLost), 0)
        assert.equal(copiesFor(answerLost), 1)
    })

    test('leaves Edgar with one copy after a retry with the same key, whatever got lost', () => {
        for (const connection of ['request-lost', 'answer-lost'] as const) {
            const { world } = outcome(EMPTY_WORLD, B17, { connection })
            const retry = outcome(world)
            assert.equal(retry.answer?.id, 'msg_1')
            assert.equal(copiesFor(retry), 1)
        }
    })

    test('sends a second copy after a retry with a new key', () => {
        const { world } = outcome(EMPTY_WORLD, B17, { connection: 'answer-lost' })
        assert.equal(copiesFor(outcome(world, { ...B17, key: 'booking-confirmation-B17-2' })), 2)
    })

    test('refuses a known key for a different booking', () => {
        const { world } = outcome(EMPTY_WORLD)
        const reused = outcome(world, { ...B17, booking: 'B18' })
        assert.deepEqual(reused.answer, { code: 'idempotency_key_reused' })
        assert.equal(copiesFor(reused), 1)
    })

    test('stops sending to an address after a hard bounce, but not after a soft one', () => {
        const wrongAddress = { ...B17, to: 'edgra@example.com' }
        const hard = outcome(EMPTY_WORLD, wrongAddress)
        assert.equal(hard.answer?.id, 'msg_1')
        assert.deepEqual(outcome(hard.world, { ...wrongAddress, key: 'another' }).answer, {
            code: 'recipient_suppressed',
        })

        const soft = outcome(EMPTY_WORLD, B17, { mailbox: 'full' })
        assert.equal(copiesFor(outcome(soft.world)), 0)
        assert.equal(copiesFor(outcome(soft.world, { ...B17, key: 'another' })), 1)
    })

    test('asks for a new address after a hard bounce, and only for a new key after a soft one', () => {
        const wrongAddress = { ...B17, to: 'edgra@example.com' }
        assert.match(outcome(outcome(EMPTY_WORLD, wrongAddress).world, wrongAddress).text, /Correct the address/)
        const retry = outcome(outcome(EMPTY_WORLD, B17, { mailbox: 'full' }).world)
        assert.match(retry.text, /new key/)
        assert.doesNotMatch(retry.text, /address/)
    })

    test('sends an email without a key every time, and never mentions a key', () => {
        const withoutKey = { to: B17.to, booking: B17.booking }
        const { world } = outcome(EMPTY_WORLD, withoutKey)
        assert.equal(copiesFor(outcome(world, withoutKey)), 2)
        for (const { text } of send(EMPTY_WORLD, withoutKey, OPEN_ROAD)) assert.doesNotMatch(text, /key/)
    })

    test('says so when the answer about a bounced email gets lost', () => {
        const { world } = outcome(EMPTY_WORLD, B17, { mailbox: 'full' })
        const retry = outcome(world, B17, { connection: 'answer-lost' })
        assert.deepEqual(retry.answer, { code: 'network_error' })
        assert.match(retry.text, /answer gets lost/)
    })

    test('delivers an email after the provider was busy', () => {
        assert.equal(copiesFor(outcome(EMPTY_WORLD, B17, { provider: 'busy' })), 1)
    })
})

describe('the playground tasks', () => {
    const run = (world: World, { code, road }: Setup): Frame => outcome(world, requestFor(code, world), road)

    for (const task of TASKS) {
        test(`"Show me" solves "${task.title}"`, () => {
            assert.ok(task.isSolvedBy(run(worldBefore(task), task.solution)))
        })
    }

    for (const task of TASKS.slice(1)) {
        test(`"${task.title}" needs a change before the run`, () => {
            assert.ok(!task.isSolvedBy(run(worldBefore(task), task.start)))
        })
    }

    test('losing the answer is all it takes to solve the second task', () => {
        const { start, isSolvedBy } = TASKS[1]
        assert.ok(
            isSolvedBy(run(worldBefore(TASKS[1]), { ...start, road: { ...start.road, connection: 'answer-lost' } }))
        )
    })

    test('another booking does not solve a task about the beach house or the lake house', () => {
        const others: [number, Partial<Setup['code']>][] = [
            [1, { booking: 'B19' }],
            [2, { booking: 'B17' }],
            [3, { booking: 'B17' }],
            [3, { booking: 'B17', key: 'guest' }],
            [4, { booking: 'B18', key: 'time' }],
        ]
        for (const [index, change] of others) {
            const task = TASKS[index]
            const { code, road } = task.solution
            const last = run(worldBefore(task), { code: { ...code, ...change }, road })
            assert.ok(!task.isSolvedBy(last), `task ${index + 1} with ${JSON.stringify(change)}`)
        }
    })
})
