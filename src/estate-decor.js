import * as THREE from 'three';
import { material, wallpaper, rug, portrait, mirrorSurface, bedSheet } from './textures.js';
import { ZONES } from './campaign.js';
import { lampLevel, lampSelection } from './lighting.js';
import { lampShadeGeometry } from './models.js';

const dark=material('#17221c'), wood=material('#644a31'), gold=material('#b18a50',{metalness:.65,roughness:.4}), iron=material('#424e42',{metalness:.6,roughness:.55}), cloth=material('#a39371',{map:bedSheet(),roughness:1});
const box=(parent,x,y,z,w,h,d,mat=dark)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m;};
const cylinder=(parent,x,y,z,r,h,mat=iron,segments=12)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,segments),mat);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m;};
const sphere=(parent,x,y,z,r,mat)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),mat);m.position.set(x,y,z);parent.add(m);return m;};
const group=(parent,x=0,z=0)=>{const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);return g;};

function carpet(parent,x,z,w,d) { const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:rug(),roughness:1,side:THREE.DoubleSide}));m.position.set(x,.025,z);m.rotation.x=-Math.PI/2;m.receiveShadow=true;parent.add(m);return m; }
function panel(parent,x,z,w,d,axis='z') { const mat=material('#9b9d78',{map:wallpaper(),roughness:.95});if(axis==='x'){box(parent,x,2.12,z,.035,1.7,d,mat);box(parent,x,1.22,z,.07,.07,d+.08,wood);box(parent,x,3.02,z,.07,.07,d+.08,wood);}else{box(parent,x,2.12,z,w,1.7,.035,mat);box(parent,x,1.22,z,w+.08,.07,.07,wood);box(parent,x,3.02,z,w+.08,.07,.07,wood);} }
function frame(parent,x,y,z,rot=0,width=.75,height=.95) { const g=group(parent,x,z);g.position.y=y;g.rotation.y=rot;box(g,0,0,0,width,height,.09,wood);box(g,0,0,.055,width-.08,height-.08,.025,gold);box(g,0,0,.075,width-.15,height-.15,.025,dark);const picture=new THREE.Mesh(new THREE.PlaneGeometry(width-.2,height-.2),new THREE.MeshStandardMaterial({map:portrait(),roughness:.95}));picture.position.z=.092;g.add(picture);return g; }
function chair(parent,x,z,rot=0) { const g=group(parent,x,z);g.rotation.y=rot;box(g,0,.48,0,.5,.08,.5,wood);box(g,0,.88,-.22,.5,.6,.07,wood);for(const sx of [-.2,.2])for(const sz of [-.2,.2])box(g,sx,.23,sz,.05,.46,.05,dark);return g; }
function bed(parent,x,z,rot=0) { const g=group(parent,x,z);g.rotation.y=rot;box(g,0,.38,0,1.25,.18,2.2,iron);box(g,0,.54,0,1.2,.2,2.1,cloth);box(g,0,.68,.72,.95,.13,.42,cloth);for(const sx of [-.58,.58])for(const sz of [-1,1])cylinder(g,sx,.32,sz,.035,.64,iron);box(g,0,.88,-1.02,1.25,.12,.08,iron);for(const sx of [-.5,-.25,0,.25,.5])box(g,sx,.63,-1.02,.035,.45,.035,iron);return g; }
function sink(parent,x,z,rot=0) { const g=group(parent,x,z);g.rotation.y=rot;const porcelain=material('#9b9f87',{roughness:.28,metalness:.1});box(g,0,.72,0,.9,.13,.55,porcelain);box(g,0,.45,0,.65,.48,.4,wood);box(g,0,.79,.03,.66,.025,.32,material('#344740'));box(g,0,.83,-.13,.13,.12,.08,iron);cylinder(g,0,.88,-.12,.025,.17,iron);box(g,0,.96,-.02,.06,.04,.2,iron);return g; }
function bathtub(parent,x,z,rot=0) { const g=group(parent,x,z);g.rotation.y=rot;const porcelain=material('#8b9a88',{roughness:.3,metalness:.1});box(g,0,.38,0,.9,.5,1.8,porcelain);box(g,0,.66,0,.75,.06,1.6,material('#344740'));for(const sx of [-.35,.35])for(const sz of [-.65,.65])box(g,sx,.12,sz,.08,.24,.08,iron);cylinder(g,.25,.76,-.72,.025,.28,iron);box(g,.25,.9,-.6,.06,.04,.25,iron);return g; }
function barrel(parent,x,z) { const g=group(parent,x,z);cylinder(g,0,.48,0,.38,.9,wood,14);for(const y of [.14,.72]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.39,.027,6,16),iron);ring.rotation.x=Math.PI/2;ring.position.y=y;g.add(ring);}for(let i=0;i<10;i++){const a=i*Math.PI/5;box(g,Math.sin(a)*.37,.48,Math.cos(a)*.37,.015,.75,.015,dark);}return g; }
function crate(parent,x,z,scale=1) { const g=group(parent,x,z);g.scale.setScalar(scale);box(g,0,.32,0,.75,.64,.65,wood);for(const y of [.12,.53])box(g,0,y,.34,.78,.07,.05,dark);for(const x of [-.3,.3])box(g,x,.32,.35,.06,.56,.05,dark);const brace=box(g,0,.32,.37,.06,.75,.05,iron);brace.rotation.z=-.62;return g; }

