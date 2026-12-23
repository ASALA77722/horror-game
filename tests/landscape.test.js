import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createLandscape, terrainHeight } from '../src/landscape.js';

const texture=()=>new THREE.Texture();

test('le terrain reste plat sur la route et monte progressivement sur les côtés',()=>{
  for(const x of [-4,-2,0,2,4])for(const z of [-150,0,40])assert.equal(terrainHeight(x,z),0);
  assert.ok(terrainHeight(10,0)>0);assert.ok(terrainHeight(25,0)>terrainHeight(10,0));assert.equal(terrainHeight(18,21),terrainHeight(18,21));
});

test('le paysage dispose d’une forêt, de reliefs et de détails instanciés sans bloquer la route',()=>{
  const landscape=createLandscape({groundTexture:texture(),roadTexture:texture(),foliageTexture:texture(),leafTexture:texture()});
  assert.equal(landscape.name,'opening-landscape');assert.ok(landscape.userData.treeCount>120);assert.ok(landscape.userData.grassCount>250);assert.ok(landscape.userData.rockCount>25);assert.ok(landscape.userData.leafCount>150);
  const ground=landscape.getObjectByName('opening-ground'),road=landscape.getObjectByName('opening-road'),hills=landscape.getObjectByName('opening-hills'),trees=landscape.getObjectByName('opening-trees-broad-canopy-0');
  assert.ok(ground.geometry.getAttribute('color'));assert.ok(hills.geometry.getAttribute('normal'));assert.ok(road.geometry.getAttribute('uv'));assert.ok(Math.max(...road.geometry.getAttribute('uv').array.filter((_,i)=>i%2))>30);assert.ok(trees.isInstancedMesh);assert.ok(trees.count>10);assert.ok(landscape.getObjectByName('opening-trees-leaf-cards'));assert.ok(landscape.getObjectByName('opening-ground-leaves'));
  for(const name of ['opening-trees-broad-bark','opening-trees-bare-bark','opening-trees-pine-bark']){
    const object=landscape.getObjectByName(name);assert.ok(object.isInstancedMesh);for(let i=0;i<object.count;i++){const matrix=new THREE.Matrix4();object.getMatrixAt(i,matrix);const x=matrix.elements[12];assert.ok(Math.abs(x)>=8,'les arbres restent à l’écart de la route');}
  }
  assert.ok(ground.geometry.getAttribute('position').count>5000);assert.ok(road.geometry.getAttribute('position').count>=4);
});
