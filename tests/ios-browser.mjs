import assert from 'node:assert/strict';
import { launchBrowser } from './browser.mjs';

const browser = await launchBrowser();
const errors = [];
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await context.addInitScript(() => { window.webkit = { messageHandlers: { bridge: { postMessage() {} } } }; window.structuredClone = undefined; });
  const page = await context.newPage();
  page.setDefaultTimeout(60000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__CINQ__?.game && document.documentElement.classList.contains('native-ios'));
  assert.equal(await page.evaluate(() => window.Capacitor.getPlatform()), 'ios');
  assert.equal(await page.evaluate(() => window.__CINQ__.game.network.native), true);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.menu-top')).top), '28px');
  await page.evaluate(() => { document.documentElement.style.setProperty('--native-top', '47px'); document.documentElement.style.setProperty('--native-bottom', '34px'); });
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.menu-top')).top), '75px');
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.mobile-pause')).top), '65px');
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#joystick')).bottom), '120px');
  await page.locator('[data-action="multiplayer"]').tap();
  await page.locator('[data-action="create-room"]').tap();
  await page.waitForFunction(() => document.querySelector('#room-error').textContent.includes('solo'));
  assert.match(await page.locator('#room-error').textContent(), /n’est pas configuré.*solo/i);
  assert.equal(await page.evaluate(() => window.__CINQ__.game.network.socket), null);
  await page.locator('[data-action="close"]').tap();
  await page.locator('[data-action="start"]').tap();
  await page.waitForFunction(() => window.__CINQ__.state.phase === 'opening' && window.__CINQ__.game.opening.stage === 'stop');
  assert.equal(await page.locator('#joystick').isVisible(), true);
  assert.equal(await page.locator('[data-control="pause"]').isVisible(), true);
  const assets = await page.evaluate(async () => {
    const files = ['/assets/val-brume-menu.jpg', '/assets/veyre-screamer.jpg', '/audio/intro.mp3', '/audio/musique_pour_agent.mp3', '/privacy.html'];
    return Promise.all(files.map(async file => { const response = await fetch(file); return [file, response.ok, (await response.arrayBuffer()).byteLength]; }));
  });
  for (const [file, ok, bytes] of assets) assert.ok(ok && bytes > 100, `${file}: ${ok}, ${bytes}`);
  assert.deepEqual(errors, []);
  console.log('iOS emulation: Capacitor bridge, safe areas, missing-server message, solo controls and bundled assets passed.');
  await context.close();
} finally { await browser.close(); }
