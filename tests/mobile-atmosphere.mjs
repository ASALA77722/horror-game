import assert from 'node:assert/strict';
import fs from 'node:fs';
import { launchBrowser } from './browser.mjs';

const browser=await launchBrowser();
const errors=[];
fs.mkdirSync('test-results',{recursive:true});
const position=async(page,x,z,yaw=0,pitch=0)=>page.evaluate(({x,z,yaw,pitch})=>{const g=window.__CINQ__.game;g.player.set(x,0,z);g.velocity.set(0,0,0);g.camera.position.set(x,1.65,z);g.yaw=yaw;g.pitch=pitch;g.camera.rotation.set(pitch,yaw,0);g.state.playerPosition=g.player.clone();g.campaign?.update(0);},{x,z,yaw,pitch});
const luminosity=async(page)=>page.evaluate(()=>{const g=window.__CINQ__.game;g.renderer.render(g.scene,g.camera);const gl=g.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,x=Math.floor(w*.3),y=Math.floor(h*.3),ww=Math.floor(w*.4),hh=Math.floor(h*.4),a=new Uint8Array(ww*hh*4);gl.readPixels(x,y,ww,hh,gl.RGBA,gl.UNSIGNED_BYTE,a);let sum=0;for(let i=0;i<a.length;i+=4)sum+=(a[i]+a[i+1]+a[i+2])/3;return sum/(ww*hh);});
const screenshot=async(page,name)=>page.screenshot({path:`test-results/${name}.png`,timeout:60000});

