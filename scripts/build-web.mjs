// Copies the static web app into www/, which Capacitor bundles into the iOS app.
// The app itself stays at the repo root so GitHub Pages keeps serving it unchanged.
import { cpSync, rmSync, mkdirSync } from 'node:fs';

const FILES = ['index.html', 'stats.html', 'phonetics.html', 'how-to-use.html', 'foundation.js', 'native.js', 'fonts'];

rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const f of FILES) cpSync(f, `www/${f}`, { recursive: true });
console.log(`Copied ${FILES.length} entries to www/`);
