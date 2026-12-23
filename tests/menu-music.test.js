import test from 'node:test';
import assert from 'node:assert/strict';
import { AudioEngine, MENU_MUSIC_URL } from '../src/audio.js';

function fixture(fetcher) {
  const sources=[];const state={phase:'menu',settings:{master:75,music:35,effects:75,voices:75}};
  const engine=new AudioEngine(state);const music={gain:{value:0}},menuMusicGain={gain:{value:0}};
  engine.music=music;engine.menuMusicGain=menuMusicGain;engine.master={gain:{value:0}};engine.effects={gain:{value:0}};engine.voices={gain:{value:0}};engine.drone={gain:{gain:{value:.025}}};engine.drone2={gain:{gain:{value:.015}}};
  engine.ctx={state:'running',resume:async()=>{engine.ctx.state='running';},decodeAudioData:async data=>({data}),createBufferSource(){const source={loop:false,started:false,stopped:false,disconnected:false,connect(target){this.target=target;},start(){this.started=true;},stop(){this.stopped=true;this.onended?.();},disconnect(){this.disconnected=true;}};sources.push(source);return source;}};
  globalThis.fetch=fetcher;
  return {engine,state,music,menuMusicGain,sources};
}

const response=()=>({ok:true,arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer});

test('la musique du menu se charge une fois, boucle et reprend sans doublon',async()=>{
  const previous=globalThis.fetch;let calls=0;const {engine,menuMusicGain,sources}=fixture(async url=>{assert.equal(url,MENU_MUSIC_URL);calls++;return response();});
  try {
    const first=engine.setMenuMusic(true);assert.equal(engine.setMenuMusic(true),first);await first;
    assert.equal(calls,1);assert.equal(sources.length,1);assert.equal(sources[0].loop,true);assert.equal(sources[0].started,true);assert.equal(sources[0].target,menuMusicGain);assert.equal(engine.drone.gain.gain.value,0);assert.equal(engine.drone2.gain.gain.value,0);
    await engine.setMenuMusic(false);assert.equal(sources[0].stopped,true);assert.equal(sources[0].disconnected,true);assert.equal(engine.menuMusicSource,null);assert.equal(engine.drone.gain.gain.value,.025);assert.equal(engine.drone2.gain.gain.value,.015);
    await engine.setMenuMusic(true);assert.equal(calls,1);assert.equal(sources.length,2);assert.equal(sources[1].started,true);
  } finally {globalThis.fetch=previous;}
});

test('un chargement en cours ne lance pas la musique après le départ du menu',async()=>{
  const previous=globalThis.fetch;let resolve;const {engine,sources}=fixture(()=>new Promise(r=>{resolve=r;}));
  try {
    const pending=engine.setMenuMusic(true);await engine.setMenuMusic(false);resolve(response());await pending;
    assert.equal(sources.length,0);assert.equal(engine.menuMusicSource,null);
  } finally {globalThis.fetch=previous;}
});

test('une musique absente ne casse pas le menu et peut être réessayée',async()=>{
  const previous=globalThis.fetch;let calls=0;const {engine,sources}=fixture(async()=>{calls++;return calls===1?{ok:false}:response();});
  try {
    await engine.setMenuMusic(true);assert.equal(sources.length,0);assert.equal(engine.menuMusicPromise,null);assert.match(engine.menuMusicError.message,/indisponible/);
    await engine.setMenuMusic(true);assert.equal(calls,2);assert.equal(sources.length,1);assert.equal(sources[0].started,true);assert.equal(engine.menuMusicError,null);
  } finally {globalThis.fetch=previous;}
});

test('le volume du menu est plus audible sans modifier celui du gameplay ni le silence',()=>{
  const previous=globalThis.fetch;const {engine,state,music,menuMusicGain}=fixture(async()=>response());
  try {
    engine.updateVolumes();assert.equal(music.gain.value,.35);assert.equal(menuMusicGain.gain.value,Math.sqrt(.35));assert.equal(engine.master.gain.value,.75);
    state.settings.music=0;engine.updateVolumes();assert.equal(menuMusicGain.gain.value,0);assert.equal(music.gain.value,0);
    state.settings.music=100;engine.updateVolumes();assert.equal(menuMusicGain.gain.value,1);assert.equal(music.gain.value,1);
    state.settings.master=0;engine.updateVolumes();assert.equal(engine.master.gain.value,0);assert.equal(engine.lastMaster,75);assert.equal(engine.lastMusic,100);
  } finally {globalThis.fetch=previous;}
});

test('un contexte suspendu peut être repris sans modifier le volume',async()=>{
  const previous=globalThis.fetch;const {engine,state}=fixture(async()=>response());let calls=0;
  try {
    engine.ctx.state='suspended';engine.ctx.resume=async()=>{calls++;engine.ctx.state='running';};engine.resume();await Promise.resolve();
    assert.equal(calls,1);assert.equal(engine.isRunning(),true);assert.equal(state.settings.master,75);assert.equal(engine.resumeError,false);
    engine.resume();assert.equal(calls,1);engine.ctx.state='interrupted';engine.ctx.resume=async()=>{throw new Error('bloqué');};engine.resume();await Promise.resolve();assert.equal(engine.resumeError,true);assert.equal(engine.isRunning(),false);
  } finally {globalThis.fetch=previous;}
});

test('arrêter le gameplay arrête aussi la musique du menu',async()=>{
  const previousFetch=globalThis.fetch,previousWindow=globalThis.window;globalThis.window={};const {engine,sources}=fixture(async()=>response());
  try {
    await engine.setMenuMusic(true);engine.stopGameplay();assert.equal(sources[0].stopped,true);assert.equal(engine.menuMusicSource,null);
  } finally {globalThis.fetch=previousFetch;if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow;}
});
