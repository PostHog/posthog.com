/**
 * The Learn sting, frame by frame. It starts when someone presses play on the hero's TV: the camera pushes into the
 * TV's screen until the static fills the window, then the sting plays, full window. When it ends, the camera pulls
 * back to show the whole TV, the "How to PostHog" tape ejects from the slot, and the TV glides back to its spot in
 * the hero. `showFrame` turns the time since the show started into
 * the styles of every moving part, so the component only renders what it returns. It is a pure function: the
 * same time and stage size always give the same frame.
 *
 * Motion rules (see the README): rigid things (the TV, the tape, the flap) never squash, stretch, or bounce.
 * Everything eases out, and the TV lands softly.
 */

/** The camera pushes from the hero's TV into its screen, in ms. */
export const PUSH_MS = 900
/** Static, full window, before the video starts, in ms. */
export const STATIC_MS = 300
/**
 * The first video (the Learn sting, in `STINGS` in index.tsx), in ms: its own length. The show is laid out for a
 * video of this length; `frameTime` fits other lengths to it.
 */
export const VIDEO_MS = 11950
/** The camera pulls back from the screen to the whole TV, in ms. */
export const PULL_BACK_MS = 1200
/** The tape ejects, in ms. */
export const EJECT_MS = 800
/** A beat with the tape out, before the TV moves, in ms. */
export const HOLD_MS = 300
/** The TV moves to its spot in the hero, in ms: quick and confident. */
export const LAND_MS = 800

export const VIDEO_START = PUSH_MS + STATIC_MS
export const VIDEO_END = VIDEO_START + VIDEO_MS
export const PULLED_BACK = VIDEO_END + PULL_BACK_MS
export const EJECTED = PULLED_BACK + EJECT_MS
/** The page shows and the TV starts for the hero. */
export const REVEAL_AT = EJECTED + HOLD_MS
export const END_MS = REVEAL_AT + LAND_MS

/** When a video of `videoMs` ends, in ms since the show started. */
export const videoEndAt = (videoMs: number): number => VIDEO_START + videoMs
/** When a show with a video of `videoMs` ends, in ms since the show started. */
export const showEndAt = (videoMs: number): number => END_MS - VIDEO_MS + videoMs

/**
 * The time `showFrame` expects, for a show whose video is `videoMs` long. `showFrame` is laid out for a video of
 * `VIDEO_MS`, so this runs the video part at the video's own pace and shifts everything after it. The camera moves
 * before and after the video do not change.
 */
export function frameTime(elapsed: number, videoMs: number): number {
    if (elapsed <= VIDEO_START) return elapsed
    if (elapsed < videoEndAt(videoMs)) return VIDEO_START + ((elapsed - VIDEO_START) * VIDEO_MS) / videoMs
    return elapsed - videoMs + VIDEO_MS
}

/** Art sizes, in source pixels. The proportions place the screen and the slot. */
export const TV_ART = { width: 964, height: 804 }

/** Where the screen and the slot sit on the TV art, as fractions of its width and height. */
export const SCREEN = { left: 0.255, top: 0.397, width: 0.353, height: 0.314 }
export const SLOT = { left: 0.263, top: 0.794, width: 0.328, height: 0.053 }

export interface RGB {
    r: number
    g: number
    b: number
}

/** The room around the TV when there's no page colour to match. */
const DEFAULT_ROOM: RGB = { r: 244, g: 244, b: 239 }

/** Where the TV lands: its centre, as an offset from the stage's centre, and its width, in px. */
export interface LandingTarget {
    x: number
    y: number
    width: number
}

const clamp = (v: number): number => Math.max(0, Math.min(1, v))
/** 0 → 1 as `t` goes from `a` to `b`. */
const seg = (t: number, a: number, b: number): number => clamp((t - a) / (b - a))
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
const easeOutQuad = (t: number): number => 1 - (1 - t) * (1 - t)
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3)
/** Smootherstep: leaves gently and arrives gently. */
const smooth = (t: number): number => t * t * t * (t * (6 * t - 15) + 10)

/** CSS-style cubic-bezier easing with control points (x1, y1) and (x2, y2). */
const cubicBezier = (x1: number, y1: number, x2: number, y2: number) => {
    const bez = (a: number, b: number, u: number) => 3 * a * u * (1 - u) * (1 - u) + 3 * b * u * u * (1 - u) + u * u * u
    return (x: number): number => {
        if (x <= 0 || x >= 1) return clamp(x)
        let lo = 0
        let hi = 1
        for (let i = 0; i < 30; i++) {
            const mid = (lo + hi) / 2
            if (bez(x1, x2, mid) < x) lo = mid
            else hi = mid
        }
        return bez(y1, y2, (lo + hi) / 2)
    }
}
/** The landing: off quickly, then a long glide to a stop, like a window settling into place. */
const landEase = cubicBezier(0.3, 0, 0.1, 1)

export interface ShowFrame {
    /** The page shows, and the TV heads for the hero. */
    revealed: boolean
    /** The TV has landed: the show is over. */
    done: boolean
    /** Stage background: the page dims as the camera pushes in, turns light as it pulls back, then clears. */
    stageBackground: string
    tv: { width: number; height: number; transform: string }
    /** The soft shadow the TV sets down on as it lands, 0 → 1. */
    shadow: number
    /** The full-window video. It fades back to the static on the screen as the camera pulls back. */
    video: { opacity: number; progress: number }
    flap: { rotateX: number; brightness: number; fontSize: number }
    /** How far the tape has ejected, 0 → 1. */
    eject: number
    /** "Skip" shows until the video ends. */
    skip: { opacity: number }
}

/**
 * The frame at `elapsed` ms into the show, for a stage `width` × `height` px. `target` is where the TV lands, and
 * `room` the page's background, which the room around the TV turns into as the camera pulls back.
 */
