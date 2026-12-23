import test from 'node:test';
import assert from 'node:assert/strict';
import { BUS_ARRIVAL_DELAY, BUS_ARRIVAL_DURATION, BOARDING_DURATION, BUS_DOOR, nearBusDoor, distanceToBusDoor, boardingFrame } from '../src/boarding.js';
import { createBus, setBusDoors, updateBusDoors } from '../src/bus.js';

const start={x:2.35,y:1.65,z:-2.5,yaw:.35,pitch:.02};
const seat={x:-.88,y:1.48,z:.25};

test('le bus arrive automatiquement et la montée exige la proximité de la porte',()=>{
  assert.equal(BUS_ARRIVAL_DELAY,7);assert.equal(BUS_ARRIVAL_DURATION,4);
  assert.equal(nearBusDoor({x:3.3,z:2.5}),false);assert.equal(nearBusDoor({x:BUS_DOOR.x,z:BUS_DOOR.z}),true);assert.equal(nearBusDoor({x:2.6,z:-2.65}),true);assert.equal(nearBusDoor({x:0,z:-2.65}),false);assert.equal(nearBusDoor({x:2,z:1}),false);assert.equal(nearBusDoor(null),false);assert.ok(distanceToBusDoor({x:3.3,z:2.5})>5);
});

test('la caméra rejoint la porte, monte les marches puis s’assied sans téléportation',()=>{
  const initial=boardingFrame(0,start,seat),outside=boardingFrame(BOARDING_DURATION*.22,start,seat),steps=boardingFrame(BOARDING_DURATION*.42,start,seat),aisle=boardingFrame(BOARDING_DURATION*.76,start,seat),end=boardingFrame(BOARDING_DURATION,start,seat);
  assert.equal(initial.x,start.x);assert.equal(initial.z,start.z);assert.equal(initial.y,start.y);assert.equal(initial.complete,false);assert.equal(outside.x,BUS_DOOR.x);assert.equal(outside.z,BUS_DOOR.z);assert.ok(steps.y>outside.y+.2);assert.ok(steps.x<outside.x);assert.ok(aisle.x<.01&&aisle.z>steps.z);assert.equal(end.x,seat.x);assert.equal(end.y,seat.y);assert.equal(end.z,seat.z);assert.equal(end.yaw,0);assert.equal(end.pitch,0);assert.equal(end.complete,true);
  assert.deepEqual(boardingFrame(BOARDING_DURATION+2,start,seat,false),end);
  const right=boardingFrame(BOARDING_DURATION,start,{x:.88,y:1.48,z:1.3},false);assert.equal(right.x,.88);assert.equal(right.z,1.3);assert.ok(Math.abs(Math.sin(right.yaw))<.001);assert.equal(right.roll,0);
});

test('la montée conserve une vitesse continue aux points de passage et démarre même déjà à la porte',()=>{
  const delta=.0001,angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  for(const p of [.22,.42,.60,.76,.90]){const a=boardingFrame((p-delta)*BOARDING_DURATION,start,seat,false),b=boardingFrame((p+delta)*BOARDING_DURATION,start,seat,false);for(const key of ['x','y','z','pitch'])assert.ok(Math.abs(a[key]-b[key])<.015,`${key} à ${p}`);assert.ok(Math.abs(angle(a.yaw,b.yaw))<.01,`yaw à ${p}`);if(p<.90)assert.ok(Math.hypot(b.x-a.x,b.z-a.z)>.0001,`pas d’arrêt à ${p}`);}
  const atDoor={...start,x:BUS_DOOR.x,z:BUS_DOOR.z};assert.ok(boardingFrame(BOARDING_DURATION*.22,atDoor,seat,false).x<BUS_DOOR.x-.15);
  const moving=boardingFrame(.02,{...start,vx:-2.3,vz:0},seat,false);assert.ok(moving.x<start.x-.01);
  for(const side of [-1,1]){let max=0;for(let i=1;i<BOARDING_DURATION*100;i++){const a=boardingFrame((i-1)/100,start,{...seat,x:side*.88},false),b=boardingFrame(i/100,start,{...seat,x:side*.88},false);max=Math.max(max,Math.abs(angle(a.yaw,b.yaw))/.01);}assert.ok(max<4,`rotation trop rapide : ${max}`);}
  const end=boardingFrame(BOARDING_DURATION-.001,start,seat,false);assert.ok(Math.abs(end.x-seat.x)<.001&&Math.abs(end.z-seat.z)<.001);
});

test('les portes s’animent progressivement et restent utilisables immédiatement en conduite',()=>{
  const model=createBus();try{
    assert.equal(model.doorProgress,0);model.doorTarget=1;model.doorMotion=true;updateBusDoors(model,.15);assert.ok(model.doorProgress>0&&model.doorProgress<1);assert.ok(model.doorLeaves[0].position.z>-.78&&model.doorLeaves[0].position.z<-.34);updateBusDoors(model,1);assert.equal(model.doorProgress,1);assert.equal(model.doorMotion,false);assert.ok(model.doorLeaves[1].position.z-model.doorLeaves[0].position.z>1.4);setBusDoors(model,false);assert.equal(model.doorProgress,0);assert.ok(model.doorLeaves[1].position.z-model.doorLeaves[0].position.z<.7);
  }finally{const geometries=new Set(),materials=new Set();model.bus.traverse(m=>{if(m.geometry&&!m.geometry.userData.shared)geometries.add(m.geometry);if(m.material)materials.add(m.material);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());model.mirrorTarget.dispose();}
});
