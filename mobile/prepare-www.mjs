// Web oyununu (depo kökü) Capacitor için mobile/www içine kopyalar.
// - Three.js ve eklentileri CDN yerine uygulamanın içine gömülür (çevrimdışı çalışır)
// - Google Fonts yerine yerel yazı tipleri kullanılır
// - Modeller/sesler .glb/.mp3 olarak yüklenir
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const www = join(here, 'www');
const nm = join(here, 'node_modules');

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });

// 1) Oyun dosyaları
for (const f of ['models', 'sounds', 'assets', 'manifest.webmanifest', 'favicon.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
  const src = join(root, f);
  if (existsSync(src)) cpSync(src, join(www, f), { recursive: true });
}

// 2) Three.js (sürüm web ile aynı: 0.170.0) — yalnız kullanılan klasörler
const three = join(nm, 'three');
const v3 = join(www, 'vendor', 'three');
cpSync(join(three, 'build', 'three.module.js'), join(v3, 'build', 'three.module.js'));
for (const d of ['postprocessing', 'shaders', 'utils', 'environments', 'loaders/GLTFLoader.js', 'libs/meshopt_decoder.module.js']) {
  cpSync(join(three, 'examples', 'jsm', d), join(v3, 'examples', 'jsm', d), { recursive: true });
}

// 3) Yazı tipleri (Türkçe karakterler için latin + latin-ext)
const fontsDir = join(www, 'vendor', 'fonts');
mkdirSync(fontsDir, { recursive: true });
const faces = [['fredoka', 'Fredoka', [700]], ['rubik', 'Rubik', [400, 500, 700, 800, 900]]];
const ranges = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
};
let css = '';
for (const [pkg, family, weights] of faces) {
  for (const w of weights) for (const sub of ['latin', 'latin-ext']) {
    const file = `${pkg}-${sub}-${w}-normal.woff2`;
    cpSync(join(nm, '@fontsource', pkg, 'files', file), join(fontsDir, file));
    css += `@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${w};src:url(${file}) format('woff2');unicode-range:${ranges[sub]}}\n`;
  }
}
writeFileSync(join(fontsDir, 'fonts.css'), css);

// 4) index.html'i uygulamaya uyarla
let html = readFileSync(join(root, 'index.html'), 'utf8');
const swap = (from, to, label) => {
  if (!html.includes(from)) throw new Error('index.html içinde bulunamadı: ' + label);
  html = html.split(from).join(to);
};
swap('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js', './vendor/three/build/three.module.js', 'three import');
swap('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/', './vendor/three/examples/jsm/', 'three addons');
html = html.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>/, '');
html = html.replace(/<link href="https:\/\/fonts\.googleapis\.com\/css2[^"]*" rel="stylesheet">/, '<link href="vendor/fonts/fonts.css" rel="stylesheet">');
if (html.includes('fonts.googleapis.com')) throw new Error('Google Fonts bağlantısı kaldırılamadı');
if (!html.includes('data-glb="1"')) html = html.replace('<html lang="tr"', '<html lang="tr" data-glb="1"');
writeFileSync(join(www, 'index.html'), html);

console.log('www hazır:', www);
