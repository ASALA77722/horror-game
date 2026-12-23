import assert from 'node:assert/strict';
import { launchBrowser } from './browser.mjs';
import { VOICE_FILES } from '../src/audio.js';

const browser=await launchBrowser();
const base='http://127.0.0.1:5173';

try {
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  page.setDefaultTimeout(30000);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base,{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.__CINQ__?.game?.audio);
  await page.locator('.sound-toggle').click();
  await page.waitForFunction(()=>window.__CINQ__.game.audio.ctx?.state==='running');
  await page.locator('[data-action="start"]').click();
  await page.waitForFunction(()=>window.__CINQ__.state.phase!=='menu'&&window.__CINQ__.game.audio.menuMusicSource===null);
  await page.evaluate(()=>{const a=window.__CINQ__.game.audio,s=window.__CINQ__.state.settings;s.effects=0;s.music=0;s.voices=75;a.updateVolumes();a.setMenuMusic(false);});

  const decoded=await page.evaluate(async names=>{
    const a=window.__CINQ__.game.audio,results={};
    for(const name of names){
      const response=await fetch(`/audio/${name}.mp3`);if(!response.ok)throw new Error(`${name}: HTTP ${response.status}`);
      const data=await response.arrayBuffer(),buffer=await a.ctx.decodeAudioData(data),samples=buffer.getChannelData(0);
      let sum=0,peak=0;for(let i=0;i<samples.length;i+=8){sum+=samples[i]*samples[i];peak=Math.max(peak,Math.abs(samples[i]));}
      results[name]={duration:buffer.duration,channels:buffer.numberOfChannels,rms:Math.sqrt(sum/Math.ceil(samples.length/8)),peak};
    }
    return results;
  },[...Object.values(VOICE_FILES),'episode_complet']);
  assert.equal(Object.keys(decoded).length,41);
  for(const [name,stats] of Object.entries(decoded)){
    assert.ok(stats.duration>.35,`${name}: trop court (${stats.duration})`);
    assert.equal(stats.channels,1,`${name}: le MP3 doit être mono`);
    assert.ok(stats.rms>.015,`${name}: signal trop faible (${stats.rms})`);
    assert.ok(stats.peak>.15,`${name}: pas de pic audible (${stats.peak})`);
  }
  assert.ok(decoded.episode_complet.duration>90&&decoded.episode_complet.duration<180,'épisode incomplet ou anormalement long');

  const playback=await page.evaluate(async()=>{
    const a=window.__CINQ__.game.audio,analyser=a.ctx.createAnalyser(),data=new Float32Array(2048);analyser.fftSize=data.length;a.master.connect(analyser);
    a.say('Installez-vous. On repart.',{speaker:'Le conducteur',interrupt:true});
    for(let i=0;i<60&&!a.voiceSource;i++)await new Promise(resolve=>setTimeout(resolve,50));
    if(!a.voiceSource)throw new Error('le jeu n’a pas lancé la voix du conducteur');
    const voice={format:a.voiceCache.get('driver')?.format,duration:a.voiceSource.buffer?.duration,rate:a.voiceSource.playbackRate.value};
    let peak=0;for(let i=0;i<12;i++){await new Promise(resolve=>setTimeout(resolve,100));analyser.getFloatTimeDomainData(data);const rms=Math.sqrt(data.reduce((sum,value)=>sum+value*value,0)/data.length);peak=Math.max(peak,rms);}
    a.master.disconnect(analyser);a.voiceSource.stop();a.voiceSource=null;return {...voice,peak};
  });
  assert.equal(playback.format,'mp3');assert.ok(playback.duration>1);assert.equal(playback.rate,1);assert.ok(playback.peak>.01,`aucune voix audible à la sortie du jeu (${playback.peak})`);
  const children=await page.evaluate(async()=>{const a=window.__CINQ__.game.audio;return {played:await a.playVoice('children',{speaker:'Enfants'}),format:a.voiceCache.get('children')?.format};});
  assert.deepEqual(children,{played:true,format:'mp3'});
  assert.deepEqual(errors,[]);
  console.log(`Voices: 40 MP3 + episode decoded (${decoded.episode_complet.duration.toFixed(1)} s); conductor reached the game master at RMS ${playback.peak.toFixed(3)}; children MP3 played.`);
  await page.close();
} finally {await browser.close();}
