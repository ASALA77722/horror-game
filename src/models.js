import * as THREE from 'three';

const mesh=(parent,geometry,material,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;};
const cylinder=(parent,top,bottom,height,material,x=0,y=0,z=0,segments=24)=>mesh(parent,new THREE.CylinderGeometry(top,bottom,height,segments),material,x,y,z);
const torus=(parent,radius,tube,material,y,segments=24)=>{const m=mesh(parent,new THREE.TorusGeometry(radius,tube,8,segments),material,0,y,0);m.rotation.x=Math.PI/2;return m;};

export function makeFlashlight() {
  const group=new THREE.Group();group.name='flashlight-model';group.userData.dynamic=true;
  const body=new THREE.MeshStandardMaterial({color:'#25362d',roughness:.48,metalness:.55});
  const rubber=new THREE.MeshStandardMaterial({color:'#17231c',roughness:.92,metalness:.05});
  const metal=new THREE.MeshStandardMaterial({color:'#778473',roughness:.3,metalness:.75});
  const brass=new THREE.MeshStandardMaterial({color:'#ad8a51',roughness:.4,metalness:.68});
  const reflector=new THREE.MeshStandardMaterial({color:'#b8c3a5',roughness:.25,metalness:.75});
  cylinder(group,.095,.105,.64,body,0,-.05);cylinder(group,.115,.115,.09,rubber,0,-.42);cylinder(group,.105,.105,.035,metal,0,-.48);torus(group,.083,.012,metal,-.50,20);
  for(const y of [-.29,-.19,-.09,.01])torus(group,.106,.008,rubber,y,24);
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3;const ridge=mesh(group,new THREE.BoxGeometry(.012,.25,.014),rubber,Math.sin(a)*.105,-.15,Math.cos(a)*.105);ridge.rotation.y=a;}
  const head=mesh(group,new THREE.LatheGeometry([new THREE.Vector2(.105,.22),new THREE.Vector2(.13,.28),new THREE.Vector2(.18,.40),new THREE.Vector2(.19,.53),new THREE.Vector2(.18,.58)],24),metal);head.name='flashlight-head';
  torus(group,.18,.014,metal,.58,32);torus(group,.145,.008,brass,.594,28);
  const backing=mesh(group,new THREE.CircleGeometry(.153,32),reflector,0,.588);backing.rotation.x=-Math.PI/2;
  const lens=mesh(group,new THREE.CircleGeometry(.139,32),new THREE.MeshBasicMaterial({color:'#28362b',side:THREE.DoubleSide}),0,.601);lens.rotation.x=-Math.PI/2;lens.name='flashlight-lens';
  const led=mesh(group,new THREE.SphereGeometry(.018,10,8),new THREE.MeshStandardMaterial({color:'#d3d6aa',emissive:'#9a9b61',emissiveIntensity:.22,roughness:.3}),0,.607);led.scale.y=.45;
  mesh(group,new THREE.BoxGeometry(.065,.055,.035),rubber,0,.09,.108);mesh(group,new THREE.BoxGeometry(.035,.025,.012),brass,0,.10,.13);
  group.userData.lens=lens;return group;
}

export function makeFace(skin,dark,eyeMaterial) {
  const group=new THREE.Group();group.name='presence-face';
  const skull=mesh(group,new THREE.SphereGeometry(.18,18,12),skin);skull.scale.set(.82,1.12,.78);
  const hair=mesh(group,new THREE.SphereGeometry(.186,18,10,0,Math.PI*2,0,Math.PI*.48),dark,0,.035,-.018);hair.scale.set(.88,1.08,.82);
  for(const side of [-1,1]){
    const socket=mesh(group,new THREE.SphereGeometry(.05,10,8),dark,side*.065,.025,.13);socket.scale.set(1.05,.48,.3);
    const eye=mesh(group,new THREE.SphereGeometry(.026,10,8),eyeMaterial,side*.065,.028,.15);eye.scale.set(.82,.35,.32);
    const pupil=mesh(group,new THREE.SphereGeometry(.009,8,6),dark,side*.065,.028,.16);pupil.scale.set(.6,.9,.3);
    const brow=mesh(group,new THREE.CapsuleGeometry(.006,.065,3,6),dark,side*.067,.055,.145);brow.rotation.z=Math.PI/2-side*.18;
    const crease=mesh(group,new THREE.CapsuleGeometry(.006,.07,3,6),dark,side*.105,-.045,.12);crease.rotation.z=side*.35;
    const strand=mesh(group,new THREE.CapsuleGeometry(.009,.16,3,6),dark,side*.135,-.035,-.025);strand.rotation.z=side*.16;
  }
  const nose=mesh(group,new THREE.SphereGeometry(.028,10,8),skin,0,-.025,.145);nose.scale.set(.55,1.25,.8);
  const mouth=mesh(group,new THREE.SphereGeometry(.046,12,8),dark,0,-.095,.13);mouth.scale.set(.65,.55,.22);
  return group;
}

export function makeCloak(material,height=1.6) {
  const points=[new THREE.Vector2(.23,0),new THREE.Vector2(.34,.14),new THREE.Vector2(.31,.48),new THREE.Vector2(.25,.87),new THREE.Vector2(.20,1.18),new THREE.Vector2(.12,1.42)];
  const geometry=new THREE.LatheGeometry(points,20),positions=geometry.attributes.position;
  for(let i=0;i<positions.count;i++){const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),angle=Math.atan2(z,x),fold=1+Math.sin(angle*7)*.035;positions.setXYZ(i,x*fold,y+(y<.2?Math.sin(angle*9)*.035:0),z*fold);}
  geometry.computeVertexNormals();const cloak=new THREE.Mesh(geometry,material);cloak.scale.y=height/1.42;cloak.name='presence-cloak';return cloak;
}

export function lampShadeGeometry(radius=.28,height=.28) {
  const geometry=new THREE.ConeGeometry(radius,height,32,1,true),positions=geometry.attributes.position;
  for(let i=0;i<positions.count;i++){const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),length=Math.hypot(x,z);if(length<.001)continue;const angle=Math.atan2(z,x),factor=1+Math.cos(angle*16)*.035;positions.setXYZ(i,x*factor,y,z*factor);}
  geometry.computeVertexNormals();return geometry;
}
