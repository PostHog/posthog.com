import assert from 'node:assert/strict'
import test from 'node:test'

import { COPIED_RESET_MS, createCopyController, formatPromptForClipboard, type CopyStatus } from './copyPromptState.ts'

function createFakeTimers() {
    let nextId = 1
    let now = 0
    const pending = new Map<number, { due: number; fn: () => void }>()

    return {
        setTimer(fn: () => void, ms: number): ReturnType<typeof setTimeout> {
            const id = nextId++
            pending.set(id, { due: now + ms, fn })
            return id as unknown as ReturnType<typeof setTimeout>
        },
        clearTimer(id: ReturnType<typeof setTimeout>): void {
            pending.delete(id as unknown as number)
        },
        advance(ms: number): void {
            now += ms
            for (const [id, entry] of [...pending.entries()]) {
                if (entry.due <= now) {
                    pending.delete(id)
                    entry.fn()
                }
            }
        },
    }
}

function deferred<T>() {
    let resolve!: (value: T) => void
    let reject!: (reason?: unknown) => void
    const promise = new Promise<T>((res, rej) => {
        resolve = res
        reject = rej
    })
    return { promise, resolve, reject }
}

const flushMicrotasks = () => new Promise((r) => setImmediate(r))

test('formatPromptForClipboard prepends the skill name only when a skill is provided', () => {
    assert.equal(
        formatPromptForClipboard('Check our bounce rate.', 'measuring-email-performance'),
        'Using the PostHog measuring-email-performance skill: Check our bounce rate.'
    )
    assert.equal(formatPromptForClipboard('Check our bounce rate.'), 'Check our bounce rate.')
})

test('copy resets status to idle after COPIED_RESET_MS and restarts the timer on repeated clicks', async () => {
    const timers = createFakeTimers()
    const statuses: CopyStatus[] = []
    const written: string[] = []
    const controller = createCopyController({
        writeText: async (text) => {
            written.push(text)
        },
        onStatusChange: (s) => statuses.push(s),
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer,
    })

    controller.copy('first')
    await flushMicrotasks()
    assert.deepEqual(written, ['first'])
    assert.equal(statuses.at(-1), 'copied')

    timers.advance(COPIED_RESET_MS - 500)
    controller.copy('second')
    await flushMicrotasks()

    timers.advance(600)
    assert.equal(statuses.at(-1), 'copied')

    timers.advance(COPIED_RESET_MS)
    assert.equal(statuses.at(-1), 'idle')
})

test('copy reports failed when Clipboard API is unavailable or writeText rejects', async () => {
    const timers = createFakeTimers()
    const statuses: CopyStatus[] = []
    const missingApi = createCopyController({
        writeText: undefined,
        onStatusChange: (s) => statuses.push(s),
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer,
    })

    missingApi.copy('prompt')
    assert.equal(statuses.at(-1), 'failed')
    timers.advance(COPIED_RESET_MS)
    assert.equal(statuses.at(-1), 'idle')

    const rejecting = createCopyController({
        writeText: () => Promise.reject(new Error('denied')),
        onStatusChange: (s) => statuses.push(s),
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer,
    })

    rejecting.copy('prompt')
    await flushMicrotasks()
    assert.equal(statuses.at(-1), 'failed')
    timers.advance(COPIED_RESET_MS)
    assert.equal(statuses.at(-1), 'idle')
})

test('overlapping writes ignore a stale failure after a newer success and respect the newer timer', async () => {
    const timers = createFakeTimers()
    const statuses: CopyStatus[] = []
    const first = deferred<void>()
    const second = deferred<void>()
    const queue = [first.promise, second.promise]

    const controller = createCopyController({
        writeText: () => {
            const next = queue.shift()
            assert.ok(next)
            return next
        },
        onStatusChange: (s) => statuses.push(s),
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer,
    })

    controller.copy('one')
    controller.copy('two')

    second.resolve()
    await flushMicrotasks()
    assert.equal(statuses.at(-1), 'copied')

    first.reject(new Error('stale failure'))
    await flushMicrotasks()
    assert.equal(statuses.at(-1), 'copied')

    timers.advance(COPIED_RESET_MS - 1)
    assert.equal(statuses.at(-1), 'copied')

    timers.advance(1)
    assert.equal(statuses.at(-1), 'idle')
})

test('dispose cancels an active reset timer and ignores in-flight clipboard resolutions', async () => {
    const timers = createFakeTimers()
    const activeStatuses: CopyStatus[] = []
    const settled = createCopyController({
        writeText: async () => undefined,
        onStatusChange: (s) => activeStatuses.push(s),
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer,
    })

    settled.copy('one')
    await flushMicrotasks()
    assert.deepEqual(activeStatuses, ['copied'])

    settled.dispose()
    timers.advance(COPIED_RESET_MS * 2)
    assert.deepEqual(activeStatuses, ['copied'])

    const inFlightStatuses: CopyStatus[] = []
    const inFlight = deferred<void>()
    const pending = createCopyController({
        writeText: () => inFlight.promise,
        onStatusChange: (s) => inFlightStatuses.push(s),
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer,
    })

    pending.copy('two')
    pending.dispose()
    inFlight.resolve()
    await flushMicrotasks()
    timers.advance(COPIED_RESET_MS * 2)

    assert.deepEqual(inFlightStatuses, [])
})
