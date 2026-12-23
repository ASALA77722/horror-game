import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const base = 'ios/App/App/Assets.xcassets';
const icon = `${base}/AppIcon.appiconset`;
const splash = `${base}/Splash.imageset`;
await mkdir(icon, { recursive: true });
await mkdir(splash, { recursive: true });
await sharp('resources/ios/icon.svg').resize(1024, 1024).flatten({ background: '#101311' }).png().toFile(`${icon}/AppIcon-512@2x.png`);
for (const file of ['splash-2732x2732-2.png', 'splash-2732x2732-1.png', 'splash-2732x2732.png']) {
  await sharp('resources/ios/splash.svg').resize(2732, 2732).flatten({ background: '#101311' }).png().toFile(`${splash}/${file}`);
}
console.log('Icône iOS (1024 × 1024) et écrans de lancement générés.');
