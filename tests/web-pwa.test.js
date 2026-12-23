import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { APP_BASE_URL } from '../src/base-url.js';
import { MENU_MUSIC_URL } from '../src/audio.js';

const read = file => readFile(file, 'utf8');

test('la base du site vaut "/" en local et suit le chemin de la page en ligne', () => {
  assert.equal(APP_BASE_URL, '/');
  assert.equal(MENU_MUSIC_URL, '/audio/musique_pour_agent.mp3');
});

test('la version web gratuite déclare son icône d’écran d’accueil et son cache hors-ligne', async () => {
  const html = await read('index.html');
  assert.match(html, /rel="manifest" href="manifest\.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon" sizes="180x180" href="icons\/icon-180\.png"/);
  assert.match(html, /apple-mobile-web-app-capable" content="yes"/);
  assert.match(html, /apple-mobile-web-app-title" content="CINQ"/);
  assert.doesNotMatch(html, /href="\/favicon\.svg"/);

  const manifest = JSON.parse(await read('public/manifest.webmanifest'));
  assert.equal(manifest.name, 'CINQ — Ne lui réponds jamais');
  assert.equal(manifest.short_name, 'CINQ');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.theme_color, '#101311');
  assert.deepEqual(manifest.icons.map(icon => icon.sizes), ['192x192', '512x512', '512x512']);

  for (const [file, size] of [['public/icons/icon-180.png', 180], ['public/icons/icon-192.png', 192], ['public/icons/icon-512.png', 512]]) {
    const meta = await sharp(file).metadata();
    assert.deepEqual([meta.width, meta.height, meta.hasAlpha], [size, size, false]);
  }

  const serviceWorker = await read('public/sw.js');
  assert.match(serviceWorker, /caches\.open/);
  assert.match(serviceWorker, /skipWaiting/);
  assert.match(await read('src/main.js'), /serviceWorker\.register\(`\$\{APP_BASE_URL\}sw\.js`\)/);
  assert.match(await read('src/main.js'), /--cinq-menu-art/);
  assert.match(await read('src/audio.js'), /\$\{APP_BASE_URL\}audio\/\$\{file\}\.\$\{format\}/);
  assert.match(await read('src/ui.js'), /\$\{APP_BASE_URL\}assets\/veyre-screamer\.jpg/);
  assert.doesNotMatch(await read('src/ui.js'), /src="\/assets\//);
  assert.doesNotMatch(await read('src/style.css'), /url\('\/assets\//);
});

test('le workflow Pages fabrique le site sous le nom du dépôt, sans compte Apple', async () => {
  const workflow = await read('.github/workflows/pages-web.yml');
  assert.match(workflow, /workflow_dispatch/);
  assert.match(workflow, /configure-pages@v5/);
  assert.match(workflow, /upload-pages-artifact@v5/);
  assert.match(workflow, /deploy-pages@v5/);
  assert.match(workflow, /vite build --base="\/\$\{\{ github\.event\.repository\.name \}\}\/"/);
  assert.match(workflow, /VITE_MULTIPLAYER_URL/);
  assert.doesNotMatch(workflow, /APPLE_/);
});
