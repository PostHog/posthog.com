# Learn TV

The Learn video window. Each video opens in its own Learn TV modal window, the same as the `/demo` video. A product hub's Videos page and the hub overview link to it with `VideoCard`. On `/learn/videos`, the video's VHS tape links to it from Play.

The video plays from Wistia in the site's `MediaPlayer`. Its captions and the transcript come from the captions uploaded to the same Wistia media, so the repo has no video or caption files.

## Files

| File | Contents |
| --- | --- |
| `index.tsx` | `LearnTV`: the Learn TV window body. A visually hidden `h1` with the video title, `MediaPlayer` with captions, the details with Up next, and the transcript |
| `Transcript.tsx` | The transcript list. Each line is a button that plays from that line |
| `wistiaCaptions.ts` | `useWistiaCaptions` loads and parses a Wistia media's English WebVTT captions. Also `wistiaCaptionsUrl`, `parseVtt`, and `activeLineIds` |
| `LearnTVPage.tsx` | `LearnTVPage`: the page for one video, by `slug`. It sets the SEO tags and the window title ("Learn TV") |
| `videos.ts` | `LEARN_VIDEOS`, the list of videos, and the `learnVideoUrl` and `learnVideoBySlug` helpers |
| `VideoLibrary.tsx` | The `/learn/videos` section: "Video lessons", a product filter, and the VHS tapes in groups |
| `tapes.ts` | `TAPE_GROUPS`, the tapes on `/learn/videos`. **Placeholder content**: only "Traces and generations" is a real video |
| `VhsTape.tsx` | One VHS tape and its preview card. See [VHS tapes](#vhs-tapes) |
| `PlaceholderPlayer.tsx` | **Placeholder.** The player modal for a tape that has no video yet |
| `art/` | The tape and TV SVGs from Figma. See [`art/README.md`](art/README.md) |
| `VideoCard.tsx` | A poster card that opens the Learn TV window. Product hub pages and hub overviews use it. Pass `to` to link somewhere else |

## VHS tapes

`/learn/videos` shows each video as a VHS tape. The tapes and groups come from the "P2 · Videos" frame in Figma, and each group has a label color.

- **Preview.** Hover, keyboard focus, or a tap opens a preview card above the tape: a 16:9 thumbnail with the duration, the title, the description, and Play and Copy link. The card flips below the tape when the scroll area has no room above it. One preview is open at a time.
- **Play.** Nothing plays until Play. On a real video, Play opens the Learn TV window. On a placeholder, Play opens `PlaceholderPlayer`. Esc and Close dismiss the player and return focus to Play.
- **Keyboard.** Each tape is a button named "title, product, duration. Show preview", with `aria-expanded` and `aria-controls`. Enter moves focus to Play. Esc closes the preview and returns focus to the tape.
- **Motion.** The open tape lifts and tilts. With `prefers-reduced-motion`, it does not move.
- **Copy link.** A real video copies its Learn TV URL. A placeholder copies `/learn/videos#<slug>`. Each tape has its slug as its `id`.
- **Analytics.** Play sends `learn_resource_selected` with `resource: 'video'`, the tape's slug, `surface: 'learn_home'`, and `placeholder`.

To replace a placeholder with a real video, add the video to `LEARN_VIDEOS` (see [Add a video](#add-a-video)), then change its `placeholder(...)` entry in `tapes.ts` to `videoTape('<slug>', '<PRODUCT>', '<m:ss>')`.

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
