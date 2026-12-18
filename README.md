# A Little Universe for Simar

An interactive music video for Simar, signed by Vansh. The portrait film plays inline under live, word-timed lettering. The opening lily, touch effects and closing bouquet are interactive. The original visualizer footage is not included.

## Start here

Open **For Simar.html** in a recent desktop browser. It contains all fonts, the music, the timing file and the application. Tap **Experience it** to play. Mobile file viewers sometimes block HTML scripts. Use the hosted site or the local server on a phone.

Tap the artwork to release sparks and a butterfly. During playback, tap to bring back the controls. Drag the timeline to seek. The wave button at the upper right reduces motion. The page also follows the system motion preference. The final bouquet stays on screen until Replay is chosen.

On desktop, Space toggles playback when a control is not focused, the arrow keys skip five seconds and M toggles mute. Escape leaves browser fullscreen. Browsers without page fullscreen support stay in the normal viewport. Backgrounding the tab pauses playback. Return and press play to resume.

## Local development

Use a current Node 22 LTS release (22.12 or later) or a newer supported Node release with npm. From the extracted project directory run the following commands.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. For a phone on the same trusted Wi-Fi, run `npm run dev -- --host 0.0.0.0` and open the printed network URL. Stop the server with Ctrl+C when finished. Anyone who can reach that server can access the project.

- `npm run build` checks TypeScript and creates the production site in `dist/`.
- `npm run preview` serves the existing production build locally.
- `npm run offline` rebuilds the production site and regenerates **For Simar.html**. Use this command after source or timeline edits.
- Use a web server for `dist/`. Only the standalone HTML file is intended to open from disk.

## Cinematic edition

The site plays a native 1840 × 4002 H.264 portrait film with the full soundtrack. This preserves the exact 400 × 870 framing. A separate lyric canvas follows the playback clock and the display pixel density. The earlier 640 × 1392 MP4 is retained for browsers that fail to load the high-resolution film.

Git contains the high-resolution film as binary parts under `media/`. Both `npm run dev` and `npm run build` automatically reassemble and verify the MP4 before Vite starts. Keep the npm build command on Vercel. Running Vite directly on a fresh clone skips this step. The Git import workflow is recommended for the larger source package.

 Edit word times in the timeline and layouts in `film/titles.ts`. Match row counts to each lyric. The movie uses the same type choreography and holds the final note for reading. Edit its note in `film/titles.ts` alongside the web note in `index.html`.

The included production build works without rendering. To change the camera, particles or choreography, edit `film/space.ts`, `film/journey.ts`, `film/frame.ts` and `film/details.ts`. With Chrome, an NVIDIA GPU with NVENC, FFmpeg with h264_nvenc, the source M4A and npm dependencies present, run these commands in order. Create the .review directory first if missing.

```sh
node film/build.mjs
node film/render.mjs --movie
node film/letter.mjs
node film/export.mjs
node scripts/film-media.mjs --pack
npm run offline
```

The exporter produces `Simar - 4K.mp4` with titles and the unlettered web video. The pack command prepares the web film for Git. The offline command builds the website and a self-contained HTML file. The standalone HTML embeds the full video, so use the hosted version on mobile to avoid loading the entire file up front. For lyric-only edits, reuse the master and run the lettering script followed by `node film/export.mjs --movie-only` and `npm run offline`. Only rendering needs NVENC. Normal website builds use the already-rendered media.

## Reduced motion and alternate script

This version uses 30 scenes. The opening stargazer lily, flowing hair, kajal, light tunnel, garden, portrait and bouquet draw their colours and particle positions from the approved artwork. The reveal starts around 2:49. This mode uses DOM lettering and a live closing note.

- `public/artwork.json` contains seven sampled point sets. Keep it with the audio and timeline. The offline file embeds all three. The site does not need the original photos, the concept ZIP or a remote image service.
- `src/clouds.ts` adds depth and constructs the buffers. The vertex shader in `src/particles.ts` controls movement, wings, the blink, bloom, heart pulse and portrait assembly. `src/sky.ts` adds flowing curves, luminous arches, trails and touch effects.
- To resample from the original seven approved previews, extract Simar-concepts.zip into a separate directory and run `node scripts/clouds.mjs "path/to/extracted/concepts"` with FFmpeg installed. This overwrites the generated artwork file. The sampler expects the numbered originals at their existing resolutions. It is unnecessary for normal builds.
- Each scene's `morph` value gives its transition duration in seconds. Heart and portrait choreography uses the supplied song timing. Check those shader cues if you move a scene.

