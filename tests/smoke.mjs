import { launchBrowser } from './browser.mjs';

const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});await page.waitForTimeout(1500);await page.screenshot({path:'/home/user/horror-game/test-results/menu.png'});
console.log('TITLE',await page.title());console.log('MENU',await page.locator('.menu-button').allTextContents());
await page.locator('[data-action="start"]').click();await page.evaluate(()=>window.__CINQ__.game.startBus());await page.waitForTimeout(1500);console.log('PHASE',await page.evaluate(()=>window.__CINQ__.state.phase));await page.screenshot({path:'/home/user/horror-game/test-results/bus.png'});
await page.keyboard.down('w');await page.waitForTimeout(4000);await page.keyboard.up('w');console.log('SPEED',await page.evaluate(()=>({speed:window.__CINQ__.state.busSpeed,paused:window.__CINQ__.state.paused,keys:[...window.__CINQ__.game.keys],yaw:window.__CINQ__.game.yaw,pitch:window.__CINQ__.game.pitch,camera:window.__CINQ__.game.camera.position.toArray()})));
await page.evaluate(()=>{window.__CINQ__.game.state.chapter=2;window.__CINQ__.game.startSchool();});await page.waitForTimeout(1200);await page.screenshot({path:'/home/user/horror-game/test-results/school.png',timeout:60000});console.log('SCHOOL',await page.evaluate(()=>({phase:window.__CINQ__.state.phase,colliders:window.__CINQ__.world.colliders.length,doors:window.__CINQ__.world.doors.length,clocks:window.__CINQ__.world.clocks.length})));
console.log('ERRORS',errors);await browser.close();if(errors.length)process.exitCode=1;
