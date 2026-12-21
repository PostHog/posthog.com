# Learn TV

The Learn video window. Each video opens in its own Learn TV modal window, the same as the `/demo` video. A product hub's Videos page and the hub overview link to it with `VideoCard`. On `/learn/videos`, its tape on the shelf links to it.

The video plays from Wistia in the site's `MediaPlayer`. Its captions and the transcript come from the captions uploaded to the same Wistia media, so the repo has no video or caption files.

## Files

| File | Contents |
| --- | --- |
| `index.tsx` | `LearnTV`: the Learn TV window body. A visually hidden `h1` with the video title, `MediaPlayer` with captions, the details with Up next, and the transcript |
| `Transcript.tsx` | The transcript list. Each line is a button that plays from that line |
| `wistiaCaptions.ts` | `useWistiaCaptions` loads and parses a Wistia media's English WebVTT captions. Also `wistiaCaptionsUrl`, `parseVtt`, and `activeLineIds` |
| `videoTracking.ts` | `addVideoPosition`: the watched seconds and the progress milestones of one watch. See [Analytics](#analytics) |
| `LearnTVPage.tsx` | `LearnTVPage`: the page for one video, by `slug`. It sets the SEO tags and the window title ("Learn TV") |
| `videos.ts` | `LEARN_VIDEOS`, the list of videos, and the `learnVideoUrl` and `learnVideoBySlug` helpers |
| `VideoLibrary.tsx` | The `/learn/videos` section: "Video lessons", a product filter, and a shelf of VHS tapes for each series. See [Videos page](#videos-page) |
| `tapes.ts` | `TAPE_SERIES`, the series and their tapes on `/learn/videos`, and `TAPE_COLORS`, the label colours |
| `VhsTape.tsx` | `VhsSpine`, a tape standing spine out, in the Hoglitos style. It matches "Learn / VHS tape spine" in the Learn platform Figma file |
| `tapeShelf.css` | The shelf motion: a spine lifts 14 px when you point at it, a card slides open in 200 ms, and the last spine leans 1.5°. Off with reduced motion |
| `VideoCard.tsx` | A poster card that opens the Learn TV window. Product hub pages and hub overviews use it. Pass `to` to link somewhere else |

## Videos page

`/learn/videos` shows "Video lessons", the product filter, and the video count. Under them is a shelf for each series in `TAPE_SERIES`: the series heading (e.g. "Build with AI"), then its tapes in order. The filter shows the series that have a tape for that product.

- **Shelf.** The tapes stand spine out in a row, and the last one leans a little, like a stack on a shelf. No tape is open when the page loads.
- **Preview a tape.** Pointing at a spine (or focusing it, or tapping it) lifts it, and its preview card slides open right next to it: the poster, the length, the title, the description, **Play**, and **Copy link**. The tapes after it move along to make room. When the shelf is too narrow for the tapes and a card side by side, the card opens under the tapes instead. There, the first tape's card shows from the start, and that tape stands lifted, until you pick another. The tapes and the card also shrink with the window (CSS `zoom`): the tapes down to 60%, and the card down to 80%, so its text stays easy to read. Closed cards stay in the page with no width, and are `inert`, so the opening and closing cards can slide at the same time.
- **Coming soon.** A tape with no video shows "Coming soon" in place of the poster, and has no **Play**.
- **Play.** **Play** opens the video's Learn TV window.
- **Analytics.** **Play** sends `learn_resource_selected` with `resource: 'video'`, the video's slug, and `surface: 'learn_home'`.

## Analytics

- **Watching.** `LearnTV` sends `learn_video_progress` with `resource: 'video'`, the video's slug as `option` (the same keys as `learn_resource_selected`), and `percent`: `0` when the first second plays, then `25`, `50`, and `75`, and `100` at 95% of the video. It counts each second of the video that plays, once. A seek, a transcript jump, a seek while paused, and a replay of a part already seen add nothing (`addVideoPosition` in `videoTracking.ts`). So `100` means that 95% of the video's seconds played at least once. Each milestone is sent once per page view. `MediaPlayer` passes the duration as the second argument of `onTimeUpdate`, and as the third, whether the position comes from playback (not a seek, and not paused).
- **Autoplay.** `MediaPlayer` starts the video when the player is ready, and the browser often allows it. So `percent: 0` means "playback started", not "the reader chose to watch". Use `25` or later as the signal that someone watched.
- **Transcript.** A click on a transcript line sends `learn_video_transcript_used` with `resource: 'video'`, the slug as `option`, and `action: 'seek'`. The captions download link sends it with `action: 'captions_download'`.

To show a new video on `/learn/videos`, add it to `LEARN_VIDEOS` (see [Add a video](#add-a-video)), then in its series in `tapes.ts`, add `videoTape('<slug>', '<PRODUCT>', '<m:ss>')`, or change its coming-soon tape to one.

## Add a video

1. Compress the MP4 and upload it to Wistia. The first video uses HandBrake: 1920×1080, constant 30 fps, H.264 (x264, Slow preset), 630 kbps two-pass, and AAC 128 kbps stereo. That is about 24 MB for 4:24.
2. Upload the English captions (WebVTT or SRT) to the same Wistia media. Do not edit the caption text. Keep the frame rate and the frame count of the edit, or the captions go out of sync. Do not add caption files to the repo.
3. Add the video to `LEARN_VIDEOS` in `videos.ts`: the Wistia media ID, and a 16:9 card image (upload it to Cloudinary) as `poster`. If the previous video's `next` has no `url`, add one.
4. Add `src/pages/learn/videos/<slug>.tsx`, which renders `<LearnTVPage slug="<slug>" />`.
5. If the product's Learn hub has no Videos page yet, add `'videos'` to that volume's `learnHub.pages` in `src/constants/pocketGuides.ts`. Then add `src/pages/learn/<product>/videos.tsx`, which renders `LearnVideosPage` (in `components/Learn`) with the product's handle, name, and intro line. The hub overview then shows the product's first video in its Watch the lesson section.

`src/context/App.tsx` builds a window entry for each video in `LEARN_VIDEOS`, so a new video needs no window entry.

## Captions and transcript

- `LearnTV` renders `MediaPlayer` with `source="wistia"` and `captions`. Wistia shows its captions on the video, on by default, and `MediaPlayer` adds a CC toggle with `aria-pressed`. Caption style (font, size, background) comes from the Wistia player, not from the site's CSS.
- `useWistiaCaptions` fetches the English captions from Wistia (`fast.wistia.net/embed/captions/<id>.vtt`, served with CORS for any origin) and parses them. The transcript and the captions read the same Wistia file, so they always match.
- `MediaPlayer` reports the position with `onTimeUpdate`. The transcript highlights every cue that is on screen at that time, and keeps the current line in view inside its own box, without scrolling the page.
- Each transcript line is a button. It calls `playFrom` on the `MediaPlayer` ref, which seeks and plays.
- If the captions do not load, the transcript says so. The video still plays.

## Window

Each video's window uses `LEARN_TV_WINDOW` in `src/context/App.tsx`: a standard modal, 960×1000, with the toolbar on. `LearnTVPage` sets the toolbar title to "Learn TV". The video title is not shown. It is the window's `h1` for screen readers only.

`AppWindow` normally wraps every `/learn/*` page in `LearnShell`. A Learn page with a `modal` window entry skips the shell and opens as a modal, like `/demo`.
