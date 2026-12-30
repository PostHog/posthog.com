# Learn TV

The Learn video window. Each video opens in its own Learn TV modal window, the same as the `/demo` video. A product hub's Videos page and the hub overview link to it with `VideoCard`. On `/learn/videos`, its card's **Play** links to it.

The video plays from Wistia in the site's `MediaPlayer`. Its captions and the transcript come from the captions uploaded to the same Wistia media, so the repo has no video or caption files.

## Files

| File | Contents |
| --- | --- |
| `index.tsx` | `LearnTV`: the Learn TV window body. A visually hidden `h1` with the video title, `MediaPlayer` with captions, the details with Up next (`UpNext`), and the transcript |
| `Transcript.tsx` | The transcript list. Each line is a button that plays from that line |
| `TimRunner.tsx` | `TimRunnerLoop` and `TimRunnerSwitch`. See [Tim Runner mode](#tim-runner-mode) |
| `useTimRunnerMode.ts` | `useTimRunnerMode`: the Tim Runner mode setting, kept in localStorage |
| `wistiaCaptions.ts` | `useWistiaCaptions` loads and parses a Wistia media's English WebVTT captions. Also `wistiaCaptionsUrl`, `parseVtt`, and `activeLineIds` |
| `videoTracking.ts` | `addVideoPosition`: the watched seconds and the progress milestones of one watch. See [Analytics](#analytics) |
| `LearnTVPage.tsx` | `LearnTVPage`: the page for one video, by `slug`. It sets the SEO tags and the window title ("Learn TV") |
| `videos.ts` | `LEARN_VIDEOS`, the list of videos, and the `learnVideoUrl` and `learnVideoBySlug` helpers |
| `VideoLibrary.tsx` | The `/learn/videos` section: "Video lessons", a product filter, and a grid of video cards for each group. See [Videos page](#videos-page) |
| `tapes.ts` | `TAPE_SERIES`, the series and their videos on `/learn/videos`, with each video's product and length |
| `VideoCard.tsx` | A poster card that opens the Learn TV window. Product hub pages and hub overviews use it. Pass `to` to link somewhere else |

## Videos page

`/learn/videos` shows "Video lessons", the product filter, and the video count. Under them is a grid for each series in `TAPE_SERIES`: the series heading (e.g. "Build with AI"), then a card for each video, in order. The filter shows the videos for that product. A tape with no video has no card.

- **Card.** The poster with the video's length, the title, the description, **Play**, and **Copy link**.
- **Grid.** One card in a row in a narrow window, two from a 28rem section (`@md`), and three from 48rem (`@3xl`). The section is the `@container`, so the grid follows the Learn window's width, not the browser's.
- **Play.** **Play** opens the video's Learn TV window.
- **Analytics.** **Play** sends `learn_resource_selected` with `resource: 'video'`, the video's slug, and `surface: 'learn_home'`.

## Analytics

- **Watching.** `LearnTV` sends `learn_video_progress` with `resource: 'video'`, the video's slug as `option` (the same keys as `learn_resource_selected`), and `percent`: `0` when the first second plays, then `25`, `50`, and `75`, and `100` at 95% of the video. It counts each second of the video that plays, once. A seek, a transcript jump, a seek while paused, and a replay of a part already seen add nothing (`addVideoPosition` in `videoTracking.ts`). So `100` means that 95% of the video's seconds played at least once. Each milestone is sent once per page view. `MediaPlayer` passes the duration as the second argument of `onTimeUpdate`, and as the third, whether the position comes from playback (not a seek, and not paused).
- **Autoplay.** `MediaPlayer` starts the video when the player is ready, and the browser often allows it. So `percent: 0` means "playback started", not "the reader chose to watch". Use `25` or later as the signal that someone watched.
- **Transcript.** A click on a transcript line sends `learn_video_transcript_used` with `resource: 'video'`, the slug as `option`, and `action: 'seek'`. The captions download link sends it with `action: 'captions_download'`.

To show a new video on `/learn/videos`, add it to `LEARN_VIDEOS` (see [Add a video](#add-a-video)), then in its series in `tapes.ts`, add `videoTape('<slug>', '<PRODUCT>', '<m:ss>')`.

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

## Tim Runner mode

An easter egg for community members who finish the Learn home checklist (`useCommunityChecklist` in `Learn/Home/Corkboard`). For them, the player's control bar shows a **Tim Runner mode** switch beside the speed menu (through `MediaPlayer`'s `extraControls`), and the board pins a Polaroid of Tim (`TimRunnerPolaroid`) that links to Learn TV. Nothing hints at it before the list is done. When it is on, a silent loop of the Tim Runner game (from the PostHog Unreal SDK demo, on Cloudinary) plays picture in picture at the top left of the lesson, clear of the player's controls and its unmute button, in a window wide enough for `@md`. Clicks pass through it to the player. The switch stays for anyone who has set the mode once, on or off, so they can turn it back on.

- The setting is in localStorage (`tim-runner-mode-enabled`), so it is the same on every video. The checklist only decides who sees the switch. If the browser blocks storage, the switch still works until the page closes.
- Learn TV skips the forum request of the checklist until Discord is connected, so most viewers send no request.
- The loop is a plain `<video>`, rendered only while the mode is on, so a visitor who has the mode off downloads nothing.
- A change of the switch sends `learn_tim_runner_toggled` with `enabled`.

## Window

Each video's window uses `LEARN_TV_WINDOW` in `src/context/App.tsx`: a standard modal, 960×1000, with the toolbar on. `LearnTVPage` sets the toolbar title to "Learn TV". The video title is not shown. It is the window's `h1` for screen readers only.

`AppWindow` normally wraps every `/learn/*` page in `LearnShell`. A Learn page with a `modal` window entry skips the shell and opens as a modal, like `/demo`.
