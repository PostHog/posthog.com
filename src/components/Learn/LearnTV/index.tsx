import React, { useEffect, useMemo, useRef, useState } from 'react'
import MediaPlayer, { type MediaPlayerHandle } from 'components/MediaPlayer'
import OSButton from 'components/OSButton'
import usePostHog from 'hooks/usePostHog'
import Transcript from './Transcript'
import { activeLineIds, useWistiaCaptions, wistiaCaptionsUrl } from './wistiaCaptions'
import type { LearnVideo } from './videos'
import { addVideoPosition, newVideoWatch } from './videoTracking'

/**
 * The Learn TV window body: the Wistia video in `MediaPlayer` with its Wistia captions, the video details with Up next,
 * and a transcript built from the same captions. AppWindow's toolbar shows "Learn TV".
 */
export default function LearnTV({ video }: { video: LearnVideo }): JSX.Element {
    const posthog = usePostHog()
    const player = useRef<MediaPlayerHandle>(null)
    const [currentTime, setCurrentTime] = useState(0)
    const { lines, failed } = useWistiaCaptions(video.wistiaId)
    const activeIds = useMemo(() => activeLineIds(lines, currentTime), [lines, currentTime])
    const watch = useRef(newVideoWatch())
    useEffect(() => {
        watch.current = newVideoWatch()
    }, [video.slug])

    const trackPosition = (seconds: number, duration: number, playing: boolean) => {
        setCurrentTime(seconds)
        for (const percent of addVideoPosition(watch.current, seconds, duration, playing)) {
            posthog?.capture('learn_video_progress', { resource: 'video', option: video.slug, percent })
        }
    }

    return (
        <div className="@container w-full h-full flex flex-col min-h-1" data-app="LearnTV">
            {/* The video title is not shown, but screen readers still get a heading for the window. */}
            <h1 className="sr-only">{video.title}</h1>
            {/* The primary scheme, so bg-primary and bg-accent are the panel (#FDFDF8) and chrome (#E5E7E0) neutrals of the
                Learn TV design. Without it, the window's tertiary scheme makes the player chrome a darker grey. */}
            <div data-scheme="primary" className="flex flex-col bg-primary">
                <section aria-label={`Video: ${video.title}`}>
                    <MediaPlayer
                        ref={player}
                        videoId={video.wistiaId}
                        source="wistia"
                        borderRadius={false}
                        captions
                        onTimeUpdate={trackPosition}
                    />
                </section>
                {/* Details and transcript, from the Learn TV design */}
                <div className="font-rounded bg-primary px-4 pt-5 pb-6 @2xl:px-6 grid gap-6 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-start">
                    <div className="min-w-0">
                        <p className="m-0 text-xs font-bold text-secondary">{video.series}</p>
                        <p className="m-0 mt-1.5 text-[15px] leading-6 text-secondary">{video.description}</p>
                        {video.next && (
                            <div className="mt-4 rounded-md border border-primary bg-light dark:bg-dark overflow-hidden">
                                <p className="m-0 px-3 py-2 text-xs font-bold text-secondary bg-accent border-b border-primary">
                                    Up next in the series
                                </p>
                                <div className="flex items-center gap-3 px-3 py-2.5">
                                    <p className="m-0 flex-1 min-w-0 text-[15px] font-bold text-primary">
                                        {video.next.title}
                                    </p>
                                    {video.next.url ? (
                                        <OSButton asLink to={video.next.url} variant="primary" size="sm">
                                            Play next
                                        </OSButton>
                                    ) : (
                                        <OSButton variant="primary" size="sm" disabled>
                                            Coming soon
                                        </OSButton>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    <Transcript
                        lines={lines}
                        activeIds={activeIds}
                        playFrom={(seconds) => {
                            posthog?.capture('learn_video_transcript_used', {
                                resource: 'video',
                                option: video.slug,
                                action: 'seek',
                            })
                            player.current?.playFrom(seconds)
                        }}
                        onCaptionsDownload={() =>
                            posthog?.capture('learn_video_transcript_used', {
                                resource: 'video',
                                option: video.slug,
                                action: 'captions_download',
                            })
                        }
                        captionsUrl={wistiaCaptionsUrl(video.wistiaId)}
                        failed={failed}
                    />
                </div>
            </div>
        </div>
    )
}
