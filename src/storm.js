import * as THREE from 'three';

const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
const smooth=(a,b,value)=>{const t=clamp((value-a)/(b-a));return t*t*(3-2*t);};
const random=seed=>{let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};};

export const STORM_FIRST=3.8;
export const STORM_INTERVAL=15.5;
export function stormEvent(index=0) {
  const n=Math.max(0,Math.floor(index));return {index:n,at:STORM_FIRST+n*STORM_INTERVAL,delay:[1.05,1.65,.82][n%3],strength:[1,.76,.9][n%3],pan:[-.46,.48,-.15][n%3]};
}
export function lightningEnvelope(age) {
  if(age<0||age>=.95)return 0;
  if(age<.10)return smooth(0,.10,age);
  if(age<.28)return 1-(age-.10)/.18*.84;
  if(age<.40)return .16*(1-(age-.28)/.12);
  if(age<.48)return (age-.40)/.08*.42;
  if(age<.72)return .42*(1-(age-.48)/.24);
  return 0;
}
function place(drop,r,inside) {
  drop.x=(r()-.5)*27;drop.z=(r()-.5)*28;
  if(inside&&Math.abs(drop.x)<2.1&&drop.z>-5&&drop.z<6)drop.z=-6-r()*9;
  if(!inside&&Math.hypot(drop.x,drop.z)<2.5)drop.x+=drop.x<0?-2.8:2.8;
}
function writeRain(drop,index,positions) {
  const offset=index*6;positions[offset]=drop.x;positions[offset+1]=drop.y;positions[offset+2]=drop.z;positions[offset+3]=drop.x-.18*drop.length;positions[offset+4]=drop.y-drop.length;positions[offset+5]=drop.z+.06*drop.length;
}

export function createStorm({lightningTexture=null,glowTexture=null,count=320}={}) {
  const group=new THREE.Group();group.name='opening-storm';group.userData.dynamic=true;
  const r=random(7421),drops=Array.from({length:count},()=>{const drop={x:0,y:r()*13,z:0,length:.35+r()*.65,speed:9+r()*8};place(drop,r,false);return drop;});
  const positions=new Float32Array(count*6);drops.forEach((drop,i)=>writeRain(drop,i,positions));const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));geometry.setDrawRange(0,count*2);
  const rain=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:'#a8c3d3',transparent:true,opacity:.42,depthWrite:false}));rain.name='opening-storm-rain';rain.frustumCulled=false;rain.renderOrder=1;group.add(rain);
  const glowMaterial=new THREE.SpriteMaterial({map:glowTexture,color:'#b8daff',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false});
  const glow=new THREE.Sprite(glowMaterial);glow.name='opening-storm-glow';glow.geometry.userData.shared=true;glow.scale.set(38,29,1);glow.renderOrder=2;glow.visible=false;group.add(glow);
  const boltMaterial=new THREE.SpriteMaterial({map:lightningTexture,color:'#e2f1ff',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false});
  const bolt=new THREE.Sprite(boltMaterial);bolt.name='opening-storm-lightning';bolt.geometry.userData.shared=true;bolt.scale.set(14,26,1);bolt.renderOrder=3;bolt.visible=false;group.add(bolt);
  const light=new THREE.DirectionalLight('#b8dcff',0);light.name='opening-storm-light';light.position.set(-14,28,-22);light.target.position.set(0,0,0);group.add(light);group.add(light.target);
  Object.assign(group.userData,{elapsed:0,lastCue:-1,boltIndex:-1,flashLevel:0,skyIntensity:1,inside:false,muted:false,drops,r,positions,rain,glow,bolt,light});return group;
}

export function updateStorm(storm,dt,{active=true,inside=false,muted=false,flash=true,motion=true,player=null,yaw=0}={}) {
  if(!storm)return null;const d=storm.userData;storm.visible=active;d.inside=inside;d.muted=muted;dt=Math.max(0,dt||0);
  if(!active){d.flashLevel=0;d.skyIntensity=1;d.light.intensity=0;d.bolt.visible=false;d.glow.visible=false;return null;}
  d.elapsed+=dt;if(player)storm.position.set(player.x,0,player.z);
  const changed=d.rainInside!==inside;if(changed){d.rainInside=inside;for(const drop of d.drops)place(drop,d.r,inside);}
  d.rain.material.opacity=inside?.25:.42;
  if(motion)for(const drop of d.drops){drop.y-=drop.speed*dt;drop.x-=dt*.75;if(drop.y<-1){drop.y=13;place(drop,d.r,inside);}}
  if(motion||changed){d.drops.forEach((drop,i)=>writeRain(drop,i,d.positions));d.rain.geometry.getAttribute('position').needsUpdate=true;}
  const index=Math.floor((d.elapsed-STORM_FIRST)/STORM_INTERVAL),event=index>=0?stormEvent(index):null,age=event?d.elapsed-event.at:-1;
  if(event&&d.boltIndex!==index){d.boltIndex=index;const distance=38+index%3*5,lateral=(index%2?-1:1)*(4+index%3*2),forwardX=-Math.sin(yaw),forwardZ=-Math.cos(yaw);d.bolt.position.set(forwardX*distance+Math.cos(yaw)*lateral,17,forwardZ*distance-Math.sin(yaw)*lateral);d.glow.position.copy(d.bolt.position);d.glow.position.y=17;d.bolt.scale.set(12+event.strength*3,23+event.strength*3,1);}
  const level=event&&!muted&&flash?lightningEnvelope(age)*event.strength:0;d.flashLevel=level;d.skyIntensity=1+level*.23;d.light.intensity=level*(inside?.38:1.05);d.bolt.visible=level>0;d.glow.visible=level>0;d.bolt.material.opacity=level;d.glow.material.opacity=level*.48;
  if(event&&d.elapsed>=event.at+event.delay&&d.lastCue<index){d.lastCue=index;if(!muted)return {...event,inside};}
  return null;
}
