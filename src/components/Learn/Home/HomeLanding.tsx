import React, { useCallback, useEffect, useRef, useState } from 'react'
import LearnShow, { LearnShowHandle } from './Show'
import HeroTv from './Show/HeroTv'
import WaysIn from './WaysIn'
import Corkboard from './Corkboard'
import ThankYou from './Helpers'

/** Fades a section in as it scrolls into view, once. See `.learn-reveal` in `Show/show.css`. */
function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }): JSX.Element {
    const ref = useRef<HTMLDivElement>(null)
    const [shown, setShown] = useState(false)
    useEffect(() => {
        const node = ref.current
        if (!node || typeof IntersectionObserver === 'undefined') {
            setShown(true)
            return
        }
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setShown(true)
                    observer.disconnect()
                }
            },
            { threshold: 0.15 }
        )
        observer.observe(node)
        return () => observer.disconnect()
    }, [])
    return (
        <div ref={ref} className={`learn-reveal ${shown ? 'is-revealed' : ''} ${className}`}>
            {children}
        </div>
    )
}

/**
 * The Learn home at `/learn`: the hero with the TV, then the four ways into Learn's content (Read, Watch, Prompt,
 * Play), then the Learn with friends corkboard. Pressing play on the TV plays the Learn sting. See the README.
 */
export default function HomeLanding(): JSX.Element {
    // While the sting plays, the show's TV stands in for the hero's, then lands back on it.
    const [showing, setShowing] = useState(false)
    const heroTvRef = useRef<HTMLDivElement>(null)
    const showRef = useRef<LearnShowHandle>(null)
    const play = useCallback(() => showRef.current?.play(), [])
    const warm = useCallback(() => showRef.current?.warm(), [])
    const onStart = useCallback(() => setShowing(true), [])
    const onLanded = useCallback(() => setShowing(false), [])
    // When the TV lands, keyboard focus goes back to play, unless the reader has moved it somewhere else.
    const playRef = useRef<HTMLButtonElement>(null)
    const wasShowing = useRef(false)
    useEffect(() => {
        if (showing) {
            wasShowing.current = true
            return
        }
        if (!wasShowing.current) return
        wasShowing.current = false
        if (!document.activeElement || document.activeElement === document.body) {
            playRef.current?.focus({ preventScroll: true })
        }
    }, [showing])

    return (
        <div className="flex flex-col gap-14 pb-16">
            <LearnShow ref={showRef} onStart={onStart} onLanded={onLanded} landingRef={heroTvRef} />

            {/* The hero TV stays out of the easing sections: the show measures it to start from and land on it. */}
            <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
                {/* Side by side with the TV, the text drops 24px (half its top padding) to center on the TV body, below the antennas. */}
                <Reveal className="flex min-w-[280px] flex-1 flex-col gap-3 @2xl:pt-12">
                    <h1 className="m-0 text-3xl font-bold leading-tight @xl:text-4xl">
                        Learn to {/* The same highlight as the homepage headline (`Home/HeroCopy`). */}
                        <span className="rounded-md bg-blue/10 px-1 text-blue dark:bg-blue/20">build better</span>{' '}
                        products
                    </h1>
                    <p className="m-0 max-w-md text-[17px] text-secondary">
                        Lessons on product engineering and a community to build with.
                    </p>
                </Reveal>
                <div ref={heroTvRef} className="mx-auto shrink-0">
                    <HeroTv width={340} hidden={showing} onPlay={play} onWarm={warm} playRef={playRef} />
                </div>
            </div>

            <div className="flex flex-col gap-14 @3xl:gap-0">
                <Reveal>
                    <WaysIn />
                </Reveal>

                {/* Learn with friends: the community, on a corkboard. */}
                <section aria-label="Learn with friends" className="relative z-10">
                    <Corkboard />
                </section>
            </div>

            {/* Thank you: community members who helped others, under the board, a little closer than other sections. */}
            <Reveal className="-mt-6">
                <ThankYou />
            </Reveal>
        </div>
    )
}
