import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

// Icônes de la version web gratuite (Safari « Sur l'écran d'accueil »,
// Android/Chrome installable), générées depuis le même SVG que l'icône iOS.
await mkdir('public/icons', { recursive: true });
for (const size of [180, 192, 512]) {
  await sharp('resources/ios/icon.svg')
    .resize(size, size)
    .flatten({ background: '#101311' })
    .png()
    .toFile(`public/icons/icon-${size}.png`);
  console.log(`public/icons/icon-${size}.png généré`);
}
