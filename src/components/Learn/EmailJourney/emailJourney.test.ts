import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { EMPTY_WORLD, OPEN_ROAD, lastOf, send } from './simulation.ts'
import type { Frame, Road, World } from './simulation.ts'
import { FIRST_CODE, TASKS, framesBefore, requestFor } from './tasks.ts'
import type { Setup } from './tasks.ts'

const B17 = { to: 'edgar@example.com', key: 'booking-confirmation-B17', booking: 'B17' }

const outcome = (world: World, request = B17, road: Partial<Road> = {}): Frame => {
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

    test('delivers an email after the provider was busy', () => {
        assert.equal(copiesFor(outcome(EMPTY_WORLD, B17, { provider: 'busy' })), 1)
    })
})

describe('the playground tasks', () => {
    const runAfter = (frames: Frame[], { code, road }: Setup): Frame => {
        const world = lastOf(frames)?.world ?? EMPTY_WORLD
        return outcome(world, requestFor(code, world), road)
    }

    for (const task of TASKS) {
        test(`"${task.title}" starts unsolved, and "Show me" solves it`, () => {
            const start = framesBefore(task)
            const last = lastOf(start)
            assert.ok(!last || !task.isSolvedBy(last))
            assert.ok(task.isSolvedBy(runAfter(start, task.solution)))
        })
    }

    test('losing the answer is all it takes to solve the second task', () => {
        const task = TASKS[1]
        const { code, road } = task.start
        assert.ok(task.isSolvedBy(runAfter(framesBefore(task), { code, road: { ...road, connection: 'answer-lost' } })))
    })

    test('a retry of a bounced email does not solve the third task', () => {
        const setup: Setup = { code: FIRST_CODE, road: { ...OPEN_ROAD, mailbox: 'full' } }
        const bounced = runAfter([], setup)
        const retry = runAfter([bounced], { ...setup, road: OPEN_ROAD })
        assert.equal(retry.answer?.replayed, true)
        assert.ok(!TASKS[2].isSolvedBy(retry))
    })

    test('an old duplicate does not solve the fourth task for a new booking', () => {
        const twice = framesBefore(TASKS[4])
        const next = runAfter(twice, { code: { ...FIRST_CODE, booking: 'B19' }, road: OPEN_ROAD })
        assert.ok(!TASKS[3].isSolvedBy(next))
    })
})
