import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFlashlight, makeFace, makeCloak, lampShadeGeometry } from '../src/models.js';

const vertices=geometry=>geometry.getAttribute('position').count;

test('la lampe possède un objectif réutilisable et une géométrie légère',()=>{
  const flashlight=makeFlashlight();let count=0;flashlight.traverse(m=>{if(m.isMesh){assert.ok(vertices(m.geometry)>0);count+=vertices(m.geometry);}});
  assert.equal(flashlight.getObjectByName('flashlight-lens'),flashlight.userData.lens);
  assert.equal(flashlight.userData.lens.material.side,THREE.DoubleSide);
  assert.ok(count<3000);assert.ok(flashlight.getObjectByName('flashlight-head'));
});

test('les présences partagent un visage et une cape à faible nombre de sommets',()=>{
  const material=new THREE.MeshStandardMaterial(),face=makeFace(material,material,material),cloak=makeCloak(material);
  assert.equal(face.name,'presence-face');assert.ok(face.children.length>10);assert.ok(vertices(cloak.geometry)<500);
  cloak.geometry.computeBoundingBox();assert.ok(cloak.geometry.boundingBox.max.y>1.4);assert.ok(cloak.geometry.boundingBox.min.y<=0);
});

test('les abat-jour sont cannelés sans multiplier les triangles',()=>{
  const geometry=lampShadeGeometry(.28,.28);assert.ok(vertices(geometry)<200);assert.ok(geometry.getAttribute('normal'));geometry.computeBoundingBox();assert.ok(geometry.boundingBox.max.x>.28);
});