export function showFrame(
    elapsed: number,
    width: number,
    height: number,
    target?: LandingTarget,
    room: RGB = DEFAULT_ROOM
): ShowFrame {
    const vw = Math.max(1, width)
    const vh = Math.max(1, height)
    const t = Math.max(0, elapsed)

    const tvW = Math.round(Math.min(vw * 0.5, (vh * 0.62 * TV_ART.width) / TV_ART.height, 720))
    const tvH = (tvW * TV_ART.height) / TV_ART.width

    // The screen's centre, as an offset from the TV's centre at scale 1.
    const scx = (SCREEN.left + SCREEN.width / 2 - 0.5) * tvW
    const scy = (SCREEN.top + SCREEN.height / 2 - 0.5) * tvH
    // Close up: the screen fills the window.
    const closeScale = Math.max(vw / (SCREEN.width * tvW), vh / (SCREEN.height * tvH)) * 1.03

    // Each move travels the screen's centre in a straight line and changes the scale evenly in log space, so
    // a pull-back reads as one camera move. Smootherstep leaves gently and arrives softly, with no overshoot.
    const move = (
        from: { x: number; y: number; scale: number },
        to: { x: number; y: number; scale: number },
        k: number
    ) => {
        const scale = Math.exp(lerp(Math.log(from.scale), Math.log(to.scale), k))
        const screenX = lerp(from.x + scx * from.scale, to.x + scx * to.scale, k)
        const screenY = lerp(from.y + scy * from.scale, to.y + scy * to.scale, k)
        return { x: screenX - scx * scale, y: screenY - scy * scale, scale }
    }
    const close = { x: -scx * closeScale, y: -scy * closeScale, scale: closeScale }
    const centred = { x: 0, y: 0, scale: 1 }
    // It starts where the hero's TV is, and pushes into the screen. Without a spot in the hero, it starts close up.
    const hero = target ? { x: target.x, y: target.y, scale: target.width / tvW } : close
    let tv = {
        ...(t < PUSH_MS
            ? move(hero, close, smooth(seg(t, 0, PUSH_MS)))
            : move(close, centred, smooth(seg(t, VIDEO_END, PULLED_BACK)))),
        rotate: 0,
    }
    // The landing: quick off the mark, then a glide to a stop, on a slight arc. The TV leans a little into the
    // move and straightens as it arrives, and its shadow comes in as it's set down.
    const landT = target ? seg(t, REVEAL_AT, END_MS) : 0
    let shadow = 0
    if (target && landT > 0) {
        const k = landEase(landT)
        const to = { x: target.x, y: target.y, scale: target.width / tvW }
        const at = move(centred, to, k)
        const distance = Math.hypot(to.x, to.y)
        const arc = distance * 0.08 * 4 * k * (1 - k)
        const lean = (to.x >= 0 ? 1 : -1) * 5 * Math.sin(Math.PI * k) * (1 - k)
        tv = { x: at.x, y: at.y - arc, scale: at.scale, rotate: lean }
        shadow = easeOutQuad(seg(landT, 0.45, 1))
    }

    // The room: the page dims as the camera pushes in, turns light once it pulls back, then clears to the page.
    const dim = target ? easeOutQuad(seg(t, 0, PUSH_MS)) : 1
    const light = easeOutQuad(seg(t, VIDEO_END, PULLED_BACK))
    const clear = target ? easeOutQuad(seg(t, REVEAL_AT, REVEAL_AT + LAND_MS * 0.6)) : 0
    const stageBackground = `rgba(${Math.round(lerp(26, room.r, light))}, ${Math.round(
        lerp(27, room.g, light)
    )}, ${Math.round(lerp(22, room.b, light))}, ${(t < VIDEO_END ? dim : 1 - clear).toFixed(3)})`

    const videoIn = easeOutQuad(seg(t, VIDEO_START - 150, VIDEO_START + 150))

    // The tape loads in as the camera pushes in: it slides into the slot, then the door swings shut behind it.
    // After the sting, the door swings up inside the TV, out of sight, and the tape slides out again.
    const pushing = t < PUSH_MS
    const loaded = smooth(seg(t, 0, PUSH_MS * 0.7))
    const open = pushing
        ? 1 - easeOutQuad(seg(t, PUSH_MS * 0.7, PUSH_MS * 0.85))
        : easeOutQuad(seg(t, PULLED_BACK, PULLED_BACK + 200))
    const flapDeg = -90 * open

    const revealed = t >= REVEAL_AT
    return {
        revealed,
        done: t >= (target ? END_MS : REVEAL_AT),
        stageBackground,
        tv: {
            width: tvW,
            height: tvH,
            transform: `translate(-50%, -50%) translate(${tv.x.toFixed(2)}px, ${tv.y.toFixed(
                2
            )}px) rotate(${tv.rotate.toFixed(3)}deg) scale(${tv.scale.toFixed(4)})`,
        },
        shadow,
        video: {
            opacity: videoIn * (1 - easeOutQuad(seg(t, VIDEO_END, VIDEO_END + PULL_BACK_MS * 0.3))),
            progress: seg(t, VIDEO_START, VIDEO_END),
        },
        flap: {
            rotateX: flapDeg,
            brightness: 1 - 0.75 * Math.min(1, Math.abs(flapDeg) / 90),
            // Not rounded: the hero TV computes the same size, so the lettering matches when the TV lands.
            fontSize: tvH * SLOT.height * 0.45,
        },
        eject: pushing ? 1 - loaded : easeOutCubic(seg(t, PULLED_BACK + 120, EJECTED)),
        skip: { opacity: t >= VIDEO_END ? 0 : clamp(t / 800) * 0.75 },
    }
}
