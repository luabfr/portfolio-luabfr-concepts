// Arma ./dist para publicar los prototipos en GitHub Pages.
// Los HTML cargan GSAP y las fuentes desde ../node_modules, que no está en git: este script copia solo lo que
// se usa (archivos .min.js de GSAP y los .woff2 que referencia cada CSS de fuente) conservando las mismas rutas
// relativas, así los prototipos no se modifican. Requiere haber corrido `npm ci` antes.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist');

// Carpetas y archivos propios que se publican.
const OWN = ['index.html', 'a-instrumento', 'b-token-al-gesto', 'c-taller', 'shared'];
// Archivos de GSAP que cargan los HTML (se conservan tal cual, con su cabecera de copyright).
const GSAP = ['gsap', 'ScrollTrigger', 'SplitText', 'Flip', 'Draggable'].map((name) => `node_modules/gsap/dist/${name}.min.js`);
// CSS de fuentes que importan los HTML.
const FONT_CSS = [
  'node_modules/@fontsource-variable/anybody/wdth.css',
  'node_modules/@fontsource-variable/fraunces/full.css',
  'node_modules/@fontsource-variable/bricolage-grotesque/wdth.css',
  'node_modules/@fontsource-variable/jetbrains-mono/wght.css',
];

function copyFile(rel) {
  const from = join(ROOT, rel);
  if (!existsSync(from)) {
    console.error(`[build-pages] falta ${rel}. Ejecutá "npm ci" antes de armar el sitio.`);
    process.exit(1);
  }
  const to = join(DIST, rel);
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to);
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

for (const rel of OWN) {
  const from = join(ROOT, rel);
  if (!existsSync(from)) {
    console.error(`[build-pages] falta ${rel} en el repositorio.`);
    process.exit(1);
  }
  cpSync(from, join(DIST, rel), { recursive: true });
}
GSAP.forEach(copyFile);

let fontFiles = 0;
for (const css of FONT_CSS) {
  copyFile(css);
  const text = readFileSync(join(ROOT, css), 'utf8');
  const urls = new Set([...text.matchAll(/url\((?:"|')?(\.\/files\/[^)"']+)(?:"|')?\)/g)].map((m) => m[1]));
  if (urls.size === 0) console.warn(`[build-pages] ${css} no referencia archivos de fuente (¿cambió el formato?)`);
  for (const url of urls) {
    copyFile(join(dirname(css), url).replaceAll('\\', '/'));
    fontFiles += 1;
  }
}

// Sin esto, GitHub Pages (Jekyll) ignora node_modules y cualquier carpeta que empiece con "_".
writeFileSync(join(DIST, '.nojekyll'), '');
console.log('[build-pages] listo en %s (%d archivos de fuente, %d de GSAP)', DIST, fontFiles, GSAP.length);