function fixture(estate,parent,id,zone,x,y,z,style='pendant',options={}) {
  const g=group(parent,x,z);g.position.y=y;g.rotation.y=options.rot||0;g.name='lamp-'+id;g.userData.dynamic=true;
  const bulbMaterial=new THREE.MeshStandardMaterial({color:'#ffe4a2',emissive:'#ffb45c',emissiveIntensity:2.1,roughness:.3});
  const shade=material('#7a6440',{metalness:0,roughness:.9,side:THREE.DoubleSide,emissive:'#54380f',emissiveIntensity:.45});let bulb,offset=0,lightY=0;
  if(style==='pendant'){
    cylinder(g,0,.3,0,.012,.55,dark,8);cylinder(g,0,.06,0,.08,.08,iron);const cone=new THREE.Mesh(lampShadeGeometry(.28,.28),shade);cone.position.y=-.08;g.add(cone);const rim=new THREE.Mesh(new THREE.TorusGeometry(.28,.018,6,24),iron);rim.rotation.x=Math.PI/2;rim.position.y=-.22;g.add(rim);bulb=sphere(g,0,-.2,0,.065,bulbMaterial);lightY=-.28;
  }else if(style==='sconce'){
    box(g,0,0,0,.22,.32,.06,iron);box(g,0,-.04,.12,.06,.12,.23,iron);const cone=new THREE.Mesh(lampShadeGeometry(.17,.22),shade);cone.position.set(0,.12,.23);g.add(cone);bulb=sphere(g,0,.02,.23,.055,bulbMaterial);offset=.28;lightY=.01;
  }else if(style==='table'){
    cylinder(g,0,.03,0,.13,.06,iron);cylinder(g,0,.18,0,.035,.27,iron);const cone=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,.24,18,1,true),shade);cone.position.y=.36;g.add(cone);const rim2=new THREE.Mesh(new THREE.TorusGeometry(.2,.012,6,24),iron);rim2.rotation.x=Math.PI/2;rim2.position.y=.24;g.add(rim2);bulb=sphere(g,0,.25,0,.045,bulbMaterial);lightY=.27;
  }else{
    cylinder(g,0,1.35,0,.045,2.7,iron);box(g,0,2.55,0,.34,.45,.34,iron);box(g,0,2.55,.18,.25,.32,.025,material('#a49258',{transparent:true,opacity:.34,roughness:.2}));bulb=sphere(g,0,2.55,.02,.085,bulbMaterial);lightY=2.55;
  }
  const light=new THREE.PointLight(options.color||'#f4bd75',options.intensity||10,options.range||9,1.75);light.position.set(0,lightY,offset);g.add(light);
  const definition={id,zone,region:ZONES.find(z=>z.id===zone)?.region||zone,x:x+Math.sin(g.rotation.y)*offset,z:z+Math.cos(g.rotation.y)*offset,range:options.range||9,intensity:options.intensity||10,phase:options.phase||0,flicker:!!options.flicker,group:g,light,bulb};estate.lamps.push(definition);return definition;
}

