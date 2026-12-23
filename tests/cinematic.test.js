import test from 'node:test';
import assert from 'node:assert/strict';
import { WAKE_DURATION, SCREAM_DURATION, wakeFrame, screamerFrame } from '../src/cinematic.js';
import { State } from '../src/state.js';

const bed={x:-1.25,y:.92,z:.95},stand={x:-.1,y:0,z:.75};

test('le réveil passe par une fermeture des yeux, puis redresse progressivement la caméra',()=>{const initial=wakeFrame(.2,bed,stand),early=wakeFrame(2,bed,stand),closed=wakeFrame(2.65,bed,stand),middle=wakeFrame(4.2,bed,stand),end=wakeFrame(WAKE_DURATION,bed,stand);assert.ok(initial.dark>.9);assert.ok(early.dark<.7);assert.ok(closed.dark>early.dark);assert.ok(middle.dark<.5);assert.ok(middle.y>bed.y);assert.ok(end.y>middle.y);assert.equal(end.y,1.65);assert.ok(Math.abs(end.x-stand.x)<1e-9);assert.ok(Math.abs(end.z-stand.z)<1e-9);assert.equal(end.pitch,0);assert.equal(end.dark,0);assert.equal(end.blur,0);assert.equal(end.lid,0);assert.equal(end.caption,'');assert.equal(wakeFrame(3,bed,stand,false).roll,0);});

test('le sursaut est bref, se rapproche sans flash répétitif et respecte les mouvements désactivés',()=>{const start=screamerFrame(0,true),end=screamerFrame(SCREAM_DURATION,true),still=screamerFrame(SCREAM_DURATION,false);assert.ok(start.z>end.z);assert.equal(still.z,start.z);assert.equal(still.x,0);assert.equal(still.roll,0);assert.equal(start.progress,0);assert.equal(end.progress,1);assert.ok(end.z>.6);});

test('la sauvegarde distingue le prologue en cours, le réveil et le bus',()=>{const store=new Map();global.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};const s=new State();s.newGame();s.flags.prologueStarted=true;s.flags.prologueSeen=true;s.flags.prologueAwake=true;s.position={x:.3,y:0,z:.2};s.playerYaw=-.28;s.checkpoint();const restored=new State();assert.equal(restored.load(),true);assert.equal(restored.phase,'prologue');assert.deepEqual(restored.position,{x:.3,y:0,z:.2});assert.equal(restored.flags.prologueAwake,true);restored.flags.prologueComplete=true;restored.checkpoint();assert.equal(new State().load(),true);assert.equal(new State().phase,'menu');const bus=new State();bus.load();assert.equal(bus.phase,'bus');});
