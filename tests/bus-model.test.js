import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBus, setBusDoors, animateBus } from '../src/bus.js';
import { routeAtmosphere, routeSound, createRouteMist } from '../src/atmosphere.js';
import { isSharedMaterial } from '../src/textures.js';

function dispose(model) { const geometries=new Set(),materials=new Set();model.bus.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.geometry&&!m.geometry.userData.shared)geometries.add(m.geometry);if(m.material&&!isSharedMaterial(m.material))materials.add(m.material);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());model.mirrorTarget.dispose(); }

test('le bus possède une carrosserie, des roues, un intérieur et des panneaux orientés',()=>{
  const model=createBus();try{
    assert.equal(model.bus.name,'val-brume-bus');assert.equal(model.wheels.length,4);assert.equal(model.seats.length,12);assert.equal(model.passengers.length,4);assert.equal(model.headlights.length,2);assert.equal(model.headlightBeams.length,2);assert.equal(model.wipers.length,2);assert.ok(model.interiorLights.length>=2);
    assert.ok(model.windshield.material.opacity<=.08);assert.ok(model.dashboard.position.y<1.1);assert.ok(model.steeringWheel.position.x<-.6);
    assert.equal(model.bus.getObjectByName('route-side-outside').rotation.y,Math.PI/2);assert.equal(model.bus.getObjectByName('route-side-inside').rotation.y,-Math.PI/2);assert.equal(model.bus.getObjectByName('route-rear-inside').rotation.y,Math.PI);
    assert.ok(model.bus.getObjectByName('bus-curved-roof'));assert.ok(model.bus.getObjectByName('bus-front-grille'));assert.ok(model.bus.getObjectByName('bus-driver'));assert.ok(model.bus.getObjectByName('bus-interior-mirror'));assert.ok(model.bus.getObjectByName('bus-driver-seat').position.z<-2);assert.ok(model.driver.getObjectByName('bus-driver-hand').position.y>1.2);
    assert.ok(model.bus.getObjectByName('bus-windshield').userData.dynamic);assert.equal(model.driver.visible,false);
  }finally{dispose(model);}
});

test('la carrosserie conserve les surfaces PBR, le pare-brise courbé et les roues détaillées',()=>{
  const paintBump=new THREE.Texture(),fabricBump=new THREE.Texture(),environment=new THREE.Texture(),lens=new THREE.Texture();const model=createBus({paintBump,fabricBump,environment,lens});try{
    assert.equal(model.bus.userData.preservePBR,true);assert.equal(model.materials.paint.isMeshPhysicalMaterial,true);assert.equal(model.materials.paint.bumpMap,paintBump);assert.equal(model.materials.fabric.bumpMap,fabricBump);assert.equal(model.materials.glass.envMap,environment);assert.equal(model.glow.emissiveMap,lens);
    assert.ok(model.windshield.geometry.getAttribute('position').count>4);assert.ok(model.wheels.every(wheel=>wheel.userData.dynamic&&wheel.children.some(child=>child.isInstancedMesh)));assert.ok(model.seats.every(seat=>seat.position.z<3.8));assert.ok(model.bus.getObjectByName('bus-front-grille').userData.keep);
  }finally{dispose(model);paintBump.dispose();fabricBump.dispose();environment.dispose();lens.dispose();}
});

test('les deux portes s’ouvrent en restant sur le bus et les roues tournent avec la route',()=>{
  const model=createBus();try{
    const [front,back]=model.doorLeaves;assert.ok(front.position.z<0&&back.position.z>0);assert.ok(Math.abs(front.position.z-back.position.z)<.7);
    setBusDoors(model,true);assert.ok(Math.abs(front.position.z-back.position.z)>1.4);assert.ok(Math.abs(model.doorLeaf.position.x-1.22)<.01);setBusDoors(model,false);assert.ok(Math.abs(front.position.z-back.position.z)<.7);
    animateBus(model,1,'drive',28,{flash:false});const start=model.wheels[0].rotation.x;animateBus(model,1.1,'drive',28,{flash:false});assert.ok(model.wheels[0].rotation.x<start);
    model.headlights.forEach(l=>l.visible=false);animateBus(model,1.2,'drive',28,{flash:false});assert.ok(model.glow.emissiveIntensity<.2);assert.ok(model.headlightBeams.every(beam=>!beam.visible));assert.equal(model.exteriorFill.visible,false);animateBus(model,1.3,'boarding',0,{flash:false});assert.equal(model.exteriorFill.visible,true);
  }finally{dispose(model);}
});

test('la tension monte sans changer le ciel et reste lisible avec les flashes désactivés',()=>{
  const stop=routeAtmosphere('stop'),ride=routeAtmosphere('ride',5),running=routeAtmosphere('running',2.2);
  assert.ok(running.density>ride.density&&ride.density>stop.density);assert.ok(running.fear>ride.fear&&ride.fear>stop.fear);assert.ok(running.sun<stop.sun);assert.ok(running.ambient<stop.ambient);
  assert.ok(routeSound('arriving',4).engine>routeSound('arriving',0).engine);assert.ok(routeSound('drive',0,40).rattle>routeSound('drive',0,0).rattle);assert.equal(routeSound('off').engine,0);
  const mist=createRouteMist(new THREE.Texture());assert.equal(mist.name,'opening-route-mist');assert.equal(mist.children.length,3);assert.ok(mist.children.every(p=>p.material.transparent&&p.material.depthWrite===false));mist.userData.material.dispose();mist.children.forEach(p=>p.geometry.dispose());
});