export function decorateEstate(world,estate) {
  const house=estate.regions.house,cellar=estate.regions.cellar,attic=estate.regions.attic,garden=estate.regions.garden,forest=estate.regions.forest,tunnels=estate.regions.tunnels;
  carpet(house,0,4,2.35,4.2);carpet(house,4.15,4.4,2.1,3.6);carpet(house,0,-5,3.2,2.8);carpet(house,-10,0,1.8,8);carpet(house,10,0,1.8,8);carpet(house,-17,3.6,3.1,3.4);carpet(house,17,-4,3.3,3.8);carpet(house,17,4,3.3,3.6);
  panel(house,2.51,3.6,0,3.4,'x');panel(house,2.29,3.6,0,3.4,'x');panel(house,5.88,6.8,0,2.1,'x');panel(house,-2.8,7.87,2.2,0);panel(house,-3.8,-7.87,2.2,0);panel(house,20.88,-3.9,0,3.8,'x');panel(house,-20.88,1.5,0,3.2,'x');panel(house,11.88,-1.8,0,2.1,'x');panel(house,8.12,-1.8,0,2.1,'x');panel(house,-11.88,7,0,2.2,'x');panel(house,-8.12,7,0,2.2,'x');
  frame(house,-2.8,2.15,7.82,Math.PI,.8,1.05);frame(house,11.88,2.1,-1.5,-Math.PI/2,.7,.9);frame(house,-11.88,2.1,8.5,Math.PI/2,.7,.9);frame(house,-3.8,2.15,-7.82,0,.8,1.05);
  for(const x of [-10,10])for(const z of [-8,0,8])box(house,x,3.35,z,4,.16,.14,wood);
  chair(house,-17,-6.3,Math.PI);chair(house,17,-6.2,0);bed(house,18.8,-6.8,0);bed(house,14.2,1.25,0);bed(house,-17,10.15,0);world.addCollider(18.8,-6.8,1.25,2.2);world.addCollider(14.2,1.25,1.25,2.2);world.addCollider(-17,10.15,1.25,2.2);
  sink(house,-19.4,-14.65);bathtub(house,-13.55,-12.8);sink(house,19.4,-14.65);bathtub(house,13.55,-12.8);world.addCollider(-19.4,-14.65,.9,.55);world.addCollider(-13.55,-12.8,.9,1.8);world.addCollider(19.4,-14.65,.9,.55);world.addCollider(13.55,-12.8,.9,1.8);
  const couch=group(house,-17,.62);box(couch,0,.43,0,2,.3,.7,material('#4c5642'));box(couch,0,.8,-.3,2,.65,.18,material('#4c5642'));for(const x of [-.9,.9])box(couch,x,.65,0,.2,.55,.75,wood);world.addCollider(-17,.62,2,.75);
  for(const z of [11.3,13.4]){box(house,20.45,1.45,z,.55,.08,1.5,wood);for(let i=0;i<4;i++)box(house,20.45,1.62,z-.55+i*.32,.4,.28,.22,material(i%2?'#85856b':'#5a6a58'));}
  for(const z of [-49,-50.4])barrel(cellar,-10.5,z);for(const z of [-49,-50.4])world.addCollider(-10.5,z,.76,.76);crate(cellar,9,-49.5);world.addCollider(9,-49.5,.75,.65);for(const x of [-1.75,1.75])cylinder(cellar,x,2.65,-52,.055,16,iron).rotation.x=Math.PI/2;
  crate(attic,37,-30.55);crate(attic,42.5,-30.5);world.addCollider(37,-30.55,.75,.65);world.addCollider(42.5,-30.5,.75,.65);
  for(const x of [-5,5]){const planter=group(garden,x,21);box(planter,0,.28,0,.75,.55,.75,wood);for(let i=0;i<4;i++)sphere(planter,(i%2?1:-1)*.16,.65+(i%2)*.1,(i<2?1:-1)*.15,.24,material(i%2?'#42563a':'#536245'));world.addCollider(x,21,.75,.75);}

  fixture(estate,house,'bedroom','bedroom',4.2,3.12,4.8,'pendant',{intensity:8,range:8,phase:.4});
  fixture(estate,house,'nightstand','bedroom',2.85,.78,7.35,'table',{intensity:4,range:5,phase:1.3});
  fixture(estate,house,'hall','hall',0,3.1,5,'pendant',{intensity:10,range:10,phase:1.2});
  fixture(estate,house,'hall-back','back-room',0,3.1,-4.8,'pendant',{intensity:8,range:8,phase:2.4});
  fixture(estate,house,'kitchen','kitchen',-4,3.05,2,'pendant',{intensity:8,range:8,phase:2.2});
  fixture(estate,house,'east-entry','east-gallery',10,3.05,0,'pendant',{intensity:13,range:10,flicker:true,phase:.8});
  fixture(estate,house,'east-end','east-gallery',10,3.05,-8,'pendant',{intensity:9,range:9,phase:2.1});fixture(estate,house,'east-wall','east-gallery',11.78,2.2,-2.2,'sconce',{intensity:9,range:7,rot:-Math.PI/2,phase:1.1});
  fixture(estate,house,'west-entry','west-gallery',-10,3.05,4,'pendant',{intensity:10,range:9,phase:1.8});
  fixture(estate,house,'west-end','west-gallery',-10,3.05,-7,'pendant',{intensity:11,range:9,flicker:true,phase:2.8});
  fixture(estate,house,'office','office',-17.35,.9,-7.55,'table',{intensity:6,range:7,phase:1.5});
  fixture(estate,house,'living','living',-20.78,2.25,1.3,'sconce',{intensity:8,range:8,rot:Math.PI/2,phase:2.4});
  fixture(estate,house,'abandoned','abandoned',17,3.05,-4,'pendant',{intensity:9,range:9,flicker:true,phase:1.4});
  fixture(estate,house,'bath-west','bathroom-west',-17.8,2.25,-14.75,'sconce',{intensity:8,range:7,phase:2.8});
  fixture(estate,house,'bath-east','bathroom-east',17.8,2.25,-14.75,'sconce',{intensity:8,range:7,phase:1.4});
  fixture(estate,house,'guest','guest',-18.55,.8,10.05,'table',{intensity:5,range:6,phase:.7});
  fixture(estate,cellar,'cellar','cellar',0,3.05,-50,'pendant',{intensity:10,range:11,color:'#b7c89b',flicker:true,phase:.7});
  fixture(estate,cellar,'archives','archive',7,3.05,-57,'pendant',{intensity:9,range:9,color:'#d2bd85',phase:1.6});
  fixture(estate,attic,'attic','attic',40,3.05,-24,'pendant',{intensity:11,range:11,color:'#e0ac68',flicker:true,phase:1.8});
  fixture(estate,garden,'garden-left','garden',-2.7,0,11,'post',{intensity:15,range:13,phase:.5});fixture(estate,garden,'garden-right','garden',2.7,0,11,'post',{intensity:15,range:13,phase:1.2});
  fixture(estate,forest,'outbuilding','outbuilding',-17,3.05,43,'pendant',{intensity:9,range:9,phase:2.1});fixture(estate,forest,'old-building','old-building',17,3.05,53,'pendant',{intensity:11,range:10,flicker:true,phase:1.3});
  fixture(estate,tunnels,'tunnel','tunnels',0,3.05,-98,'pendant',{intensity:9,range:11,color:'#a8c3a4',flicker:true,phase:.4});fixture(estate,tunnels,'final','final',0,3.05,-117,'pendant',{intensity:12,range:12,color:'#e6b674',phase:1.1});
}

