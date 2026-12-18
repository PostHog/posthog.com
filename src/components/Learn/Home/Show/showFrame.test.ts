import assert from 'node:assert/strict'
import test from 'node:test'

import {
    EJECTED,
    END_MS,
    PULLED_BACK,
    PUSH_MS,
    REVEAL_AT,
    SCREEN,
    TV_ART,
    VIDEO_END,
    VIDEO_MS,
    VIDEO_START,
    frameTime,
    showEndAt,
    showFrame,
    videoEndAt,
} from './showFrame.ts'

const W = 1280
const H = 800
const room = { r: 213, g: 218, b: 203 }
const target = { x: 300, y: -200, width: 280 }

const parse = (transform: string) => {
    const m = transform.match(/translate\(([-\d.]+)px, ([-\d.]+)px\) rotate\(([-\d.]+)deg\) scale\(([-\d.]+)\)/)
    return { x: Number(m?.[1]), y: Number(m?.[2]), rotate: Number(m?.[3]), scale: Number(m?.[4]) }
}

test('it starts exactly on the hero TV, with the page showing and the tape out', () => {
    const frame = showFrame(0, W, H, target, room)
    const tv = parse(frame.tv.transform)
    assert.ok(Math.abs(tv.x - target.x) < 0.01 && Math.abs(tv.y - target.y) < 0.01)
    assert.ok(Math.abs(tv.scale * frame.tv.width - target.width) < 0.1)
    assert.match(frame.stageBackground, /, 0\.000\)$/)
    assert.equal(frame.eject, 1)
    assert.equal(frame.flap.rotateX, -90)
})

test('the tape loads in as the camera pushes in, then the door shuts', () => {
    const mid = showFrame(PUSH_MS * 0.35, W, H, target, room)
    assert.ok(mid.eject > 0 && mid.eject < 1, 'the tape is not sliding in')
    assert.equal(mid.flap.rotateX, -90)
    const loaded = showFrame(PUSH_MS * 0.9, W, H, target, room)
    assert.equal(loaded.eject, 0)
    assert.equal(Math.abs(loaded.flap.rotateX), 0)
    // In one direction only: no bounce.
    let last = 1
    for (let ms = 0; ms <= PUSH_MS; ms += 25) {
        const eject = showFrame(ms, W, H, target, room).eject
        assert.ok(eject <= last, `the tape comes back out at ${ms}ms`)
        last = eject
    }
})

test('the camera pushes in until the screen fills the window, then the tape is back in', () => {
    const frame = showFrame(PUSH_MS, W, H, target, room)
    const tv = parse(frame.tv.transform)
    const screenW = SCREEN.width * frame.tv.width * tv.scale
    const screenH = SCREEN.height * ((frame.tv.width * TV_ART.height) / TV_ART.width) * tv.scale
    assert.ok(screenW >= W && screenH >= H, 'the screen does not fill the window')
    assert.equal(frame.video.opacity, 0)
    assert.equal(frame.eject, 0)
    // On the way in, the screen grows steadily: no overshoot.
    let last = 0
    for (let ms = 0; ms <= PUSH_MS; ms += 50) {
        const scale = parse(showFrame(ms, W, H, target, room).tv.transform).scale
        assert.ok(scale >= last, `the camera backs off at ${ms}ms`)
        last = scale
    }
})

test('the video plays full window', () => {
    const frame = showFrame(VIDEO_START + VIDEO_MS / 2, W, H, target, room)
    assert.equal(frame.video.opacity, 1)
    assert.equal(frame.video.progress, 0.5)
    assert.equal(frame.revealed, false)
})

test('after the video, the camera pulls back to the whole TV, in the page colour', () => {
    const frame = showFrame(PULLED_BACK, W, H, target, room)
    assert.deepEqual(parse(frame.tv.transform), { x: 0, y: 0, rotate: 0, scale: 1 })
    assert.equal(frame.video.opacity, 0)
    assert.equal(frame.stageBackground, 'rgba(213, 218, 203, 1.000)')
    assert.equal(frame.skip.opacity, 0)
})

