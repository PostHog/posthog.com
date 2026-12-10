import React, { useEffect, useRef, useState } from 'react'
import Modal from 'components/RadixUI/Modal'
import MediaControls from 'components/MediaControls'
import { durationSeconds, type VhsTape } from './tapes'

/**
 * PLACEHOLDER. The player for a tape that has no video yet: a modal with the title, an empty video area, and the
 * site's `MediaControls`. The controls run a timer, so they behave like a real player. Esc and Close dismiss it.
 * Replace it with Learn TV when the tape has a video.
 */
export default function PlaceholderPlayer({
    tape,
    open,
    onOpenChange,
}: {
    tape: VhsTape
    open: boolean
    onOpenChange: (open: boolean) => void
}): JSX.Element {
    const duration = durationSeconds(tape.duration)
    const [currentTime, setCurrentTime] = useState(0)
    const [isPlaying, setIsPlaying] = useState(false)
    const [volume, setVolume] = useState(100)
    const [isMuted, setIsMuted] = useState(false)
    const [playbackRate, setPlaybackRate] = useState(1)
    const screenRef = useRef<HTMLDivElement>(null)

    // Start from the beginning each time the player opens. Play starts it, so it plays after the click.
    useEffect(() => {
        setCurrentTime(0)
        setIsPlaying(open)
    }, [open])

    useEffect(() => {
        if (!isPlaying) return
        const timer = setInterval(() => {
            setCurrentTime((time) => {
                const next = Math.min(duration, time + 0.25 * playbackRate)
                if (next >= duration) setIsPlaying(false)
                return next
            })
        }, 250)
        return () => clearInterval(timer)
    }, [isPlaying, playbackRate, duration])

    return (
        <Modal open={open} onOpenChange={onOpenChange} title={tape.title} maxWidth={860}>
            <div className="@container bg-black">
                <div
                    ref={screenRef}
                    className="flex aspect-video items-center justify-center bg-navy p-6 text-center text-white"
                >
                    <p className="m-0 text-sm @md:text-base">
                        <span className="font-bold">Placeholder.</span> This video is not ready yet.
                    </p>
                </div>
                <MediaControls
                    currentTime={currentTime}
                    duration={duration}
                    isPlaying={isPlaying}
                    volume={volume}
                    isMuted={isMuted}
                    playbackRate={playbackRate}
                    onSeek={(time) => setCurrentTime(Math.max(0, Math.min(duration, time)))}
                    onTogglePlay={() => {
                        if (currentTime >= duration) setCurrentTime(0)
                        setIsPlaying((playing) => !playing)
                    }}
                    onToggleMute={() => setIsMuted((muted) => !muted)}
                    onVolumeChange={setVolume}
                    onPlaybackRateChange={setPlaybackRate}
                    onFullscreen={() => screenRef.current?.requestFullscreen?.()}
                />
            </div>
        </Modal>
    )
}
