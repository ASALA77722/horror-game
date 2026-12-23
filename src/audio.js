import * as THREE from 'three';
import { routeSound } from './atmosphere.js';
import { BRAKE_DURATION, STAND_START, GRANNY_RUN_START, GRANNY_RUN_END } from './opening-encounter.js';
import { APP_BASE_URL } from './base-url.js';

export const MENU_MUSIC_URL = `${APP_BASE_URL}audio/musique_pour_agent.mp3`;
export const VOICE_FILES = {
  'Papa… c’est Élise. La vieille dame m’a enfermée dans une cage. Elle habite la maison au bout de la route. S’il te plaît… viens me chercher.':'intro',
  'Un…':'un','Deux…':'deux','Trois…':'trois','Quatre…':'quatre','Cinq…':'cinq','Trouvé.':'found',
  'Tu ne retrouveras pas ta fille, Thomas.':'observed','Pourquoi tu cours ?':'why','Je sais que tu es là…':'hiding',
  'Papa, c’est moi.':'imitation','Tu peux sortir maintenant.':'exit','Elle est partie.':'gone','Je suis cachée dans la pièce à côté.':'next','Ouvre-moi, j’ai peur.':'open','Combien êtes-vous ?':'question',
  'Madame Veyre a emmené Élise. Elle la garde dans une cage, dans sa maison. Il faut retrouver la clé.':'tape',
  'Tu es venu pour ta fille…':'forgotten','Tu ne l’emmèneras pas.':'again','Tu crois qu’elle t’attend encore ?':'remember','Je voulais simplement jouer.':'play','Tu respires trop fort.':'breath','Tu te caches toujours au même endroit.':'place',
  'Elle t’attend depuis longtemps.':'wait','Je vais compter jusqu’à cinq.':'count','Ne regarde pas derrière toi.':'behind','Je suis juste à côté.':'beside','Tu peux ouvrir les yeux maintenant.':'eyes','Merci de ne pas m’avoir oubliée.':'thanks',
  'Élise… je vais te sortir de là.':'recognition','La maison de Madame Veyre est au-delà de l’école. Je dois retrouver Élise.':'bus-exit','Papa ! Je savais que tu viendrais.':'rescue','La clé de la cage. Je peux maintenant libérer Élise.':'key',
  'Installez-vous. On repart.':'driver','Quatre coups. Puis le silence. Le dernier chiffre est quatre.':'cassette-code','Tu crois que la voix est la sienne ?':'old-building',
  'Elle a emmené une petite fille. La maison est au bout de la route.':'children','La vieille dame marche à la même vitesse que le bus.':'bus-observation','Où… suis-je ?':'wake-where','Élise… je dois me lever.':'wake-elise',
};

