# PWA icons — action required

The web app manifest (in `vite.config.ts`) and `index.html` reference these PNG
files, which are **not** in the repo because binary images can't be hand-authored
reliably. Add them here before a production build so the installed app has proper
icons:

| File | Size | Purpose |
|------|------|---------|
| `pwa-192x192.png` | 192×192 | Standard PWA icon |
| `pwa-512x512.png` | 512×512 | Large icon + maskable |
| `apple-touch-icon.png` | 180×180 | iOS home-screen icon |

`favicon.svg` is already included (the NORTHSTAR star mark on near-black).

### Easiest way to generate them
From the project root, with the dev dependencies installed:

```bash
npx pwa-asset-generator public/favicon.svg public \
  --background "#0a0a0b" --padding "20%" \
  --icon-only --favicon --type png \
  --manifest false --index false
```

Then rename/confirm the output matches the filenames above, or point the manifest
in `vite.config.ts` at whatever names the generator produced.

Alternatively, export the three PNGs from any design tool using `favicon.svg` as
the source and the star mark centered on a `#0a0a0b` background.
