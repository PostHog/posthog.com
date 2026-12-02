import assert from 'node:assert/strict'
import test from 'node:test'

import {
    createCopyController,
    formatPromptForClipboard,
    writeClipboardText,
    type CopyStatus,
} from './copyPromptState.ts'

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

const labelFor = (status: CopyStatus): string =>
    status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : 'Copy'

test('formatPromptForClipboard prepends the skill name only when a skill is provided', () => {
    assert.equal(
        formatPromptForClipboard('Check our bounce rate.', 'measuring-email-performance'),
        'Using the PostHog measuring-email-performance skill: Check our bounce rate.'
    )
    assert.equal(formatPromptForClipboard('Check our bounce rate.'), 'Check our bounce rate.')
})

test('copy shows Copied for two seconds and restarts the two-second timer on repeated clicks', async () => {
    const timers = createFakeTimers()
    let status: CopyStatus = 'idle'
    const written: string[] = []
    const controller = createCopyController({
        writeText: (text) =>
            writeClipboardText(text, {
                clipboard: {
                    writeText: async (value) => {
                        written.push(value)
                    },
                },
            }),
        onStatusChange: (s) => {
            status = s
        },
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer,
    })

    controller.copy('first')
    await flushMicrotasks()
    assert.deepEqual(written, ['first'])
    assert.equal(labelFor(status), 'Copied')

    timers.advance(1500)
    assert.equal(labelFor(status), 'Copied')

    controller.copy('second')
    await flushMicrotasks()

    timers.advance(1999)
    assert.equal(labelFor(status), 'Copied')

    timers.advance(1)
    assert.equal(labelFor(status), 'Copy')
})

test('copy shows Copy failed when navigator.clipboard is absent or writeText rejects, then resets after two seconds', async () => {
    const timers = createFakeTimers()
    let missingStatus: CopyStatus = 'idle'
    const missingApi = createCopyController({
        writeText: (text) => writeClipboardText(text, {}),
        onStatusChange: (s) => {
            missingStatus = s
        },
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer,
    })

    missingApi.copy('prompt')
    await flushMicrotasks()
    assert.equal(labelFor(missingStatus), 'Copy failed')
    timers.advance(1999)
    assert.equal(labelFor(missingStatus), 'Copy failed')
    timers.advance(1)
    assert.equal(labelFor(missingStatus), 'Copy')

    let rejectedStatus: CopyStatus = 'idle'
    const rejecting = createCopyController({
        writeText: (text) =>
            writeClipboardText(text, {
                clipboard: {
                    writeText: () => Promise.reject(new Error('denied')),
                },
            }),
        onStatusChange: (s) => {
            rejectedStatus = s
        },
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer,
    })

    rejecting.copy('prompt')
    await flushMicrotasks()
    assert.equal(labelFor(rejectedStatus), 'Copy failed')
    timers.advance(2000)
    assert.equal(labelFor(rejectedStatus), 'Copy')
})

test('overlapping writes ignore a stale failure after a newer success and respect the newer two-second timer', async () => {
    const timers = createFakeTimers()
    let status: CopyStatus = 'idle'
    const first = deferred<void>()
    const second = deferred<void>()
    const queue = [first.promise, second.promise]

    const controller = createCopyController({
        writeText: () => {
            const next = queue.shift()
            assert.ok(next)
            return next
        },
        onStatusChange: (s) => {
            status = s
        },
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer,
    })

    controller.copy('one')
    controller.copy('two')

    second.resolve()
    await flushMicrotasks()
    assert.equal(labelFor(status), 'Copied')

    timers.advance(1500)
    first.reject(new Error('stale failure'))
    await flushMicrotasks()
    assert.equal(labelFor(status), 'Copied')

    timers.advance(499)
    assert.equal(labelFor(status), 'Copied')

    timers.advance(1)
    assert.equal(labelFor(status), 'Copy')
})

test('dispose stops a pending write and a pending reset from changing the label', async () => {
    const timers = createFakeTimers()
    let status: CopyStatus = 'idle'
    const pending = deferred<void>()
    let calls = 0

    const controller = createCopyController({
        writeText: () => (++calls === 1 ? Promise.resolve() : pending.promise),
        onStatusChange: (s) => {
            status = s
        },
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer,
    })

    controller.copy('first')
    await flushMicrotasks()
    assert.equal(labelFor(status), 'Copied')

    controller.copy('second')
    controller.dispose()

    pending.reject(new Error('settles after dispose'))
    await flushMicrotasks()
    timers.advance(4000)
    assert.equal(labelFor(status), 'Copied')
})
