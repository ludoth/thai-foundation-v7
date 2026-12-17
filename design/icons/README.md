# App icon & launch screen

**Current icon: B — flashcard stack** (`icon-B.png`), cream card with a brown ก, amber card behind.
The launch screen (`splash.png`) uses the same card mark on the app's dark background.

## Alternative designs (kept to switch back to)

| File | Design |
|---|---|
| `alternatives/icon-A.png` | A — golden ก on dark, minimal |
| `alternatives/icon-C.png` | C — "A → ก" on an amber tile |

All three, plus the launch screen, are drawn in `icons.html` using the bundled Sarabun font.

## Switching icon

Copy the chosen 1024×1024 PNG over
`ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`.
To edit a design, change `icons.html` and re-run `render.cjs` (instructions at its top).
Icons must stay fully opaque (no transparency) for the App Store.