## Music and timing

**Zulfein** by Mehul Mahesh and DJ AYnik. The supplied video had a 44.1 kHz stereo AAC track lasting 199.051565 seconds. The audio was remuxed without another lossy encode. The visualizer had no subtitle track. Roman Hindi wording and word onsets were transcribed by ear. Review them as listening-based estimates. Nonverbal background hooks were left as instrumental space.

The website plays audio directly from the film. Only the optional rendering tools need a separate M4A. To recreate it before rendering, run the following command.

```sh
ffmpeg -i public/cinema.mp4 -map 0:a:0 -c:a copy -movflags +faststart public/zulfein.m4a
```

Using a different edit or a file with extra leading silence requires retiming. Keep the same filename and render the film again to replace its audio.

## Editing the show

All times in [public/timeline.json](public/timeline.json) are seconds from the beginning of the audio. The detected rhythmic grid is 99 BPM, with a first beat near 0.116 s. The grid carries through quiet sections. It describes the pulse, including beats without percussion.

- For reduced motion and alternate script playback, `scenes` contains contiguous intervals. Each has an ID, effect, camera, palette, transition, intensity, particle budget, events and lyric placement. The final scene uses the ID `for-simar` to ease into the letter during the recording's ending.
- `lyrics` contains text in `lyrics`, an array of absolute start times in `words` and an `end`. Keep one timestamp per space-separated word. To add a supplied original-script version, give each line an `original` string with the same word grouping. Open the URL with `?script=original`. Untranslated lines stay in Roman Hindi.
- The opening and final message are in `index.html`. Layout and type are in `src/style.css`.
- `src/main.ts` reads the audio clock, controls playback, frames the scene and switches quality. `src/sound.ts` reads frequency bands. `src/lyrics.ts` controls type, emphasis and sampled glyph dust.
- `src/shapes.ts` generates targets. `src/worker.ts` prepares upcoming shapes off the main thread. `src/particles.ts` handles Three.js buffers, character textures, shader morphs, camera transforms and the simplified Canvas 2D fallback. `src/sky.ts` draws stars, glints, wing scales and trails.

## Verification

```sh
npm test
npm run offline
npm run test:browser
node scripts/playthrough.mjs
```

The browser tests use an installed Google Chrome through Playwright Core. Screenshots go into `.review/`. The browser suite checks touch-sized and desktop views, playback, fullscreen, seeking, the closing note, replay, simulated visibility changes, reduced motion, the offline file, missing files and graphics fallback. The playthrough uses triple speed to check the complete cue sequence and audio analyser activity.

A successful automated cue check establishes agreement with the JSON. It cannot establish the exact onset of every sung syllable. Physical iPhone Safari and Android Chrome playback and sustained frame rates have not been measured. Before sharing, listen on the intended device, check the quiet passages, rotate the phone, and test returning from a lock screen.

## Deploy with Vercel

Import the flowvers repository in Vercel. Select main as the production branch, keep the repository root, and use the Vite preset. The included vercel.json sets the build command to npm run build and the output directory to dist. No environment variables are needed. Choose Deploy and test playback on the intended phone.

The film includes the song, portrait and dedication. Public repositories and public deployments expose those files to anyone. The site requests no indexing and includes no analytics. The host can still log requests.
## Credits

The visual reference was [Halil Çolak's Lily Bouquet](https://halilcolak.vercel.app/kaynak-kodlar/lilyum-buketi). The browser implementation uses original geometry, shaders and animation code. No reference code or footage was copied. Three.js, Cormorant Garamond and Manrope notices are included in [public/licenses.txt](public/licenses.txt). The illustrated likeness and dream sequence use the approved concepts based on Simar's photos. No original photos are included. The portrait is an artistic interpretation. Treat the rendered point data as private because it reconstructs a recognizable likeness.
