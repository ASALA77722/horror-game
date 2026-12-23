import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MonsterAI } from '../src/ai.js';

function setup() {
  const creature={group:new THREE.Group(),setCount(){},animate(){}};
  const state={settings:{difficulty:'normal'},hidden:false,hidingSpot:null,playerPosition:null,paused:false,fear:0,onCapture(){this.captures=(this.captures||0)+1;}};
  const world={solidAt(){return false;},doors:[],hiding:[],patrol:[new THREE.Vector3(0,0,5)],group:new THREE.Group()};
  const audio={say(){},tone(){},noise(){},step(){}};
  const ai=new MonsterAI(creature,world,state,audio);ai.active=true;ai.creature.group.position.set(0,0,0);return {ai,creature,state,world};
}

test('la tromperie ne capture pas une cachette abandonnée',()=>{const {ai,state,world}=setup();const spot={position:new THREE.Vector3(0,1.35,0),uses:1};world.hiding.push(spot);ai.mode='DECEIVE';ai.sawHide=true;ai.hideTarget=spot;ai.timer=7;ai.canSee=()=>false;ai.update(.1,new THREE.Vector3(0,0,0),false,false);assert.equal(state.captures||0,0);assert.equal(ai.mode,'PATROL');assert.equal(ai.sawHide,false);});

test('la tromperie capture seulement le joueur encore dans la cachette observée',()=>{const {ai,state,world}=setup();const spot={position:new THREE.Vector3(0,1.35,0),uses:1};world.hiding.push(spot);state.hidden=true;state.hidingSpot=spot;ai.mode='DECEIVE';ai.sawHide=true;ai.hideTarget=spot;ai.timer=7;ai.canSee=()=>false;ai.update(.1,new THREE.Vector3(0,0,0),true,false);assert.equal(state.captures,1);});

test('une diversion attire la créature quand le joueur est caché',()=>{const {ai,state}=setup();ai.mode='CHASE';state.hidden=true;ai.sound(new THREE.Vector3(5,0,0),1.6);assert.equal(ai.mode,'SUSPICION');assert.equal(ai.target.x,5);});

test('la vision respecte le champ de vue et les obstacles',()=>{const {ai,world}=setup();ai.creature.group.rotation.y=0;assert.equal(ai.canSee(new THREE.Vector3(0,0,5)),true);assert.equal(ai.canSee(new THREE.Vector3(0,0,-5)),false);world.solidAt=()=>true;assert.equal(ai.canSee(new THREE.Vector3(0,0,5)),false);});

test('les portes s’ouvrent dans le bon sens et les barricades résistent six secondes',()=>{const {ai,world}=setup();const d={x:4,z:2,axis:'z',open:false,locked:false,blocked:true,blockTime:0,swing:Math.PI/2,pivot:{rotation:{y:0}}};world.doors.push(d);ai.creature.group.position.set(3,0,2);assert.equal(ai.openDoor({x:4,z:2},.1),false);assert.equal(d.open,false);assert.equal(ai.openDoor({x:4,z:2},6),true);assert.equal(d.open,true);assert.equal(d.blocked,false);assert.equal(d.targetAngle,Math.PI/2);});
