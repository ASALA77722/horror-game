import * as THREE from 'three';
import { MonsterAI } from './ai.js';
import { makeFace, makeCloak } from './models.js';

const mat=(color,opacity=1)=>new THREE.MeshStandardMaterial({color,roughness:.95,transparent:opacity<1,opacity,emissive:opacity<1?'#486252':'#000000',emissiveIntensity:opacity<1?.42:0});
function mesh(parent,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m;}
function silhouette(type) {
  const g=new THREE.Group(),dark=mat(type==='apparition'?'#a6b8a8':type==='observer'?'#34483a':'#17231b',type==='apparition'?.42:1),skin=mat(type==='apparition'?'#b2c2ab':type==='observer'?'#6b7966':'#536557',type==='apparition'?.48:1);
  if(type==='prowler'){
    mesh(g,new THREE.SphereGeometry(.35,12,8),dark,0,.35,0).scale.set(1.5,.7,1);mesh(g,new THREE.SphereGeometry(.2,10,8),skin,0,.48,.42);
    for(const x of [-.35,.35])for(const z of [-.3,.3]){const leg=mesh(g,new THREE.CapsuleGeometry(.06,.45,4,8),dark,x,.22,z);leg.rotation.z=x<0?.4:-.4;}
  }else{
    const height=type==='observer'?2.5:type==='pursuer'?2.35:1.9,faceY=height*.88,faceScale=type==='apparition'?.81:type==='observer'?.92:.88;
    const cloak=makeCloak(dark,height*.70);cloak.position.y=height*.08;g.add(cloak);
    const neck=mesh(g,new THREE.CylinderGeometry(.065,.09,.23,12),skin,0,height*.79,0);neck.rotation.z=.06;
    const face=makeFace(skin,mat(type==='apparition'?'#466557':'#17241b',type==='apparition'?.66:1),type==='observer'?new THREE.MeshBasicMaterial({color:'#d1c997',transparent:true,opacity:.82}):mat(type==='apparition'?'#d1d4a8':'#69785b',type==='apparition'?.74:1));face.position.set(0,faceY,.025);face.scale.setScalar(faceScale);g.add(face);
    for(const side of [-1,1]){const arm=mesh(g,new THREE.CapsuleGeometry(.057,height*.25,4,10),dark,side*.27,height*.55,0);arm.rotation.z=side*.13;const hand=mesh(g,new THREE.SphereGeometry(.07,10,8),skin,side*.32,height*.32,.035);hand.scale.set(.65,1.35,.55);for(let i=0;i<3;i++){const finger=mesh(g,new THREE.CapsuleGeometry(.009,.075,2,6),skin,side*.32+(i-1)*.022,height*.275,.055);finger.rotation.z=(i-1)*.08;}}
    if(type==='observer'){dark.emissive.set('#314b37');dark.emissiveIntensity=.22;}
    if(type==='apparition'){const veil=makeCloak(mat('#a2b9a6',.22),height*.61);veil.position.y=height*.10;veil.scale.x=1.12;veil.scale.z=1.12;g.add(veil);}
  }
  g.visible=false;g.userData.dynamic=true;
  const animate=(time,speed=0)=>{g.rotation.z=type==='apparition'?Math.sin(time*.7)*.03:0;g.position.y=type==='apparition'?Math.sin(time*1.4)*.025:0;};
  return {group:g,animate,setCount(){}};
}

