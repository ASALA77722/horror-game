import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createStorm, updateStorm, stormEvent, lightningEnvelope, STORM_FIRST } from '../src/storm.js';

function dispose(storm) { storm.traverse(object=>{if(object.material)object.material.dispose();if(object.geometry&&!object.geometry.userData.shared)object.geometry.dispose();}); }

test('l’orage suit un rythme espacé et les éclairs restent brefs',()=>{
  assert.equal(stormEvent(0).at,STORM_FIRST);assert.ok(stormEvent(1).at-stormEvent(0).at>12);assert.ok(stormEvent(0).delay>0.8);assert.notEqual(stormEvent(0).pan,stormEvent(1).pan);
  assert.equal(lightningEnvelope(-.1),0);assert.equal(lightningEnvelope(.10),1);assert.ok(lightningEnvelope(.48)>.3);assert.equal(lightningEnvelope(.95),0);assert.ok(lightningEnvelope(.20)<1);
});

test('la pluie et les éclairs restent séparés et respectent les réglages',()=>{
  const storm=createStorm({lightningTexture:new THREE.Texture(),glowTexture:new THREE.Texture(),count:50});try{
    assert.equal(storm.name,'opening-storm');assert.equal(storm.userData.rain.geometry.getAttribute('position').count,100);assert.equal(storm.userData.bolt.name,'opening-storm-lightning');
    updateStorm(storm,STORM_FIRST+.10,{active:true,flash:true,motion:true,player:new THREE.Vector3(2,1,3),yaw:1});assert.ok(storm.userData.flashLevel>.9);assert.equal(storm.userData.bolt.visible,true);assert.ok(storm.userData.light.intensity>0);assert.ok(storm.userData.skyIntensity>1);assert.equal(storm.position.z,3);
    const cue=updateStorm(storm,1.1,{active:true,flash:true,motion:true});assert.equal(cue.index,0);assert.equal(cue.inside,false);assert.equal(updateStorm(storm,.1,{active:true,flash:true,motion:true}),null);
    const next=stormEvent(1);storm.userData.elapsed=next.at+.1;updateStorm(storm,0,{active:true,flash:false,motion:true});assert.equal(storm.userData.flashLevel,0);assert.equal(storm.userData.bolt.visible,false);assert.equal(storm.userData.light.intensity,0);assert.equal(storm.userData.skyIntensity,1);assert.equal(updateStorm(storm,next.delay,{active:true,flash:false,motion:true}).index,1);
    updateStorm(storm,0,{active:false,flash:true,motion:true});assert.equal(storm.visible,false);assert.equal(storm.userData.light.intensity,0);assert.equal(storm.userData.bolt.visible,false);
  }finally{dispose(storm);}
});

test('la pluie ne traverse pas l’habitacle et peut rester immobile',()=>{
  const storm=createStorm({count:60});try{
    updateStorm(storm,.1,{active:true,inside:true,motion:false});assert.ok(storm.userData.drops.every(d=>Math.abs(d.x)>=2.1||d.z<=-5||d.z>=6));assert.ok(storm.userData.rain.material.opacity<.3);
    const before=storm.userData.drops.map(d=>[d.x,d.y,d.z]);updateStorm(storm,.5,{active:true,inside:true,motion:false});assert.deepEqual(storm.userData.drops.map(d=>[d.x,d.y,d.z]),before);
    updateStorm(storm,.5,{active:true,inside:true,motion:true});assert.ok(storm.userData.drops.some((d,i)=>d.y<before[i][1]-1));
    storm.userData.elapsed=STORM_FIRST+.1;updateStorm(storm,0,{active:true,muted:true,flash:true,motion:true});assert.equal(storm.userData.flashLevel,0);assert.equal(storm.userData.bolt.visible,false);
  }finally{dispose(storm);}
});
