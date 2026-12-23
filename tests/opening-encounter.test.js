import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { AudioEngine } from '../src/audio.js';
import { RemotePlayers } from '../src/players.js';
import { routeSound } from '../src/atmosphere.js';
import { RUNNING_DURATION, BRAKE_DURATION, STAND_START, STAND_DURATION, GRANNY_RUN_START, GRANNY_RUN_END, grannyFrame, runningFrame } from '../src/opening-encounter.js';

const seat={x:-.88,y:1.48,z:.25};

test('le freinage est brutal, puis le personnage se lève dans l’allée et regarde devant',()=>{
  const start=runningFrame(0,seat),braking=runningFrame(.35,seat),stopped=runningFrame(BRAKE_DURATION+.05,seat),standing=runningFrame(STAND_START+STAND_DURATION+.1,seat);
  assert.equal(RUNNING_DURATION,7);assert.equal(start.speed,28);assert.equal(start.busZ,-10);assert.equal(start.camera.y,seat.y);assert.equal(start.camera.z,seat.z-10);assert.ok(braking.speed<start.speed*.6);assert.ok(runningFrame(.65,seat).speed<start.speed*.25);assert.ok(braking.busZ<start.busZ-2);assert.equal(stopped.speed,0);assert.equal(stopped.busZ,-12.8);assert.equal(stopped.standing,false);assert.ok(standing.standing);assert.ok(standing.camera.y>2.05);assert.ok(Math.abs(standing.camera.x)<.2);assert.ok(standing.camera.z<stopped.camera.z);assert.ok(Math.abs(standing.camera.yaw)<.25);assert.ok(Math.abs(standing.camera.pitch)<.15);assert.deepEqual(runningFrame(RUNNING_DURATION,seat),runningFrame(RUNNING_DURATION+2,seat));
  const disabled=runningFrame(.2,seat,0,false);assert.equal(disabled.camera.roll,0);assert.equal(disabled.camera.pitch,0);assert.ok(runningFrame(.2,seat).camera.roll!==0);
});

test('la mamie court vers le bus avec des jambes et des bras animés avant le screamer',()=>{
  const initial=grannyFrame(0),running=grannyFrame(3.8),end=grannyFrame(GRANNY_RUN_END),hold=grannyFrame(RUNNING_DURATION);
  assert.equal(initial.stride,0);assert.equal(initial.run,0);assert.ok(initial.z<-20);assert.ok(running.run>.3&&running.run<.8);assert.equal(running.stride,1);assert.ok(running.z>initial.z+2);assert.ok(running.x<initial.x);assert.ok(running.lean>.1);assert.equal(end.run,1);assert.equal(end.stride,0);assert.equal(end.z,hold.z);assert.ok(end.z>-18.1);assert.equal(end.yaw,0);assert.ok(GRANNY_RUN_START>STAND_START&&GRANNY_RUN_END<RUNNING_DURATION);
  assert.ok(Math.abs(grannyFrame(3.8).y-grannyFrame(3.87).y)>.01);
});

test('les quatre passagers ont des positions debout distinctes et le son baisse après le frein',()=>{
  const positions=[0,1,2,3].map(index=>runningFrame(3,{x:index%2?.88:-.88,y:1.48,z:index<2?.25:1.3},index));
  assert.equal(new Set(positions.map(f=>`${f.camera.x},${f.camera.z}`)).size,4);assert.ok(positions.every(f=>Math.abs(f.camera.x)<.2&&f.standing));
  const before=routeSound('running',0),after=routeSound('running',BRAKE_DURATION);assert.ok(before.engine>after.engine*3);assert.ok(before.frequency>after.frequency+20);assert.ok(before.rattle>after.rattle*3);
});

test('les avatars distants se lèvent aussi, sans changer les places ni la synchronisation',()=>{
  const previous=globalThis.document;globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})})};
  try{
    const scene=new THREE.Scene(),remote=new RemotePlayers(scene),room={players:[{id:'local',index:0,boarded:true},{id:'remote',index:1,boarded:true,name:'Camille'}]},world={seat:index=>new THREE.Vector3(index%2?.88:-.88,1.48,.25),busGroup:{position:{z:-10}}};
    remote.sync(room,'local','opening',world,'running',0);const entry=remote.players.get('remote');assert.equal(entry.standing,false);assert.equal(entry.group.children[0].position.y,1.43);remote.sync(room,'local','opening',world,'running',3);assert.equal(entry.standing,true);assert.equal(entry.group.children[0].position.y,1.62);assert.ok(entry.target.y>.4);assert.ok(Math.abs(entry.target.x)<.2);assert.ok(entry.target.z<-13);remote.clear();
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('le freinage, le siège et les pas sont joués une fois dans l’ordre et sans replay tardif',()=>{
  const engine=new AudioEngine({settings:{}}),events=[];engine.ctx={};engine.noise=()=>null;engine.tone=()=>{};engine.busBrake=()=>events.push('brake');engine.seatCreak=()=>events.push('stand');engine.step=()=>events.push('player-step');engine.grannyFootstep=()=>events.push('granny-step');
  engine.route('running',0);engine.route('running',.2);engine.route('running',STAND_START+.1);engine.route('running',STAND_START+.7);engine.route('running',STAND_START+1.15);engine.route('running',GRANNY_RUN_START+.6);engine.route('running',GRANNY_RUN_START+.65);assert.deepEqual(events,['brake','stand','player-step','player-step','granny-step']);
  engine.route('ride',0);engine.route('running',6);assert.equal(events.length,5);
});
