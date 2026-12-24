// Prepares www/ for fully-offline use (APK and PWA):
//  1. Builds Tailwind CSS from the classes used in www/index.html (replaces the CDN script)
//  2. Copies the Heebo font files (replaces Google Fonts)
//  3. Copies MediaPipe Selfie Segmentation (virtual background) locally (replaces jsDelivr)
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(root, 'www');
const nm = join(root, 'node_modules');

execFileSync(process.execPath, [
  join(nm, 'tailwindcss', 'lib', 'cli.js'),
  '-c', join(root, 'tailwind.config.js'),
  '-i', join(root, 'src', 'tailwind.css'),
  '-o', join(www, 'vendor', 'tailwind.css'),
  '--minify'
], { stdio: 'inherit' });

const fontsSrc = join(nm, '@fontsource', 'heebo', 'files');
const fontsDst = join(www, 'vendor', 'fonts');
mkdirSync(fontsDst, { recursive: true });
for (const f of readdirSync(fontsSrc)) {
  if (/^heebo-(hebrew|latin)-(400|600|700|800)-normal\.woff2$/.test(f)) {
    cpSync(join(fontsSrc, f), join(fontsDst, f));
  }
}

const mpSrc = join(nm, '@mediapipe', 'selfie_segmentation');
const mpDst = join(www, 'vendor', 'mediapipe');
mkdirSync(mpDst, { recursive: true });
for (const f of readdirSync(mpSrc)) {
  if (/\.(js|wasm|data|tflite|binarypb)$/.test(f) && f !== 'index.d.ts') {
    cpSync(join(mpSrc, f), join(mpDst, f));
  }
}
console.log('www/vendor ready');
