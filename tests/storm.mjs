import assert from 'node:assert/strict';
import fs from 'node:fs';
import { launchBrowser } from './browser.mjs';

const browser=await launchBrowser();const errors=[],warnings=[];fs.mkdirSync('test-results',{recursive:true});
const screenshot=async(page,name)=>page.screenshot({path:`test-results/storm-${name}.png`,timeout:60000});
try {
  const page=await browser.newPage({viewport:{width:1100,height:740}});page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()==='warning')warnings.push(m.text());});
  await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'});await screenshot(page,'menu');await page.locator('[data-action="start"]').click();
  const sky=await page.evaluate(()=>{const g=window.__CINQ__.game,t=g.scene.background,c=t.image.getContext('2d'),row=c.getImageData(0,Math.floor(t.image.height*.30),t.image.width,1).data;let sum=0,min=255,max=0;for(let i=0;i<row.length;i+=4){sum+=row[i];min=Math.min(min,row[i]);max=Math.max(max,row[i]);}return {name:t.name,average:sum/(row.length/4),variation:max-min,fog:g.scene.fog.color.getHexString(),rain:g.world.storm.userData.rain.geometry.getAttribute('position').count,light:g.world.storm.userData.light.intensity};});
  assert.equal(sky.name,'opening-sky-panorama');assert.ok(sky.average<80,`sky red average ${sky.average}`);assert.ok(sky.variation>25,`cloud variation ${sky.variation}`);assert.equal(sky.fog,'1b2a33');assert.ok(sky.rain>=500);assert.equal(sky.light,0);
  await page.evaluate(()=>{const g=window.__CINQ__.game;g.state.paused=true;g.renderPaused=false;});await screenshot(page,'stop');
  await page.evaluate(()=>{const g=window.__CINQ__.game;g.state.paused=false;g.audio.thunderObserved=[];const original=g.audio.thunder.bind(g.audio);g.audio.thunder=event=>{g.audio.thunderObserved.push(event);return original(event);};g.world.storm.userData.elapsed=3.90;g.world.updateWeather(0,g.state.settings,g.player,g.yaw);g.state.paused=true;g.renderPaused=false;});
  assert.ok(await page.evaluate(()=>window.__CINQ__.game.world.storm.userData.flashLevel>.9));await screenshot(page,'lightning');
  await page.evaluate(()=>{const g=window.__CINQ__.game;g.state.paused=false;g.world.storm.userData.elapsed=4.83;});await page.waitForFunction(()=>window.__CINQ__.game.audio.thunderObserved.length>0,null,{timeout:40000,polling:50});
  assert.ok(await page.evaluate(()=>{const a=window.__CINQ__.game.audio;return a.thunderObserved[0].index===0&&a.stormRain.gain.gain.value>0&&a.ctx.state==='running'&&a.thunderBuffer&&a.thunderBuffer.getChannelData(0).some(value=>Math.abs(value)>.15)&&a.thunderNodes.size>0;}));
  await page.evaluate(()=>{const g=window.__CINQ__.game;g.state.setting('flash',false);g.world.storm.userData.elapsed=19.4;g.world.updateWeather(0,g.state.settings,g.player,g.yaw);g.state.paused=true;g.renderPaused=false;});
  assert.deepEqual(await page.evaluate(()=>{const d=window.__CINQ__.game.world.storm.userData;return [d.flashLevel,d.bolt.visible,d.light.intensity,d.skyIntensity];}),[0,false,0,1]);
  await page.evaluate(()=>{const g=window.__CINQ__.game;g.state.paused=false;g.startHouse(false,true);g.campaign.update(0);g.ui.loading(false);});
  const windowSky=await page.evaluate(()=>{let texture=null;window.__CINQ__.world.group.traverse(m=>{if(m.material?.map?.name==='opening-sky-window')texture=m.material.map;});if(!texture)return null;const c=texture.image.getContext('2d'),row=c.getImageData(0,150,texture.image.width,1).data;let red=0,blue=0;for(let i=0;i<row.length;i+=4){red+=row[i];blue+=row[i+2];}return {name:texture.name,red:red/(row.length/4),blue:blue/(row.length/4)};});
  assert.equal(windowSky.name,'opening-sky-window');assert.ok(windowSky.red<65);assert.ok(windowSky.blue>windowSky.red+10);
  await page.evaluate(()=>{const g=window.__CINQ__.game;g.player.set(0,0,22);g.campaign.update(0);g.world.updateWeather(0,g.state.settings,g.player,g.yaw);g.camera.position.set(0,1.65,22);g.camera.rotation.set(0,0,0);});
  assert.deepEqual(await page.evaluate(()=>{const g=window.__CINQ__.game;return [g.scene.background.name,g.world.stormActive,g.world.storm.visible,g.world.stormInside];}),['opening-sky-panorama',true,true,false]);
  await page.evaluate(()=>{const g=window.__CINQ__.game;g.state.paused=true;g.renderPaused=false;});await screenshot(page,'garden');
  await page.evaluate(()=>{const g=window.__CINQ__.game;g.state.paused=false;g.player.set(4.3,0,4.7);g.campaign.update(0);g.world.updateWeather(0,g.state.settings,g.player,g.yaw);});
  assert.equal(await page.evaluate(()=>window.__CINQ__.game.world.stormActive),false);assert.equal(await page.evaluate(()=>window.__CINQ__.game.scene.background.isColor),true);
  await page.evaluate(()=>{const g=window.__CINQ__.game;g.startSchool();g.world.updateWeather(0,g.state.settings,g.player,g.yaw);});assert.equal(await page.evaluate(()=>window.__CINQ__.game.world.stormActive),false);
  await page.evaluate(()=>{const g=window.__CINQ__.game;g.player.set(0,0,18);g.world.updateWeather(0,g.state.settings,g.player,g.yaw);g.camera.position.set(0,1.65,18);g.camera.rotation.set(0,0,0);g.ui.loading(false);document.querySelector('#chapter-intro').classList.add('hidden');g.state.paused=true;g.renderPaused=false;});
  assert.deepEqual(await page.evaluate(()=>{const g=window.__CINQ__.game;return [g.scene.background.name,g.world.stormActive,g.world.storm.visible];}),['opening-sky-panorama',true,true]);await screenshot(page,'school');
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);console.log('Storm: dark seamless sky, rain, lightning, delayed thunder, accessibility, bedroom window, garden and school courtyard passed.');console.log('Errors:',errors,'Warnings:',warnings);
} finally { await browser.close(); }
