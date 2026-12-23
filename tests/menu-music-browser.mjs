import assert from 'node:assert/strict';
import { launchBrowser } from './browser.mjs';

const browser=await launchBrowser();
const base='http://127.0.0.1:5173';

async function open(options={}) {
  const page=await browser.newPage({viewport:{width:1280,height:800},...options});
  page.setDefaultTimeout(30000);const errors=[],requests=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(request.url().includes('musique_pour_agent.mp3'))requests.push(request.url());});
  await page.goto(base,{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.__CINQ__?.game?.audio);
  return {page,errors,requests};
}

async function playing(page) {
  await page.waitForFunction(()=>{const a=window.__CINQ__.game.audio;return a.ctx?.state==='running'&&a.menuMusicSource?.loop===true&&a.menuMusicBuffer?.duration>1;});
}

async function output(page) {
  return page.evaluate(async()=>{
    const a=window.__CINQ__.game.audio,analyser=a.ctx.createAnalyser(),data=new Float32Array(2048);analyser.fftSize=data.length;a.master.connect(analyser);
    let peak=0;for(let i=0;i<10;i++){await new Promise(resolve=>setTimeout(resolve,180));analyser.getFloatTimeDomainData(data);const rms=Math.sqrt(data.reduce((sum,value)=>sum+value*value,0)/data.length);peak=Math.max(peak,rms);}
    a.master.disconnect(analyser);return peak;
  });
}

try {
  const {page,errors,requests}=await open();
  assert.equal(await page.locator('.sound-toggle').innerText(),'ACTIVER LE SON');
  await page.locator('.sound-toggle').click();await playing(page);
  assert.equal(await page.locator('.sound-toggle').innerText(),'SON ACTIVÉ');
  assert.equal(await page.locator('.sound-toggle').getAttribute('aria-pressed'),'true');
  const first=await page.evaluate(()=>{const a=window.__CINQ__.game.audio;return {duration:a.menuMusicBuffer.duration,channels:a.menuMusicBuffer.numberOfChannels,master:a.master.gain.value,music:a.menuMusicGain.gain.value};});
  assert.ok(first.duration>20&&first.duration<30);assert.equal(first.channels,2);assert.equal(first.master,.75);assert.ok(Math.abs(first.music-Math.sqrt(.35))<.00001);
  assert.ok(await output(page)>.01,'no audible signal reached the master output');
  await page.evaluate(()=>window.__CINQ__.game.audio.ctx.suspend());
  await page.waitForFunction(()=>document.querySelector('.sound-toggle').innerText==='ACTIVER LE SON');
  await page.locator('.sound-toggle').click();await playing(page);
  assert.equal(await page.locator('.sound-toggle').innerText(),'SON ACTIVÉ');assert.equal(await page.evaluate(()=>window.__CINQ__.game.audio.master.gain.value),.75);
  assert.ok(await output(page)>.01,'no audible signal after resuming a suspended context');
  await page.locator('.sound-toggle').click();assert.equal(await page.locator('.sound-toggle').innerText(),'SON COUPÉ');assert.equal(await page.evaluate(()=>window.__CINQ__.game.audio.master.gain.value),0);
  await page.locator('.sound-toggle').click();assert.equal(await page.locator('.sound-toggle').innerText(),'SON ACTIVÉ');assert.equal(await page.evaluate(()=>window.__CINQ__.game.audio.master.gain.value),.75);
  await page.locator('[data-action="settings"]').click();
  await page.locator('[data-setting="master"]').evaluate(el=>{el.value='42';el.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.locator('[data-setting="music"]').evaluate(el=>{el.value='0';el.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await page.locator('.sound-toggle').innerText(),'MUSIQUE COUPÉE');
  await page.locator('[data-action="close"]').click();await page.locator('.sound-toggle').click();
  assert.equal(await page.locator('.sound-toggle').innerText(),'SON ACTIVÉ');assert.equal(await page.evaluate(()=>window.__CINQ__.state.settings.music),35);
  await page.locator('.sound-toggle').click();await page.locator('.sound-toggle').click();assert.ok(Math.abs(await page.evaluate(()=>window.__CINQ__.game.audio.master.gain.value)-.42)<.00001);
  await page.locator('[data-action="start"]').click();await page.waitForFunction(()=>window.__CINQ__.state.phase==='opening'&&window.__CINQ__.game.audio.menuMusicSource===null);
  await page.keyboard.press('Escape');await page.locator('[data-action="menu"]').click();await playing(page);
  assert.equal(requests.length,1);assert.deepEqual(errors,[]);await page.close();

  const mobile=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const box=await mobile.page.locator('.sound-toggle').boundingBox();assert.ok(box.height>=44);
  await mobile.page.locator('.sound-toggle').tap();await playing(mobile.page);assert.equal(await mobile.page.locator('.sound-toggle').innerText(),'SON ACTIVÉ');assert.deepEqual(mobile.errors,[]);await mobile.page.close();

  const retry=await browser.newPage({viewport:{width:1280,height:800}});retry.setDefaultTimeout(30000);let attempts=0;
  await retry.route('**/audio/musique_pour_agent.mp3',route=>{attempts++;return attempts===1?route.fulfill({status:503,body:'temporary'}):route.continue();});
  await retry.goto(base,{waitUntil:'networkidle'});await retry.waitForFunction(()=>window.__CINQ__?.game?.audio);
  await retry.locator('.sound-toggle').click();await retry.waitForFunction(()=>document.querySelector('.sound-toggle').innerText==='RÉESSAYER LE SON');
  await retry.locator('.sound-toggle').click();await playing(retry);assert.equal(attempts,2);assert.equal(await retry.locator('.sound-toggle').innerText(),'SON ACTIVÉ');assert.equal(await retry.evaluate(()=>window.__CINQ__.game.audio.master.gain.value),.75);await retry.close();
  console.log('Menu music: real MP3 decoded and audible, suspended context resumed without muting, settings/mute restored, gameplay stop/menu resume, mobile tap, retry and single fetch verified.');
} finally {await browser.close();}