export function updateEstateLighting(estate,world,state,player,time) {
  const zone=estate.zone;if(!zone)return;
  const lamps=estate.lamps.filter(l=>l.region===zone.region),rooms=estate.roomLights.filter(l=>l.region===zone.region);
  const active=lampSelection({x:player.x,z:player.z,zone:zone.id},lamps,rooms,6);
  for(const lamp of estate.lamps){const level=lampLevel(time,lamp.phase,lamp.flicker&&state.settings.flash);lamp.group.visible=lamp.region===zone.region&&Math.hypot(player.x-lamp.x,player.z-lamp.z)<16;lamp.light.visible=active.has(lamp);lamp.light.intensity=lamp.intensity*level;lamp.bulb.material.emissiveIntensity=lamp.light.visible?2.15*level:.35;}
  for(const room of estate.roomLights){room.light.visible=active.has(room);room.light.intensity=room.intensity;}
  if(estate.atmosphere!==zone.region){estate.atmosphere=zone.region;const fog=world.scene.fog;if(fog){const outdoor=zone.region==='garden'||zone.region==='forest';fog.color.set(outdoor?'#1b2a33':zone.region==='tunnels'?'#0d1915':'#111b18');fog.density=outdoor?.028:zone.region==='tunnels'?.05:.035;if(world.scene.background?.isColor)world.scene.background.copy(fog.color);}if(world.houseAmbient)world.houseAmbient.intensity=zone.region==='garden'||zone.region==='forest'?.48:.32;if(world.houseMoon)world.houseMoon.intensity=zone.region==='garden'||zone.region==='forest'?.62:.38;}
}

export function fallbackMirror() { return material('#a3b49b',{map:mirrorSurface(),metalness:.65,roughness:.24,emissive:'#314d3e',emissiveIntensity:.28}); }
