import * as THREE from 'three';
import { BRAKE_DURATION, RUNNING_DURATION } from './opening-encounter.js';

const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
const smooth=(a,b,value)=>{const t=clamp((value-a)/(b-a));return t*t*(3-2*t);};
const profiles={
  stop:{fog:'#1b2a33',density:.0145,ambient:.68,sun:.86,fear:.10},
  arriving:{fog:'#1b2a33',density:.0155,ambient:.65,sun:.82,fear:.16},
  boarding:{fog:'#1b2a33',density:.0150,ambient:.65,sun:.82,fear:.20},
  ride:{fog:'#1b2a33',density:.0160,ambient:.62,sun:.78,fear:.28},
  running:{fog:'#14212b',density:.0190,ambient:.51,sun:.60,fear:.53},
  scare:{fog:'#14212b',density:.0190,ambient:.51,sun:.60,fear:.75},
  drive:{fog:'#1b2a33',density:.0150,ambient:.66,sun:.82,fear:.16},
  stopped:{fog:'#17242c',density:.0190,ambient:.56,sun:.66,fear:.45},
};

export function routeAtmosphere(stage='stop',elapsed=0) {
  const base=profiles[stage]||profiles.stop,t=Math.max(0,elapsed||0);
  if(stage==='arriving')return {...base,ambient:base.ambient-smooth(0,4,t)*.03,fear:base.fear+smooth(0,4,t)*.04};
  if(stage==='running')return {...base,density:base.density+smooth(.4,RUNNING_DURATION,t)*.0018,fear:base.fear+smooth(0,RUNNING_DURATION,t)*.17};
  if(stage==='ride')return {...base,fear:base.fear+smooth(0,5,t)*.07};
  return {...base};
}

export function routeSound(stage='stop',elapsed=0,speed=0) {
  const t=Math.max(0,elapsed||0),moving=Math.max(0,Math.min(55,speed));
  if(stage==='arriving')return {engine:.012+smooth(0,4,t)*.030,frequency:39+smooth(0,4,t)*10,rattle:.008+smooth(0,4,t)*.017,wind:.10};
  if(stage==='boarding')return {engine:.032,frequency:46,rattle:.016,wind:.085};
  if(stage==='ride')return {engine:.045+moving*.00045,frequency:49+moving*.28,rattle:.024+moving*.00028,wind:.11};
  if(stage==='running'){const braking=smooth(0,BRAKE_DURATION,t);return {engine:.060-.048*braking,frequency:68-27*braking,rattle:.048-.038*braking,wind:.115-.030*braking};}
  if(stage==='drive')return {engine:.024+moving*.00075,frequency:43+moving*.42,rattle:.014+moving*.00038,wind:.09+moving*.0005};
  if(stage==='stopped')return {engine:.008,frequency:38,rattle:.006,wind:.09};
  if(stage==='scare')return {engine:.014,frequency:38,rattle:.008,wind:.06};
  return {engine:0,frequency:40,rattle:0,wind:.085};
}

export function createRouteMist(texture) {
  const group=new THREE.Group();group.name='opening-route-mist';group.userData.dynamic=true;
  const material=new THREE.MeshBasicMaterial({map:texture,color:'#6f8c9c',transparent:true,opacity:.21,depthWrite:false,side:THREE.DoubleSide});
  for(const [i,z] of [-21,-50,-86].entries()){
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(48+i*10,4.8+i*.65),material);plane.name=`opening-route-mist-${i}`;plane.position.set(i%2?3:-3,.86+i*.12,z);plane.renderOrder=1;group.add(plane);
  }
  group.userData.material=material;return group;
}

export function animateRouteMist(group,time,stage='stop',motion=true) {
  if(!group)return;
  const base=stage==='running'||stage==='scare'?.27:stage==='ride'||stage==='drive'?.22:.18;
  group.userData.material.opacity=base+(motion?Math.sin(time*.22)*.025:0);
  for(const [i,plane] of group.children.entries())if(motion)plane.position.x=(i%2?3:-3)+Math.sin(time*.13+i)*1.25;
}