export class CampaignEncounters {
  constructor(game) { this.game=game;this.state=game.state;this.world=game.world;this.audio=game.audio;this.pursuer=silhouette('pursuer');this.observer=silhouette('observer');this.apparition=silhouette('apparition');this.prowler=silhouette('prowler');this.windowFace=this.makeWindowFace();this.shadow=this.makeShadow();for(const c of [this.pursuer,this.observer,this.apparition,this.prowler,this.windowFace,this.shadow])game.scene.add(c.group);this.ai=new MonsterAI(this.pursuer,this.world,this.state,this.audio);this.ai.active=false;this.cooldown=0;this.event=null;this.lastZone=null;this.zoneTime=0;this.lastYaw=0;this.looked=0;this.seen=new Set(); }
  makeWindowFace() { const g=new THREE.Group(),dark=new THREE.MeshStandardMaterial({color:'#14221a',roughness:.95,transparent:true,opacity:.88,emissive:'#17271e',emissiveIntensity:.15}),skin=mat('#8a9580',.72),eye=new THREE.MeshBasicMaterial({color:'#d8c88f'});const face=makeFace(skin,dark,eye);face.position.y=1.75;face.scale.set(.9,1.05,.9);g.add(face);g.visible=false;return {group:g,animate(){}}; }
  makeShadow() { const g=new THREE.Group(),dark=new THREE.MeshBasicMaterial({color:'#040907',transparent:true,opacity:.68,depthWrite:false,side:THREE.DoubleSide});const shape=new THREE.Shape();shape.moveTo(-.18,0);shape.lineTo(-.31,.35);shape.lineTo(-.2,.72);shape.lineTo(-.32,1.15);shape.lineTo(-.16,1.5);shape.lineTo(.16,1.5);shape.lineTo(.32,1.15);shape.lineTo(.2,.72);shape.lineTo(.31,.35);shape.lineTo(.18,0);shape.closePath();mesh(g,new THREE.ShapeGeometry(shape),dark,0,0,0);mesh(g,new THREE.SphereGeometry(.18,10,8),dark,0,1.65,0);g.visible=false;return {group:g,animate(){}}; }
  hide() { for(const c of [this.pursuer,this.observer,this.apparition,this.prowler,this.windowFace,this.shadow])c.group.visible=false;this.ai.active=false;this.event=null; }
  start() { this.hide();this.ai.reset();this.game.creature.group.visible=false;this.cooldown=0;this.lastZone=null;this.zoneTime=0;this.seen=new Set(); }
  trigger(type,position,zone,priority=false) { if(this.event||this.seen.has(type+':'+zone)||this.cooldown>0&&!priority)return false;this.seen.add(type+':'+zone);this.event={type,position:position.clone(),zone,elapsed:0};this.cooldown=10+Math.random()*8;const c=type==='observer'?this.observer:type==='apparition'?this.apparition:type==='window'?this.windowFace:type==='shadow'?this.shadow:this.prowler;c.group.position.copy(position);c.group.rotation.y=type==='window'?-Math.PI/2:Math.atan2(this.game.player.x-position.x,this.game.player.z-position.z);c.group.visible=true;this.audio.spatialTone(type==='observer'?62:type==='apparition'?145:type==='window'?105:83,.6,.1,position,this.game.player,this.game.yaw);return true; }
  enter(zone) { if(this.lastZone===zone.id)return;this.lastZone=zone.id;this.zoneTime=0;this.looked=0;const f=this.state.flags;if(zone.id==='garden'&&f.cellarSolved)this.trigger('apparition',new THREE.Vector3(7,0,18),'garden');if(zone.id==='forest'&&f.gardenUnlocked)this.trigger('prowler',new THREE.Vector3(-3,0,40),'forest');if(zone.id==='old-building'&&f.atticSolved){this.game.creature.group.position.set(19,0,55);this.game.creature.group.rotation.y=-Math.PI/2;this.game.creature.group.visible=true;this.game.creature.animate(this.game.time,0,'OBSERVE',this.game.player);this.audio.say('Tu crois que la voix est la sienne ?', {speaker:'Madame Veyre',duration:5000});} }
  update(dt,zone) {
    this.zoneTime+=dt;this.cooldown=Math.max(0,this.cooldown-dt);
    if(this.event){const e=this.event,c=e.type==='observer'?this.observer:e.type==='apparition'?this.apparition:e.type==='window'?this.windowFace:e.type==='shadow'?this.shadow:this.prowler;e.elapsed+=dt;const dir=this.game.camera.getWorldDirection(new THREE.Vector3()),delta=c.group.position.clone().sub(this.game.player).normalize();if(e.type==='observer'&&dir.dot(delta)>.82&&e.elapsed>1.1||e.elapsed>(e.type==='window'?1.6:e.type==='shadow'?1.8:e.type==='observer'?4.5:4)){c.group.visible=false;this.event=null;}else{c.animate(this.game.time,e.type==='prowler'?1:0);if(e.type==='prowler')c.group.position.z+=dt*.45;if(e.type==='shadow'){c.group.position.x+=dt*1.5;c.group.rotation.y=Math.atan2(this.game.player.x-c.group.position.x,this.game.player.z-c.group.position.z);}}}
    const f=this.state.flags,dir=this.game.camera.getWorldDirection(new THREE.Vector3());
    if(!this.event){
      if(zone.id==='bedroom'&&this.zoneTime>3.5&&this.game.player.x>3.3&&this.game.player.z>2.8&&this.game.player.z<5.6&&dir.dot(new THREE.Vector3(1,0,0))>.55)this.trigger('window',new THREE.Vector3(5.68,0,4.3),'bedroom',true);
      if(zone.id==='hall'&&this.zoneTime>2.5&&Math.abs(this.game.player.x)<1.8&&this.game.player.z>2.5&&this.game.player.z<6.5&&dir.dot(new THREE.Vector3(0,0,-1))>.15)this.trigger('shadow',new THREE.Vector3(0,0,1.3),'hall',true);
      if(zone.id==='west-gallery'&&this.zoneTime>1.2&&this.game.player.x<-8){const target=new THREE.Vector3(-10,0,0);if(dir.dot(target.clone().sub(this.game.player).normalize())>.15)this.trigger('observer',target,'west-gallery',true);}
      if(zone.id==='east-gallery'&&this.zoneTime>1.2&&this.game.player.x>8){const target=new THREE.Vector3(10,0,-3);if(dir.dot(target.clone().sub(this.game.player).normalize())>.15)this.trigger('observer',target,'east-gallery',true);}
      if(zone.id==='bathroom-west'&&this.zoneTime>2&&this.game.player.x<-15){const target=new THREE.Vector3(-19.4,0,-14.35);if(dir.dot(target.clone().sub(this.game.player).normalize())>.3)this.trigger('apparition',target,'bathroom-west',true);}
      if(zone.id==='east-gallery'&&f.cellarUnlocked&&Math.abs(this.game.player.z-1)<1.3&&dir.dot(new THREE.Vector3(0,0,-1))>.2&&this.cooldown===0)this.trigger('shadow',new THREE.Vector3(8.8,0,-.8),'east-gallery');
      const since=performance.now()-(this.game.campaign?.lastAction||0);if(zone.region==='cellar'&&f.cellarUnlocked&&this.zoneTime>4&&(since>650&&since<1800||this.zoneTime>8)&&!this.seen.has('sound:cellar')){this.seen.add('sound:cellar');this.cooldown=10+Math.random()*8;this.audio.spatialTone(76,.75,.12,new THREE.Vector3(this.game.player.x>0?8:-8,1.4,this.game.player.z-2),this.game.player,this.game.yaw);this.audio.tone(155,.3,.04,'triangle','effects',this.game.player.x>0?.6:-.6);}
    }
    const active=!f.daughterRescued&&((zone.region==='cellar'&&f.cellarSolved)||(zone.region==='forest'&&f.gardenUnlocked)||(zone.region==='tunnels'&&f.mechanismSolved));
    if(active&&!this.ai.active){this.ai.active=true;this.ai.mode='PATROL';this.ai.pathTimer=0;this.ai.target=null;const spawn=zone.region==='cellar'?new THREE.Vector3(0,0,-59):zone.region==='forest'?new THREE.Vector3(0,0,58):new THREE.Vector3(0,0,-100);this.pursuer.group.position.copy(spawn);this.pursuer.group.visible=true;this.world.patrol=zone.region==='cellar'?[new THREE.Vector3(0,0,-45),new THREE.Vector3(0,0,-57),new THREE.Vector3(-6,0,-48),new THREE.Vector3(6,0,-57)]:zone.region==='forest'?[new THREE.Vector3(0,0,36),new THREE.Vector3(-8,0,45),new THREE.Vector3(8,0,52)]:[new THREE.Vector3(0,0,-94),new THREE.Vector3(0,0,-102),new THREE.Vector3(-6,0,-105),new THREE.Vector3(6,0,-105)];}
    if(!active&&this.ai.active){this.ai.active=false;this.pursuer.group.visible=false;}
    if(this.ai.active){this.ai.update(dt,this.game.player,this.state.hidden,this.state.flashlight);if(this.ai.mode==='CHASE'&&this.pursuer.group.position.distanceTo(this.game.player)<8)this.audio.spatialTone(57,.15,.04,this.pursuer.group.position,this.game.player,this.game.yaw);}
    if(zone.id==='old-building'&&f.atticSolved&&this.game.creature.group.visible)this.game.creature.animate(this.game.time,0,'OBSERVE',this.game.player);else if(this.game.creature.group.visible&&zone.id!=='old-building')this.game.creature.group.visible=false;
    const yawDelta=Math.abs(Math.atan2(Math.sin(this.game.yaw-this.lastYaw),Math.cos(this.game.yaw-this.lastYaw)));if((yawDelta>2.4||this.game.keys.has('KeyR'))&&this.zoneTime>7&&this.cooldown===0&&(zone.id==='west-gallery'||zone.id==='east-gallery'||zone.id==='cellar'))this.trigger('observer',new THREE.Vector3(this.game.player.x,0,this.game.player.z-3),zone.id+'-behind');this.lastYaw=this.game.yaw;
  }
}
