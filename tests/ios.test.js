import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const cliRequire = createRequire(require.resolve('@capacitor/cli/package.json'));
const { parse } = cliRequire('plist');
const xcode = cliRequire('xcode');
const root = 'ios/App/App';
const read = file => readFile(file, 'utf8');
const config = JSON.parse(await read('capacitor.config.json'));
const packageInfo = JSON.parse(await read('package.json'));

test('le projet Xcode est valide et son identifiant correspond à Capacitor', () => {
  const project = xcode.project('ios/App/App.xcodeproj/project.pbxproj');
  project.parseSync();
  assert.equal(project.getFirstTarget().uuid, '504EC3031FED79650016851F');
  assert.equal(project.getBuildProperty('PRODUCT_BUNDLE_IDENTIFIER'), config.appId);
  assert.equal(project.getBuildProperty('MARKETING_VERSION'), '1.0.0');
  assert.equal(String(project.getBuildProperty('CURRENT_PROJECT_VERSION')), '1');
  assert.equal(project.getBuildProperty('IPHONEOS_DEPLOYMENT_TARGET'), '15.0');
  assert.equal(project.getBuildProperty('CODE_SIGN_STYLE'), 'Automatic');
  assert.equal(String(project.getBuildProperty('TARGETED_DEVICE_FAMILY')).replaceAll('"', ''), '1,2');
});

test('la configuration native est française, immersive et compatible TestFlight', async () => {
  assert.equal(config.appName, 'CINQ');
  assert.equal(config.webDir, 'dist');
  assert.equal(config.ios.scheme, 'App');
  assert.equal(config.ios.contentInset, 'never');
  assert.equal(config.ios.scrollEnabled, false);
  assert.equal(config.ios.preferredContentMode, 'mobile');
  const plist = parse(await read(`${root}/Info.plist`));
  assert.equal(plist.CFBundleDisplayName, config.appName);
  assert.equal(plist.CFBundleDevelopmentRegion, 'fr');
  assert.equal(plist.ITSAppUsesNonExemptEncryption, false);
  assert.equal(plist.UIStatusBarHidden, true);
  assert.equal(plist.NSAppTransportSecurity, undefined);
  assert.deepEqual(plist.UISupportedInterfaceOrientations, ['UIInterfaceOrientationPortrait', 'UIInterfaceOrientationLandscapeLeft', 'UIInterfaceOrientationLandscapeRight']);
  assert.ok(plist['UISupportedInterfaceOrientations~ipad'].includes('UIInterfaceOrientationPortraitUpsideDown'));
  assert.match(await read(`${root}/AppDelegate.swift`), /AVAudioSession\.sharedInstance\(\)/);
  assert.match(await read(`${root}/AppDelegate.swift`), /setCategory\(\.playback/);
});

test('le schéma partagé archive en Release et les paquets Swift suivent Capacitor', async () => {
  const scheme = await read('ios/App/App.xcodeproj/xcshareddata/xcschemes/App.xcscheme');
  assert.match(scheme, /BlueprintIdentifier="504EC3031FED79650016851F"/);
  assert.match(scheme, /ArchiveAction buildConfiguration="Release"/);
  const swift = await read('ios/App/CapApp-SPM/Package.swift');
  assert.ok(swift.includes(`exact: "${packageInfo.dependencies['@capacitor/ios']}"`));
  assert.ok(swift.includes('platforms: [.iOS(.v15)]'));
});

test('l’icône est opaque en 1024 px et le lancement reprend les mêmes couleurs', async () => {
  const catalog = JSON.parse(await read(`${root}/Assets.xcassets/AppIcon.appiconset/Contents.json`));
  assert.equal(catalog.images[0].size, '1024x1024');
  const icon = await sharp(`${root}/Assets.xcassets/AppIcon.appiconset/${catalog.images[0].filename}`).metadata();
  assert.deepEqual([icon.width, icon.height, icon.hasAlpha], [1024, 1024, false]);
  const splash = JSON.parse(await read(`${root}/Assets.xcassets/Splash.imageset/Contents.json`));
  assert.deepEqual(splash.images.map(image => image.scale), ['1x', '2x', '3x']);
  for (const image of splash.images) {
    const meta = await sharp(`${root}/Assets.xcassets/Splash.imageset/${image.filename}`).metadata();
    assert.deepEqual([meta.width, meta.height, meta.hasAlpha], [2732, 2732, false]);
  }
  const storyboard = await read(`${root}/Base.lproj/LaunchScreen.storyboard`);
  assert.match(storyboard, /image="Splash"/);
  assert.match(storyboard, /red="0\.06274509804" green="0\.07450980392" blue="0\.06666666667"/);
});

test('le workflow GitHub fabrique l’app sur un Mac virtuel, sans Mac local', async () => {
  const workflow = await read('.github/workflows/ios-testflight.yml');
  assert.match(workflow, /workflow_dispatch/);
  assert.match(workflow, /runs-on: macos-latest/);
  assert.match(workflow, /compile_only/);
  assert.match(workflow, /testflight/);
  assert.match(workflow, /npm run ios:sync/);
  assert.match(workflow, /CODE_SIGNING_ALLOWED=NO/);
  assert.match(workflow, /xcodebuild archive/);
  assert.match(workflow, /xcodebuild -exportArchive/);
  assert.match(workflow, /<string>app-store-connect<\/string>/);
  assert.match(workflow, /<string>upload<\/string>/);
  for (const secret of ['APPLE_TEAM_ID', 'APP_STORE_CONNECT_KEY_ID', 'APP_STORE_CONNECT_ISSUER_ID', 'APP_STORE_CONNECT_PRIVATE_KEY']) {
    assert.ok(workflow.includes(`secrets.${secret}`), `secret ${secret} documenté dans le workflow`);
  }
  // La clé Apple ne doit jamais être en dur dans le workflow.
  assert.doesNotMatch(workflow, /BEGIN PRIVATE KEY/);
  assert.match(await read('TESTFLIGHT.md'), /SANS Mac/);
  assert.match(await read('TESTFLIGHT.md'), /APP_STORE_CONNECT_PRIVATE_KEY/);
});

test('les ressources locales et la politique de confidentialité sont embarquables', async () => {
  assert.match(await read('public/privacy.html'), /lang="fr"/);
  assert.match(await read('public/privacy.html'), /Multijoueur facultatif/);
  assert.match(await read('.env.example'), /VITE_MULTIPLAYER_URL=wss:\/\//);
  assert.ok((await read('public/favicon.svg')).includes('#101311'));
  assert.ok((await read('resources/ios/icon.svg')).includes('#d99b61'));
  assert.ok((await read('src/native.css')).includes('env(safe-area-inset-top'));
  assert.ok((await read('vite.config.js')).includes('safari15'));
  assert.ok((await read('src/main.js')).includes("Capacitor.getPlatform() === 'ios'"));
  assert.ok((await read('ios/.gitignore')).includes('App/App/public'));
});