test('then the door swings in and the tape ejects', () => {
    assert.ok(showFrame(VIDEO_END, W, H, target, room).eject === 0)
    const frame = showFrame(EJECTED, W, H, target, room)
    assert.equal(frame.eject, 1)
    assert.equal(frame.flap.rotateX, -90)
    assert.equal(frame.revealed, false)
})

test('then the TV lands exactly on its spot in the hero, and the room clears to the page', () => {
    const end = showFrame(END_MS, W, H, target, room)
    const tv = parse(end.tv.transform)
    assert.equal(end.revealed, true)
    assert.equal(end.done, true)
    assert.ok(Math.abs(tv.x - target.x) < 0.01 && Math.abs(tv.y - target.y) < 0.01)
    assert.ok(Math.abs(tv.scale * end.tv.width - target.width) < 0.1)
    assert.equal(tv.rotate, 0)
    assert.equal(end.shadow, 1)
    assert.match(end.stageBackground, /, 0\.000\)$/)
    assert.equal(showFrame((REVEAL_AT + END_MS) / 2, W, H, target, room).done, false)
})

test('on the way, it leans into the move and arcs up a little', () => {
    const mid = parse(showFrame(REVEAL_AT + 250, W, H, target, room).tv.transform)
    assert.ok(mid.rotate > 1, 'the TV doesn’t lean')
})

test('the TV lands softly: it slows to a stop with no overshoot', () => {
    // The screen's centre is what the camera follows: it moves one way only, and stops gently.
    const xs = []
    for (let ms = REVEAL_AT; ms <= END_MS; ms += 50) {
        const frame = showFrame(ms, W, H, target, room)
        const tv = parse(frame.tv.transform)
        xs.push(tv.x + (SCREEN.left + SCREEN.width / 2 - 0.5) * frame.tv.width * tv.scale)
    }
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] >= xs[i - 1] - 0.01, `the screen moves back at step ${i}`)
    const lastStep = xs[xs.length - 1] - xs[xs.length - 2]
    const midStep = xs[Math.floor(xs.length / 2)] - xs[Math.floor(xs.length / 2) - 1]
    assert.ok(lastStep < midStep / 5, 'the TV is still moving fast when it lands')
})

test('with nowhere to land, the show ends when the page shows', () => {
    assert.equal(showFrame(REVEAL_AT, W, H).done, true)
})

test('frameTime leaves a show with a VIDEO_MS video as it is', () => {
    for (const t of [0, PUSH_MS, VIDEO_START, VIDEO_START + 1000, VIDEO_END, PULLED_BACK, END_MS]) {
        assert.equal(frameTime(t, VIDEO_MS), t)
    }
    assert.equal(videoEndAt(VIDEO_MS), VIDEO_END)
    assert.equal(showEndAt(VIDEO_MS), END_MS)
})

test('frameTime runs a longer video at its own pace, and keeps the moves around it', () => {
    const videoMs = 74900
    // Before the video: the same push-in and static
    assert.equal(frameTime(PUSH_MS, videoMs), PUSH_MS)
    assert.equal(frameTime(VIDEO_START, videoMs), VIDEO_START)
    // Halfway through the video is halfway through the video part of the show
    assert.equal(frameTime(VIDEO_START + videoMs / 2, videoMs), VIDEO_START + VIDEO_MS / 2)
    // When the video ends, the pull-back starts, and the show ends when the TV lands
    assert.equal(frameTime(videoEndAt(videoMs), videoMs), VIDEO_END)
    assert.equal(frameTime(showEndAt(videoMs), videoMs), END_MS)
    assert.equal(showFrame(frameTime(showEndAt(videoMs), videoMs), W, H, { x: 0, y: 0, width: 300 }, room).done, true)
    assert.equal(
        showFrame(frameTime(videoEndAt(videoMs) - 1, videoMs), W, H, { x: 0, y: 0, width: 300 }, room).done,
        false
    )
})
