# TheDeepEnd Shorts (Remotion)

Vertical 1080x1920, 30 fps Shorts built from code: full-bleed images with a slow push-in, one-word captions, optional voiceover.

## Make a Short

1. Put the assets for the Short in `public/<slug>/` (e.g. `voice.mp3`, `01.png`, `02.png`).
2. Copy `public/demo/short.json` to `public/<slug>/short.json` and fill it in:
   - `voiceover`: path under `public/`, e.g. `"hippo/voice.mp3"` (empty = silent)
   - `captions`: one entry per word, `{ "text": " word", "startMs", "endMs", "timestampMs", "confidence" }`
   - `scenes`: `{ "image": "hippo/01.png", "startSeconds": 0 }`, one per image
   - `tailSeconds`: time kept after the last word
   The video's length follows the last caption.
3. Preview: `npm run dev`, then paste the JSON into the props panel, or render directly:

```bash
npx remotion render Short out/<slug>.mp4 --props=public/<slug>/short.json
```

In the cloud container Remotion can't download its own browser, so add
`--browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`.

## Files

- `src/Root.tsx` — the `Short` composition (size, fps, length)
- `src/Short/Short.tsx` — scenes and voiceover
- `src/Short/Captions.tsx` — caption style