try {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const page=await context.newPage();page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});
  await page.locator('[data-action="chapters"]').tap();await page.locator('[data-action="select-chapter"][data-id="2"]').tap();
  await page.waitForFunction(()=>window.__CINQ__.game.world.estate?.zone?.id==='bedroom'&&document.querySelector('.hud-time span').textContent==='CHAMBRE DU RÉVEIL'&&document.querySelector('#loading').classList.contains('hidden'));
  assert.equal(await page.evaluate(()=>window.__CINQ__.world.estate.furniture.length),46);
  assert.equal(await page.evaluate(()=>window.__CINQ__.world.estate.lamps.length),25);
  assert.ok(await page.evaluate(()=>window.__CINQ__.world.estate.lamps.some(l=>l.flicker)&&window.__CINQ__.world.estate.lamps.every(l=>l.bulb.material&&l.group.name.startsWith('lamp-'))));
  assert.equal(await page.evaluate(()=>window.__CINQ__.world.solidAt(0,12,.25)),false);
  assert.equal(await page.evaluate(()=>window.__CINQ__.world.solidAt(0,-108,.25)),false);
  assert.equal(await page.evaluate(()=>{const g=window.__CINQ__.game;return g.state.inventory.includes('flashlight')&&g.state.flashlight===false&&g.hands.userData.flashlight.visible&&g.hands.getObjectByName('flashlight-model')?.userData.lens===g.hands.userData.lens;}),true);
  const control=page.locator('#mobile-flashlight');assert.equal(await control.isVisible(),true);assert.equal(await control.getAttribute('aria-pressed'),'false');
  const rect=await control.boundingBox(),joystick=await page.locator('#joystick').boundingBox();assert.ok(rect.x>joystick.x+joystick.width);assert.ok(rect.x+rect.width<390&&rect.y+rect.height<844);
  await screenshot(page,'mobile-bedroom');

  await position(page,4,4.3,Math.PI/2,0);
  await page.evaluate(()=>{window.__CINQ__.state.settings.flash=false;});
  const off=await luminosity(page);await control.tap();await page.waitForFunction(()=>window.__CINQ__.state.flashlight&&window.__CINQ__.game.flashlight.visible);
  assert.equal(await control.getAttribute('aria-pressed'),'true');assert.equal(await page.evaluate(()=>window.__CINQ__.game.hands.userData.lens.material.color.getHexString()),'ffe6a5');
  const on=await luminosity(page);assert.ok(on>off+6,`flashlight illumination ${off} -> ${on}`);
  await screenshot(page,'mobile-flashlight');
  await page.evaluate(()=>window.__CINQ__.game.checkpoint());await page.locator('[data-control="pause"]').tap();await page.locator('[data-action="menu"]').tap();await page.locator('[data-action="continue"]').tap();
  await page.waitForFunction(()=>window.__CINQ__.state.phase==='house'&&window.__CINQ__.game.world.estate?.zone?.id==='bedroom');
  assert.equal(await page.evaluate(()=>window.__CINQ__.state.flashlight),true);assert.equal(await control.getAttribute('aria-pressed'),'true');
  await control.tap();assert.equal(await control.getAttribute('aria-pressed'),'false');

  await position(page,-1.8,6.0,Math.PI,0);assert.equal(await page.evaluate(()=>window.__CINQ__.world.findInteract(window.__CINQ__.game.camera.position,window.__CINQ__.game.camera.getWorldDirection(window.__CINQ__.game.player.clone()))?.action()),'hall-cabinet');
  await position(page,-4.2,.55,0,0);assert.equal(await page.evaluate(()=>window.__CINQ__.world.findInteract(window.__CINQ__.game.camera.position,window.__CINQ__.game.camera.getWorldDirection(window.__CINQ__.game.player.clone()))?.action()),'kitchen-drawer');

  await position(page,4.5,4.3,-Math.PI/2,0);await page.evaluate(()=>{const e=window.__CINQ__.game.campaign.encounters;e.cooldown=0;e.zoneTime=8;window.__CINQ__.game.campaign.update(.01);});
  assert.equal(await page.evaluate(()=>window.__CINQ__.game.campaign.encounters.windowFace.group.visible),true);await screenshot(page,'mobile-window-anomaly');
  await page.waitForFunction(()=>!window.__CINQ__.game.campaign.encounters.windowFace.group.visible,null,{timeout:15000});

  await position(page,0,4,0,0);await page.evaluate(()=>{const e=window.__CINQ__.game.campaign.encounters;e.hide();e.cooldown=0;e.zoneTime=3;window.__CINQ__.game.campaign.update(.01);});assert.equal(await page.evaluate(()=>window.__CINQ__.game.campaign.encounters.shadow.group.visible),true);
  await position(page,10,0,0,0);await page.evaluate(()=>{const e=window.__CINQ__.game.campaign.encounters;e.hide();e.cooldown=0;e.zoneTime=2;window.__CINQ__.game.campaign.update(.01);if(e.event)e.event.elapsed=-3;});
  assert.equal(await page.evaluate(()=>window.__CINQ__.game.campaign.encounters.observer.group.visible),true);assert.equal(await page.evaluate(()=>{const g=window.__CINQ__.game.campaign.encounters.observer.group;return !!g.getObjectByName('presence-face')&&!!g.getObjectByName('presence-cloak');}),true);
  assert.equal(await page.evaluate(()=>window.__CINQ__.world.estate.zone.id),'east-gallery');assert.ok(await page.evaluate(()=>window.__CINQ__.world.estate.lamps.filter(l=>l.id==='east-wall'&&l.light.visible).length));assert.deepEqual(await page.evaluate(()=>{const g=window.__CINQ__.game,l=g.world.estate.lamps.find(l=>l.id==='east-entry');g.state.settings.flash=true;g.time=1.82;g.campaign.update(0);const dark=l.light.intensity;g.time=0;g.campaign.update(0);const bright=l.light.intensity;return [dark<2,bright>8];}),[true,true]);
  await screenshot(page,'mobile-gallery');

  await position(page,-19.4,-11.8,0,0);await page.evaluate(()=>{const e=window.__CINQ__.game.campaign.encounters;e.hide();e.cooldown=0;e.zoneTime=2;window.__CINQ__.game.campaign.update(.01);});
  assert.equal(await page.evaluate(()=>window.__CINQ__.world.estate.zone.id),'bathroom-west');assert.equal(await page.evaluate(()=>window.__CINQ__.world.estate.mirror.visible),true);assert.equal(await page.evaluate(()=>window.__CINQ__.world.findInteract(window.__CINQ__.game.camera.position,window.__CINQ__.game.camera.getWorldDirection(window.__CINQ__.game.player.clone()))?.action()||null),null);
  assert.ok(await page.evaluate(()=>{const m=window.__CINQ__.world.estate.mirror;return m.isReflector||m.material.map?.image?.width===256;}));
  assert.equal(await page.evaluate(()=>window.__CINQ__.game.campaign.encounters.apparition.group.visible),true);await screenshot(page,'mobile-mirror-anomaly');await page.evaluate(()=>window.__CINQ__.game.campaign.encounters.hide());await screenshot(page,'mobile-mirror');

  await page.locator('[data-control="pause"]').tap();await page.locator('[data-action="menu"]').tap();await page.locator('[data-action="start"]').tap();
  await page.waitForFunction(()=>window.__CINQ__.game.opening?.stage==='stop');
  await page.waitForFunction(()=>window.__CINQ__.game.opening?.stage==='arriving',null,{timeout:20000});await page.waitForFunction(()=>window.__CINQ__.game.opening?.stage==='boarding',null,{timeout:15000});
  assert.equal(await page.evaluate(()=>window.__CINQ__.world.busGroup.getObjectByName('route-side-outside').material.side),0);
  assert.equal(await page.evaluate(()=>window.__CINQ__.world.busGroup.getObjectByName('route-side-inside').material.side),0);
  assert.equal(await page.evaluate(()=>window.__CINQ__.world.busGroup.getObjectByName('route-side-inside').rotation.y),-Math.PI/2);
  assert.equal(await page.evaluate(()=>window.__CINQ__.world.busGroup.getObjectByName('route-front-inside').material.side),0);
  assert.equal(await page.evaluate(()=>window.__CINQ__.world.busGroup.getObjectByName('route-rear-inside').rotation.y),Math.PI);
  await page.waitForFunction(()=>window.__CINQ__.world.busModel.doorProgress>=.65,null,{timeout:20000});await page.evaluate(()=>{const g=window.__CINQ__.game,p=g.world.boardPoint;g.player.set(p.x,0,p.z);g.camera.position.set(p.x,1.65,p.z);});await page.waitForFunction(()=>window.__CINQ__.game.opening?.stage==='running',null,{timeout:60000});
  assert.equal(await page.evaluate(()=>window.__CINQ__.game.creature.group.visible),true);assert.ok(await page.evaluate(()=>window.__CINQ__.game.creature.group.position.x>.8));
  assert.equal(await page.evaluate(()=>{let count=0;window.__CINQ__.game.scene.traverse(o=>{if(o.name==='Madame Veyre')count++;});return count;}),1);
  await page.waitForFunction(()=>window.__CINQ__.game.opening.standing&&window.__CINQ__.game.opening.elapsed>4.8,null,{timeout:20000});await page.evaluate(()=>{const g=window.__CINQ__.game;g.opening.elapsed=5;g.updateRunning(5,false);g.state.paused=true;g.renderPaused=false;});assert.ok(await page.evaluate(()=>{const g=window.__CINQ__.game,c=g.creature.group,p=c.position.clone();p.y=2.04;p.project(g.camera);return g.camera.position.y>2&&Math.abs(p.x)<.65&&Math.abs(p.y)<.65&&Math.abs(g.creature.legs[0].leg.rotation.x)>.3;}));
  await screenshot(page,'mobile-bus-running');
  assert.deepEqual(errors,[]);console.log(`Mobile atmosphere: 46 furniture, 25 lamps, zones, direct flashlight (${off.toFixed(1)} → ${on.toFixed(1)}), saved state, early anomalies, mirror and bus signs passed.`);
  await context.close();
} finally { await browser.close(); }