export class AudioEngine {
  constructor(state) {
    this.state = state; this.ctx = null; this.master = null; this.music = null; this.effects = null; this.voices = null;
    this.sources = new Map(); this.lastStep = 0; this.lastHeartbeat = 0; this.enabled = false;this.generation=0;this.voiceRequest=0;this.paused=false;this.knockTimers=new Set();
    this.menuMusicSource=null;this.menuMusicBuffer=null;this.menuMusicPromise=null;this.menuMusicLoading=null;this.menuMusicRequest=0;this.menuMusicWanted=false;this.menuMusicDronesMuted=false;this.menuMusicError=null;this.menuMusicGain=null;this.onStatusChange=null;this.resumeError=false;this.lastMaster=state.settings.master>0?state.settings.master:75;this.lastMusic=state.settings.music>0?state.settings.music:35;
  }
  init() {
    if (this.ctx) { this.resume(); this.setMenuMusic(this.state.phase==='menu'); return; }
    const AudioCtx = window.AudioContext || window.webkitAudioContext; if (!AudioCtx) { this.resumeError=true;this.onStatusChange?.();return; }
    this.ctx = new AudioCtx();this.ctx.addEventListener?.('statechange',()=>{if(this.ctx.state==='running')this.resumeError=false;this.onStatusChange?.();});
    this.resume();this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
    this.effects = this.ctx.createGain(); this.effects.connect(this.master); this.voices = this.ctx.createGain(); this.voices.connect(this.master); this.music = this.ctx.createGain(); this.music.connect(this.master);
    this.menuMusicGain=this.ctx.createGain();this.menuMusicGain.connect(this.master);
    this.enabled = true; this.updateVolumes(); this.ambience(); this.setMenuMusic(this.state.phase==='menu');this.onStatusChange?.();
  }
  isRunning() { return !!this.ctx&&this.ctx.state==='running'; }
  resume() {
    if(!this.ctx||this.ctx.state==='closed')return;
    if(this.ctx.state==='running'){this.resumeError=false;return;}
    this.resumeError=false;const context=this.ctx;
    try { const result=context.resume?.();result?.catch?.(()=>{if(this.ctx===context){this.resumeError=true;this.onStatusChange?.();}}); } catch { if(this.ctx===context){this.resumeError=true;this.onStatusChange?.();} }
  }
  updateVolumes() {
    if (!this.ctx) return; const s=this.state.settings;
    if(s.master>0)this.lastMaster=s.master;if(s.music>0)this.lastMusic=s.music;
    this.master.gain.value=s.master/100;this.effects.gain.value=s.effects/100;this.voices.gain.value=s.voices/100;this.music.gain.value=s.music/100;
    // The supplied track has a quiet intro; use a perceptual curve only for the menu, preserving 0 and 100 and leaving gameplay music unchanged.
    if(this.menuMusicGain)this.menuMusicGain.gain.value=Math.sqrt(s.music/100);
  }
  loadMenuMusic() {
    if (this.menuMusicBuffer) return Promise.resolve(this.menuMusicBuffer);
    if (!this.menuMusicPromise) this.menuMusicPromise=fetch(MENU_MUSIC_URL).then(response=>{if(!response.ok)throw new Error('Musique du menu indisponible');return response.arrayBuffer();}).then(data=>this.ctx.decodeAudioData(data)).then(buffer=>{this.menuMusicBuffer=buffer;return buffer;}).catch(error=>{this.menuMusicPromise=null;throw error;});
    return this.menuMusicPromise;
  }
  setMenuMusic(active) {
    if (!active||this.state.phase!=='menu') {
      this.menuMusicWanted=false;this.menuMusicRequest++;this.menuMusicLoading=null;this.menuMusicError=null;
      if(this.menuMusicSource){const source=this.menuMusicSource;this.menuMusicSource=null;try{source.stop();}catch{}source.disconnect?.();}
      if(this.menuMusicDronesMuted){if(this.drone)this.drone.gain.gain.value=.025;if(this.drone2)this.drone2.gain.gain.value=.015;this.menuMusicDronesMuted=false;}
      return Promise.resolve();
    }
    this.menuMusicWanted=true;
    if(!this.ctx||!this.music)return Promise.resolve();
    if(this.menuMusicSource)return Promise.resolve();
    if(this.menuMusicLoading)return this.menuMusicLoading;
    this.menuMusicError=null;const request=++this.menuMusicRequest;
    this.menuMusicLoading=this.loadMenuMusic().then(buffer=>{
      if(request!==this.menuMusicRequest||!this.menuMusicWanted||this.state.phase!=='menu'||this.menuMusicSource)return;
      const source=this.ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(this.menuMusicGain||this.music);source.onended=()=>{if(this.menuMusicSource===source)this.menuMusicSource=null;};source.start();this.menuMusicSource=source;
      if(this.drone)this.drone.gain.gain.value=0;if(this.drone2)this.drone2.gain.gain.value=0;this.menuMusicDronesMuted=true;
    }).catch(error=>{if(request===this.menuMusicRequest&&this.menuMusicWanted&&this.state.phase==='menu')this.menuMusicError=error;}).finally(()=>{if(request===this.menuMusicRequest){this.menuMusicLoading=null;this.onStatusChange?.();}});
    this.onStatusChange?.();return this.menuMusicLoading;
  }
  noise(seconds = 2, volume = .08, frequency = 500, channel = 'effects') {
    if (!this.ctx) return; const ctx = this.ctx; const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate); const data = buffer.getChannelData(0); let last = 0;
    for (let i = 0; i < data.length; i++) { last = (last + Math.random() * .1 - .05) / 1.02; data[i] = last * 4; }
    const src = ctx.createBufferSource(); src.buffer = buffer; const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = frequency; const gain = ctx.createGain(); gain.gain.value = volume; src.connect(filter); filter.connect(gain); gain.connect(this[channel]); src.start(); return { src, gain, filter };
  }
  tone(freq, length = .3, volume = .05, type = 'sine', channel = 'effects', pan = 0) {
    if (!this.ctx) return; const ctx = this.ctx; const osc = ctx.createOscillator(); osc.type = type; osc.frequency.value = freq; const gain = ctx.createGain(); gain.gain.setValueAtTime(volume, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + length); const stereo = ctx.createStereoPanner(); stereo.pan.value = pan; osc.connect(gain); gain.connect(stereo); stereo.connect(this[channel]); osc.start(); osc.stop(ctx.currentTime + length);
  }
  spatialTone(freq,length=.3,volume=.08,position,listener,yaw=0) { if(!this.ctx||!position||!listener)return;const ctx=this.ctx,osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=freq;osc.type='triangle';gain.gain.setValueAtTime(volume,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+length);osc.connect(gain);if(ctx.createPanner){const p=ctx.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=1;p.maxDistance=28;if(p.positionX){p.positionX.value=position.x;p.positionY.value=position.y||0;p.positionZ.value=position.z;}else p.setPosition(position.x,position.y||0,position.z);if(ctx.listener.positionX){ctx.listener.positionX.value=listener.x;ctx.listener.positionY.value=1.6;ctx.listener.positionZ.value=listener.z;ctx.listener.forwardX.value=-Math.sin(yaw);ctx.listener.forwardY.value=0;ctx.listener.forwardZ.value=-Math.cos(yaw);ctx.listener.upY.value=1;}else if(ctx.listener.setPosition){ctx.listener.setPosition(listener.x,1.6,listener.z);ctx.listener.setOrientation(-Math.sin(yaw),0,-Math.cos(yaw),0,1,0);}gain.connect(p);p.connect(this.effects);}else{const pan=ctx.createStereoPanner();pan.pan.value=Math.max(-1,Math.min(1,(position.x-listener.x)/8));gain.connect(pan);pan.connect(this.effects);}osc.start();osc.stop(ctx.currentTime+length); }
  ambience() {
    if (!this.ctx) return; this.wind = this.noise(6, .08, 650); if (this.wind) { this.wind.src.loop = true; }
    this.engine = this.toneLoop(45, .015, 'sawtooth', 'effects'); this.engine.gain.gain.value = 0;
    if(this.ctx.createBiquadFilter){const filter=this.ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=155;filter.Q.value=.65;this.engine.osc.disconnect();this.engine.osc.connect(filter);filter.connect(this.engine.gain);this.engineFilter=filter;}
    this.busRattle=this.noise(4,0,235);if(this.busRattle)this.busRattle.src.loop=true;
    const rainBuffer=this.ctx.createBuffer(1,Math.ceil(this.ctx.sampleRate*4),this.ctx.sampleRate),rainData=rainBuffer.getChannelData(0);for(let i=0;i<rainData.length;i++)rainData[i]=(Math.random()*2-1)*.50;const rainSource=this.ctx.createBufferSource();rainSource.buffer=rainBuffer;rainSource.loop=true;const rainHigh=this.ctx.createBiquadFilter();rainHigh.type='highpass';rainHigh.frequency.value=680;const rainFilter=this.ctx.createBiquadFilter();rainFilter.type='lowpass';rainFilter.frequency.value=3600;const rainGain=this.ctx.createGain();rainGain.gain.value=0;rainSource.connect(rainHigh);rainHigh.connect(rainFilter);rainFilter.connect(rainGain);rainGain.connect(this.effects);rainSource.start();this.stormRain={src:rainSource,filter:rainFilter,high:rainHigh,gain:rainGain};
    this.drone = this.toneLoop(55, .025, 'sine', 'music'); this.drone2 = this.toneLoop(55.6, .015, 'sine', 'music');
  }
  toneLoop(freq, volume, type, channel) { const osc = this.ctx.createOscillator(); osc.frequency.value = freq; osc.type = type; const gain = this.ctx.createGain(); gain.gain.value = volume; osc.connect(gain); gain.connect(this[channel]); osc.start(); return { osc, gain }; }
  say(text, options = {}) {
    if (this.state.settings.subtitles) this.state.onSpeech?.(text, options.speaker || 'Madame Veyre', options.duration || 4500);
    if (!this.ctx) return;
    const file=VOICE_FILES[text];
    if(file){
      if(options.interrupt!==false&&this.voiceSource){try{this.voiceSource.stop();}catch{}}
      const generation=this.generation,pending=this.playVoice(file,options),request=this.voiceRequest;
      pending.then(played=>{if(played===false&&generation===this.generation&&request===this.voiceRequest&&this.state.phase!=='menu'&&!(this.paused&&this.stopVoice))this.speakText(text,options);});return;
    }
    this.speakText(text,options);
  }
  speakText(text,options={}) {
    if(typeof window==='undefined'||!('speechSynthesis' in window))return;const utterance=new SpeechSynthesisUtterance(text);utterance.lang='fr-FR';utterance.rate=options.rate||.78;utterance.pitch=options.pitch||.72;utterance.volume=this.state.settings.master/100*this.state.settings.voices/100*.8;const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.startsWith('fr'));if(voice)utterance.voice=voice;if(options.interrupt!==false)speechSynthesis.cancel();speechSynthesis.speak(utterance);
  }
  async loadVoice(file) {
    this.voiceCache??=new Map();this.voiceLoads??=new Map();if(this.voiceCache.has(file))return this.voiceCache.get(file);if(this.voiceLoads.has(file))return this.voiceLoads.get(file);
    const pending=(async()=>{for(const format of ['mp3','wav']){try{const response=await fetch(`${APP_BASE_URL}audio/${file}.${format}`);if(!response.ok||response.headers?.get?.('content-type')?.includes('text/html'))continue;const buffer=await this.ctx.decodeAudioData(await response.arrayBuffer());const voice={buffer,format};this.voiceCache.set(file,voice);return voice;}catch{}}return null;})();
    this.voiceLoads.set(file,pending);try{return await pending;}finally{if(this.voiceLoads.get(file)===pending)this.voiceLoads.delete(file);}
  }
  async playVoice(file,options={}) {
    const generation=this.generation,request=++this.voiceRequest;
    try {
      const voice=await this.loadVoice(file);if(!voice)return false;
      if(generation!==this.generation||request!==this.voiceRequest||this.state.phase==='menu'||(this.paused&&this.stopVoice))return null;
      const source=this.ctx.createBufferSource();source.buffer=voice.buffer;source.playbackRate.value=voice.format==='mp3'?1:options.speaker==='Élise'?1.04:.92;
      const filter=this.ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=options.speaker==='Cassette 05'?1600:3200;const gain=this.ctx.createGain();gain.gain.value=.65;const pan=this.ctx.createStereoPanner();pan.pan.value=options.pan||0;source.connect(filter);filter.connect(gain);gain.connect(pan);pan.connect(this.voices);source.start();this.voiceSource=source;return true;
    } catch {return false;}
  }
  stopGameplay() { this.setMenuMusic(false);this.stopScreamer();this.stopBusBrake();this.stopThunder();this.storm(false);this.generation++;this.voiceRequest++;this.radio(false);this.route(null);if(this.engine)this.engine.gain.gain.value=0;if(this.wind)this.wind.gain.gain.value=.08;if(this.voiceSource){try{this.voiceSource.stop();}catch{}this.voiceSource=null;}if('speechSynthesis' in window)speechSynthesis.cancel();for(const timer of this.knockTimers)clearTimeout(timer);this.knockTimers.clear();this.paused=false;this.stopVoice=false; }
  setPaused(paused,stopVoice=false) { if(this.paused===paused&&this.stopVoice===stopVoice)return;this.paused=paused;this.stopVoice=stopVoice;if(this.engine)this.engine.gain.gain.value=paused?0:this.state.phase==='bus'?.025+this.state.busSpeed*.0008:0;if(this.busRattle)this.busRattle.gain.gain.value=paused?0:this.routeStage?routeSound(this.routeStage,this.routeElapsed,this.state.busSpeed).rattle:0;if(this.radioSource)this.radioSource.gain.gain.value=paused?0:.028;if(this.wind)this.wind.gain.gain.value=paused?.02:this.routeStage?routeSound(this.routeStage,this.routeElapsed,this.state.busSpeed).wind:this.state.phase==='bus'?.13:.07;if(this.stormRain)this.stormRain.gain.gain.value=paused?0:this.stormRainLevel||0;if(paused){this.stopThunder();this.stopBusBrake();}if(paused&&stopVoice&&this.voiceSource){try{this.voiceSource.stop();}catch{}this.voiceSource=null;} }
  storm(active,inside=false) { this.stormRainLevel=active?(inside?.027:.065):0;if(!this.stormRain)return;this.stormRain.gain.gain.value=this.paused?0:this.stormRainLevel;this.stormRain.filter.frequency.value=inside?1450:3600; }
  thunder(event={}) {
    if(!this.ctx||this.paused)return false;const ctx=this.ctx,now=ctx.currentTime,duration=4.8,strength=Math.max(.3,Math.min(1,event.strength??1)),inside=!!event.inside,volume=strength*(inside?.27:.46),nodes=[];const track=node=>{nodes.push(node);return node;};
    if(!this.thunderBuffer){const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),data=buffer.getChannelData(0);let brown=0;for(let i=0;i<data.length;i++){const white=Math.random()*2-1,t=i/ctx.sampleRate;brown=(brown+white*.10)/1.025;data[i]=brown*2.6+white*.08+(t<.22?white*.35*Math.exp(-t*20):0);}this.thunderBuffer=buffer;}
    const source=track(ctx.createBufferSource());source.buffer=this.thunderBuffer;const low=track(ctx.createBiquadFilter());low.type='lowpass';low.frequency.value=inside?320:630;low.Q.value=.65;const gain=track(ctx.createGain());gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(volume,now+.10);gain.gain.linearRampToValueAtTime(volume*.52,now+.52);gain.gain.linearRampToValueAtTime(volume*.70,now+1.05);gain.gain.linearRampToValueAtTime(volume*.30,now+2.10);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);const pan=track(ctx.createStereoPanner());pan.pan.value=Math.max(-.75,Math.min(.75,event.pan||0));source.connect(low);low.connect(gain);gain.connect(pan);pan.connect(this.effects);
    const crack=track(ctx.createBiquadFilter());crack.type='highpass';crack.frequency.value=690;crack.Q.value=.6;const crackGain=track(ctx.createGain());crackGain.gain.setValueAtTime(.0001,now);crackGain.gain.linearRampToValueAtTime(inside?.025:.095,now+.045);crackGain.gain.exponentialRampToValueAtTime(.0001,now+.35);source.connect(crack);crack.connect(crackGain);crackGain.connect(pan);
    const rumble=track(ctx.createOscillator());rumble.type='sine';rumble.frequency.setValueAtTime(51,now);rumble.frequency.exponentialRampToValueAtTime(29,now+3.8);const rumbleGain=track(ctx.createGain());rumbleGain.gain.setValueAtTime(.0001,now);rumbleGain.gain.linearRampToValueAtTime(volume*.26,now+.16);rumbleGain.gain.exponentialRampToValueAtTime(.0001,now+4.2);rumble.connect(rumbleGain);rumbleGain.connect(pan);rumble.start(now);rumble.stop(now+4.3);source.start(now);source.stop(now+duration);
    this.thunderNodes??=new Set();this.thunderNodes.add(nodes);source.onended=()=>{this.thunderNodes?.delete(nodes);for(const node of nodes)try{node.disconnect();}catch{}};return true;
  }
  stopThunder() { if(!this.thunderNodes)return;for(const nodes of this.thunderNodes)for(const node of nodes){try{if(node.stop)node.stop();node.disconnect();}catch{}}this.thunderNodes.clear(); }
  route(stage,elapsed=0,speed=0) {
    const changed=stage!==this.routeStage;this.routeStage=stage;this.routeElapsed=elapsed;
    if(changed)this.routeCues=new Set();if(changed&&stage!=='running')this.stopBusBrake();if(!stage)this.storm(false);if(!this.ctx)return;
    const sound=routeSound(stage||'off',elapsed,speed);
    if(this.engine){this.engine.gain.gain.value=this.paused?0:sound.engine;if(this.engine.osc?.frequency)this.engine.osc.frequency.value=sound.frequency;if(this.engineFilter)this.engineFilter.frequency.value=125+sound.frequency*1.3;}
    if(this.busRattle)this.busRattle.gain.gain.value=this.paused?0:sound.rattle;
    if(this.wind){this.wind.gain.gain.value=this.paused?.02:stage?sound.wind:.08;this.wind.filter.frequency.value=stage==='running'?390:stage==='ride'||stage==='drive'?520:650;}
    if(this.paused||!stage)return;
    if(changed&&stage==='boarding'){this.noise(.70,.075,480);this.tone(122,.40,.035,'triangle','effects',.3);}
    if(changed&&stage==='ride'){this.noise(.38,.055,420);}
    if(stage==='ride'&&elapsed>3.2&&!this.routeCues.has('radio-knock')){this.routeCues.add('radio-knock');this.tone(89,.25,.032,'triangle','effects',.72);}
    if(stage==='running'){
      const cue=(name,at,window,fn)=>{if(elapsed<at||elapsed>at+window||this.routeCues.has(name))return;this.routeCues.add(name);fn();};
      cue('brake',0,BRAKE_DURATION+.6,()=>this.busBrake());
      cue('stand',STAND_START+.08,.65,()=>this.seatCreak());
      cue('stand-step-1',STAND_START+.66,.55,()=>this.step(0,false,-.18,'metal'));
      cue('stand-step-2',STAND_START+1.10,.55,()=>this.step(0,false,.18,'metal'));
      for(let i=0;i<8;i++){const at=GRANNY_RUN_START+.55+i*.46;if(at>GRANNY_RUN_END-.25)break;cue(`woman-step-${i}`,at,.38,()=>this.grannyFootstep(i%2?-.08:.30));}
    }
  }
  busBrake() {
    if(!this.ctx||this.paused)return false;const ctx=this.ctx,now=ctx.currentTime,group=[];const track=node=>{group.push(node);return node;};
    if(!this.brakeBuffer){const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*1.65),ctx.sampleRate),data=buffer.getChannelData(0);let brown=0;for(let i=0;i<data.length;i++){const white=Math.random()*2-1;brown=(brown+white*.16)/1.08;data[i]=white*.72+brown*1.2;}this.brakeBuffer=buffer;}
    const pan=track(ctx.createStereoPanner());pan.pan.value=-.12;pan.connect(this.effects);
    const noise=(type,freq,q,points)=>{const src=track(ctx.createBufferSource());src.buffer=this.brakeBuffer;const filter=track(ctx.createBiquadFilter());filter.type=type;filter.frequency.setValueAtTime(freq,now);if(type==='bandpass')filter.frequency.exponentialRampToValueAtTime(620,now+1.2);filter.Q.value=q;const gain=track(ctx.createGain());gain.gain.setValueAtTime(.0001,now);for(const [time,value] of points)gain.gain.linearRampToValueAtTime(value,now+time);src.connect(filter);filter.connect(gain);gain.connect(pan);src.start(now);src.stop(now+1.65);return src;};
    const skid=noise('bandpass',1950,1.1,[[.035,.34],[.20,.27],[.56,.18],[1.05,.08],[1.48,.0001]]);
    noise('highpass',1550,.7,[[.12,.025],[.30,.13],[.52,.08],[1.15,.025],[1.55,.0001]]);
    const tone=(type,frequency,end,volume,delay,duration)=>{const osc=track(ctx.createOscillator());osc.type=type;osc.frequency.setValueAtTime(frequency,now+delay);osc.frequency.exponentialRampToValueAtTime(end,now+delay+duration);const gain=track(ctx.createGain());gain.gain.setValueAtTime(.0001,now);gain.gain.setValueAtTime(.0001,now+delay);gain.gain.linearRampToValueAtTime(volume,now+delay+.018);gain.gain.exponentialRampToValueAtTime(.0001,now+delay+duration);osc.connect(gain);gain.connect(pan);osc.start(now+delay);osc.stop(now+delay+duration+.02);};
    tone('triangle',930,690,.115,0,1.08);tone('sawtooth',1430,850,.035,.08,.75);tone('sine',105,34,.34,.025,.52);tone('triangle',235,115,.12,.12,.35);tone('sine',78,32,.17,.31,.40);
    this.brakeNodes=group;skid.onended=()=>{if(this.brakeNodes===group)this.brakeNodes=null;for(const node of group)try{node.disconnect();}catch{}};return true;
  }
  stopBusBrake() { if(!this.brakeNodes)return;for(const node of this.brakeNodes){try{if(node.stop)node.stop();node.disconnect();}catch{}}this.brakeNodes=null; }
  seatCreak() { if(!this.ctx||this.paused)return;const sound=this.noise(.35,.065,680);if(!sound)return;const now=this.ctx.currentTime;sound.gain.gain.setValueAtTime(.0001,now);sound.gain.gain.linearRampToValueAtTime(.075,now+.06);sound.gain.gain.exponentialRampToValueAtTime(.0001,now+.34);this.tone(147,.28,.045,'triangle','effects',-.3); }
  grannyFootstep(pan=.3) { if(!this.ctx||this.paused)return;const sound=this.noise(.15,.065,420);if(!sound)return;const now=this.ctx.currentTime;sound.gain.gain.setValueAtTime(.0001,now);sound.gain.gain.linearRampToValueAtTime(.075,now+.025);sound.gain.gain.exponentialRampToValueAtTime(.0001,now+.14);this.tone(63,.17,.075,'triangle','effects',pan); }
  screamer() { if(!this.ctx)return;this.stopScreamer();const ctx=this.ctx,now=ctx.currentTime,group=[];const track=(node)=>{group.push(node);return node;};const gain=track(ctx.createGain());gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.64,now+.025);gain.gain.exponentialRampToValueAtTime(.28,now+.24);gain.gain.exponentialRampToValueAtTime(.0001,now+.87);const compressor=track(ctx.createDynamicsCompressor());compressor.threshold.value=-13;compressor.knee.value=14;compressor.ratio.value=8;compressor.attack.value=.002;compressor.release.value=.14;gain.connect(compressor);compressor.connect(this.effects);
    const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.9),ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++){const t=i/ctx.sampleRate;data[i]=(Math.random()*2-1)*(.52+.48*Math.sin(t*84)**2);}const noise=track(ctx.createBufferSource());noise.buffer=buffer;const band=track(ctx.createBiquadFilter());band.type='bandpass';band.frequency.value=1550;band.Q.value=.8;const ng=track(ctx.createGain());ng.gain.value=.65;noise.connect(band);band.connect(ng);ng.connect(gain);noise.start(now);noise.stop(now+.9);
    const scream=track(ctx.createOscillator());scream.type='sawtooth';scream.frequency.setValueAtTime(390,now);scream.frequency.exponentialRampToValueAtTime(820,now+.09);scream.frequency.exponentialRampToValueAtTime(260,now+.32);scream.frequency.exponentialRampToValueAtTime(510,now+.52);scream.frequency.exponentialRampToValueAtTime(110,now+.8);const formant=track(ctx.createBiquadFilter());formant.type='peaking';formant.frequency.value=1250;formant.Q.value=2.4;formant.gain.value=8;const sg=track(ctx.createGain());sg.gain.value=.22;scream.connect(formant);formant.connect(sg);sg.connect(gain);scream.start(now);scream.stop(now+.9);
    const low=track(ctx.createOscillator());low.type='sine';low.frequency.setValueAtTime(77,now);low.frequency.exponentialRampToValueAtTime(31,now+.45);const lg=track(ctx.createGain());lg.gain.value=.75;low.connect(lg);lg.connect(gain);low.start(now);low.stop(now+.9);
    const edge=track(ctx.createOscillator());edge.type='triangle';edge.frequency.setValueAtTime(1180,now);edge.frequency.exponentialRampToValueAtTime(1730,now+.06);edge.frequency.exponentialRampToValueAtTime(680,now+.3);const eg=track(ctx.createGain());eg.gain.value=.13;edge.connect(eg);eg.connect(gain);edge.start(now);edge.stop(now+.75);this.screamNodes=group;noise.onended=()=>{if(this.screamNodes===group)this.screamNodes=null;for(const node of group)try{node.disconnect();}catch{}}; }
  stopScreamer() { if(!this.screamNodes)return;for(const node of this.screamNodes){try{if(node.stop)node.stop();node.disconnect();}catch{}}this.screamNodes=null; }
  wakeBreath() { if(!this.ctx)return;const sound=this.noise(.75,.08,540);if(!sound)return;const now=this.ctx.currentTime;sound.gain.gain.setValueAtTime(.0001,now);sound.gain.gain.linearRampToValueAtTime(.11,now+.2);sound.gain.gain.exponentialRampToValueAtTime(.0001,now+.72);this.tone(51,.28,.12,'sine'); }
  click() { this.tone(190, .09, .08, 'triangle'); }
  knock() { for (let i = 0; i < 5; i++) { const timer=setTimeout(() => {this.knockTimers.delete(timer);if(this.state.phase==='menu'||this.paused)return;this.tone(95,.14,.16,'triangle');this.noise(.13,.24,280);},i*360);this.knockTimers.add(timer); } }
  step(distance = 0, monster = false, pan = 0, surface = 'wood') { if (!this.ctx) return; const now = this.ctx.currentTime; if (now - this.lastStep < .28) return; this.lastStep = now; const profile={wood:[92,380,.09],tile:[125,700,.075],stone:[78,280,.085],metal:[155,950,.1],grass:[65,180,.055]}[surface]||[92,380,.09];const gain = monster ? Math.max(.015, .2 - distance * .008) : profile[2]; this.noise(.12, gain, monster ? 180 : profile[1]); this.tone(monster ? 67 : profile[0], .16, gain * .65, 'triangle', 'effects', pan); }
  heartbeat(fear) { if (!this.ctx) return; const now = this.ctx.currentTime; const interval = 1.1 - fear * .55; if (now - this.lastHeartbeat < interval) return; this.lastHeartbeat = now; this.tone(49, .22, .09 + fear * .14, 'sine'); setTimeout(() => {if(!this.paused&&this.state.phase!=='menu')this.tone(43,.2,.07+fear*.1,'sine');},140); }
  radio(on) { if (!this.ctx) return; if (this.radioSource) { this.radioSource.src.stop(); this.radioSource = null; } if(this.radioInterval)clearInterval(this.radioInterval);if (on) { this.radioSource = this.noise(8, .028, 1200); this.radioSource.src.loop = true;const notes=[164.81,155.56,196,164.81,130.81,146.83,164.81,123.47];let index=0;const play=()=>{if(!this.paused)this.tone(notes[index++%notes.length],.85,.014,'triangle','music',index%3===0?-.18:.12);};play();this.radioInterval=setInterval(play,1120); } }
  update(dt, position, monster) {
    if (!this.ctx) return; this.updateVolumes();if(this.paused)return;
    if (this.engine) this.engine.gain.gain.value = this.state.phase === 'bus' ? .025 + this.state.busSpeed * .0008 : 0;
    if (this.wind) { const region=this.state.zone?.region;const level=this.state.phase==='bus'?.13:this.state.phase==='prologue'?.035:region==='forest'?.13:region==='garden'?.09:region==='cellar'?.018:region==='tunnels'?.012:region==='attic'?.045:.035;this.wind.gain.gain.value=level;this.wind.filter.frequency.value=(region==='cellar'||region==='tunnels'?280:650)-this.state.fear*220; }this.effects.gain.value=this.state.settings.effects/100*(1-this.state.fear*.2);if(this.drone&&this.state.zone){const region=this.state.zone.region;this.drone.gain.gain.value=region==='cellar'||region==='tunnels'?.035:region==='forest'?.025:.012;this.drone2.gain.gain.value=region==='cellar'||region==='tunnels'?.02:.008;}
    if(this.routeStage&&(this.state.phase==='opening'||this.state.phase==='bus'))this.route(this.routeStage,this.routeElapsed,this.state.busSpeed);
    if (this.state.fear > .12) this.heartbeat(this.state.fear);
    if ((this.state.phase === 'school'||this.state.phase === 'house') && monster && position) { const distance = position.distanceTo(monster.position); if (distance < 17 && monster.visible && monster.userData.moving) { const delta=monster.position.clone().sub(position);const pan=Math.sin(Math.atan2(delta.x,delta.z)-(this.state.playerYaw||0));this.step(distance,true,pan); } }
  }
}
