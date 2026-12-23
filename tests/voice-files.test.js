import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AudioEngine, VOICE_FILES } from '../src/audio.js';

function fixture(fetcher) {
  const state={phase:'house',settings:{master:75,music:35,effects:75,voices:75,subtitles:false}};
  const engine=new AudioEngine(state),sources=[];
  engine.voices={};engine.ctx={
    decodeAudioData:async data=>({data}),
    createBufferSource(){const source={playbackRate:{value:1},connect(){},start(){this.started=true;},stop(){this.stopped=true;}};sources.push(source);return source;},
    createBiquadFilter(){return {frequency:{value:0},connect(){}};},createGain(){return {gain:{value:0},connect(){}};},createStereoPanner(){return {pan:{value:0},connect(){}};},
  };
  globalThis.fetch=fetcher;return {engine,state,sources};
}
const response=(name,ok=true)=>({ok,headers:{get:()=>name.endsWith('.mp3')?'audio/mpeg':'audio/wav'},arrayBuffer:async()=>new TextEncoder().encode(name).buffer});

test('les MP3 Edge sont préférés et gardent leur débit original',async()=>{
  const previous=globalThis.fetch,calls=[];const {engine,sources}=fixture(async url=>{calls.push(url);return response(url);});
  try {assert.equal(await engine.playVoice('driver'),true);assert.deepEqual(calls,['/audio/driver.mp3']);assert.equal(sources[0].playbackRate.value,1);assert.equal(engine.voiceCache.get('driver').format,'mp3');}finally{globalThis.fetch=previous;}
});

test('les WAV existants restent utilisés si le MP3 manque ou ne se décode pas',async()=>{
  const previous=globalThis.fetch,calls=[];const {engine,sources}=fixture(async url=>{calls.push(url);return response(url,url.endsWith('.wav'));});
  try {assert.equal(await engine.playVoice('intro',{speaker:'Élise'}),true);assert.deepEqual(calls,['/audio/intro.mp3','/audio/intro.wav']);assert.equal(sources[0].playbackRate.value,1.04);assert.equal(engine.voiceCache.get('intro').format,'wav');}finally{globalThis.fetch=previous;}
  const otherCalls=[];const other=fixture(async url=>{otherCalls.push(url);return response(url);});other.engine.ctx.decodeAudioData=async data=>{if(new TextDecoder().decode(data).endsWith('.mp3'))throw new Error('invalid MP3');return {data};};
  try {assert.equal(await other.engine.playVoice('found'),true);assert.deepEqual(otherCalls,['/audio/found.mp3','/audio/found.wav']);assert.equal(other.sources[0].playbackRate.value,.92);}finally{globalThis.fetch=previous;}
});

test('les nouvelles répliques ont un nom de fichier et une requête partagée',async()=>{
  const previous=globalThis.fetch,calls=[];const {engine,sources}=fixture(async url=>{calls.push(url);await new Promise(resolve=>setTimeout(resolve,5));return response(url);});
  try {
    assert.equal(VOICE_FILES['Installez-vous. On repart.'],'driver');assert.equal(VOICE_FILES['Quatre coups. Puis le silence. Le dernier chiffre est quatre.'],'cassette-code');assert.equal(VOICE_FILES['Tu crois que la voix est la sienne ?'],'old-building');assert.equal(Object.keys(VOICE_FILES).length,40);
    const a=engine.playVoice('driver'),b=engine.playVoice('driver');await Promise.all([a,b]);assert.deepEqual(calls,['/audio/driver.mp3']);assert.equal(sources.length,1);
  }finally{globalThis.fetch=previous;}
});

test('les 40 voix et l’épisode sont livrés en vrais MP3 jouables',()=>{
  for(const name of [...Object.values(VOICE_FILES),'episode_complet']){
    const data=readFileSync(new URL(`../public/audio/${name}.mp3`,import.meta.url));
    assert.ok(data.length>1000,`${name} est vide ou trop court`);
    assert.ok(data.subarray(0,3).toString()==='ID3'||(data[0]===0xff&&(data[1]&0xe0)===0xe0),`${name} n’a pas d’en-tête MP3`);
  }
});

test('une nouvelle réplique absente conserve la synthèse du navigateur',async()=>{
  const previousFetch=globalThis.fetch,previousWindow=globalThis.window,previousUtterance=globalThis.SpeechSynthesisUtterance,previousSynthesis=globalThis.speechSynthesis;
  const spoken=[];globalThis.window={speechSynthesis:{}};globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};globalThis.speechSynthesis={getVoices:()=>[],cancel(){},speak:utterance=>spoken.push(utterance.text)};
  const {engine}=fixture(async url=>response(url,false));
  try {engine.say('Installez-vous. On repart.',{speaker:'Le conducteur'});await new Promise(resolve=>setTimeout(resolve,10));assert.deepEqual(spoken,['Installez-vous. On repart.']);}
  finally {globalThis.fetch=previousFetch;if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow;if(previousUtterance===undefined)delete globalThis.SpeechSynthesisUtterance;else globalThis.SpeechSynthesisUtterance=previousUtterance;if(previousSynthesis===undefined)delete globalThis.speechSynthesis;else globalThis.speechSynthesis=previousSynthesis;}
});
