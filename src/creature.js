import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { material, creatureSkin, creatureCloth } from './textures.js';

const skin = material('#9ca99a', { map:creatureSkin(), roughness:.88 });
const darkSkin = material('#526456', { roughness:.94 });
const wound = material('#170f0d', { roughness:1 });
const socket = material('#070b08', { roughness:1 });
const eye = material('#c9c49a', { emissive:'#9d9256', emissiveIntensity:.08, roughness:.62 });
const pupil = material('#080c08', { roughness:.3 });
const hairMat = material('#555d52', { roughness:.88 });
const hairEdge = material('#818575', { roughness:.86 });
const dressMat = material('#b1a68a', { map:creatureCloth(), roughness:1 });
const seamMat = material('#4b4030', { roughness:1 });
const toothMat = material('#c4b88c', { roughness:.8 });
const stainedTooth = material('#8e825b', { roughness:.9 });
const sphereGeo = new THREE.SphereGeometry(1,24,16);
const toothGeo = new THREE.BoxGeometry(.012,.028,.006);
const bones = new Map();

function ellipsoid(parent,mat,x,y,z,sx,sy,sz) { const m=new THREE.Mesh(sphereGeo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m; }
function bone(parent,mat,length,radius,x=0,y=0,z=0) { const key=length+':'+radius;if(!bones.has(key))bones.set(key,new THREE.CapsuleGeometry(radius,Math.max(.02,length-radius*2),5,10));const m=new THREE.Mesh(bones.get(key),mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m; }
function tube(parent,points,radius,mat=hairMat) { const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,12,radius,5,false),mat);parent.add(mesh);return mesh; }
function mergeDirect(root,skip=[]) { const batches=new Map();for(const mesh of root.children){if(!mesh.isMesh||skip.includes(mesh))continue;const key=mesh.material.uuid;if(!batches.has(key))batches.set(key,{material:mesh.material,meshes:[]});batches.get(key).meshes.push(mesh);}for(const {material,meshes} of batches.values()){if(meshes.length<2)continue;const geometries=meshes.map(mesh=>{mesh.updateMatrix();let g=mesh.geometry.clone();if(g.index)g=g.toNonIndexed();g.applyMatrix4(mesh.matrix);return g;});const merged=mergeGeometries(geometries,false);if(merged){const m=new THREE.Mesh(merged,material);m.castShadow=true;root.add(m);for(const mesh of meshes){root.remove(mesh);if(mesh.geometry!==sphereGeo&&mesh.geometry!==toothGeo&&mesh.geometry!==skullGeo&&![...bones.values()].includes(mesh.geometry))mesh.geometry.dispose();}}geometries.forEach(g=>g.dispose());} }
function skullGeometry() { const g=new THREE.SphereGeometry(1,32,24);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i),z=p.getZ(i);const jaw=y<-.1?Math.max(.58,1+(y+.1)*.48):1;const cheek=Math.abs(x)>.55&&y<.1?.92:1;p.setXYZ(i,x*jaw*cheek,y,z*(y<-.1?.84:1));}g.computeVertexNormals();return g; }
const skullGeo=skullGeometry();

function addFace(head) {
  const skull=new THREE.Mesh(skullGeo,skin);skull.scale.set(.155,.295,.14);skull.castShadow=true;head.add(skull);
  ellipsoid(head,darkSkin,0,-.17,.015,.115,.095,.105);
  ellipsoid(head,skin,0,-.018,.142,.022,.075,.039);
  for(const side of [-1,1]) {
    const cheek=new THREE.BufferGeometry();cheek.setAttribute('position',new THREE.Float32BufferAttribute([side*.065,-.035,.145,side*.145,-.055,.12,side*.105,-.145,.125],3));cheek.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));cheek.setIndex(side===1?[0,2,1]:[0,1,2]);cheek.computeVertexNormals();head.add(new THREE.Mesh(cheek,darkSkin));
    tube(head,[[side*.07,.135,.13],[side*.11,.13,.14],[side*.145,.095,.12]],.009,darkSkin);
    ellipsoid(head,socket,side*.078,.061,.137,.085,.095,.028);
  }
  const eyeMeshes=[],pupils=[];
  for(const side of [-1,1]){
    const e=ellipsoid(head,eye,side*.078,.062,.17,.07,.048,.008);eyeMeshes.push(e);
    const p=ellipsoid(head,pupil,side*.078,.062,.18,.008,.013,.004);pupils.push(p);
    tube(head,[[side*.14,.084,.169],[side*.105,.125,.174],[side*.065,.13,.174],[side*.02,.105,.17]],.007,skin);
    tube(head,[[side*.14,.026,.169],[side*.105,-.005,.174],[side*.065,-.012,.174],[side*.02,.005,.17]],.006,darkSkin);
    tube(head,[[side*.09,.015,.167],[side*.095,-.035,.16],[side*.115,-.09,.145]],.0035,wound);
    tube(head,[[side*.02,.14,.145],[side*.065,.17,.145],[side*.115,.15,.13]],.003,darkSkin);
    tube(head,[[side*.025,.19,.14],[side*.075,.21,.13],[side*.115,.18,.12]],.0025,darkSkin);
  }
  const mouth=new THREE.Shape();mouth.moveTo(-.15,-.045);mouth.quadraticCurveTo(0,-.12,.15,-.045);mouth.quadraticCurveTo(.125,-.205,0,-.25);mouth.quadraticCurveTo(-.125,-.205,-.15,-.045);
  const mouthMesh=new THREE.Mesh(new THREE.ShapeGeometry(mouth),wound);mouthMesh.position.z=.151;head.add(mouthMesh);
  const teeth=[],stained=[];for(let i=0;i<17;i++){if(i===4||i===12)continue;const x=-.128+i*.016;const y=-.075-.034*(1-(x/.14)**2);const geo=toothGeo.clone();geo.scale(.88+(i%3)*.08,1.05+(i%4)*.16,1);geo.rotateZ(-x*.75+(i%2?.08:-.08));geo.translate(x,y,.158);(i===2||i===9?stained:teeth).push(geo);if(i>1&&i<15&&i!==7){const lower=toothGeo.clone();lower.scale(.82+(i%2)*.1,.78+(i%3)*.12,1);lower.rotateZ(x*.7+(i%2?-.1:.1));lower.translate(x,-.19+.065*(x/.14)**2,.158);(i===10?stained:teeth).push(lower);}}
  if(teeth.length){const teethMesh=new THREE.Mesh(mergeGeometries(teeth,false),toothMat);head.add(teethMesh);}if(stained.length){const stainedMesh=new THREE.Mesh(mergeGeometries(stained,false),stainedTooth);head.add(stainedMesh);}teeth.concat(stained).forEach(g=>g.dispose());
  tube(head,[[-.15,-.045,.157],[-.09,-.095,.165],[0,-.12,.169],[.09,-.095,.165],[.15,-.045,.157]],.005,wound);
  tube(head,[[-.145,-.06,.154],[-.11,-.16,.16],[0,-.248,.16],[.11,-.16,.16],[.145,-.06,.154]],.0045,wound);
  tube(head,[[-.15,-.045,.153],[-.175,-.015,.135]],.005,wound);tube(head,[[.15,-.045,.153],[.175,-.015,.135]],.005,wound);
  return {eyeMeshes,pupils,mouth:mouthMesh};
}

export function createCreature() {
  const group=new THREE.Group();group.name='Madame Veyre';
  const body=new THREE.Group();group.add(body);
  ellipsoid(body,skin,0,1.5,0,.205,.34,.115);ellipsoid(body,skin,0,1.25,0,.125,.2,.095);
  const dressPoints=[new THREE.Vector2(.13,.53),new THREE.Vector2(.22,.56),new THREE.Vector2(.27,.69),new THREE.Vector2(.23,1.02),new THREE.Vector2(.155,1.2),new THREE.Vector2(.2,1.45),new THREE.Vector2(.18,1.55)];
  const dress=new THREE.Mesh(new THREE.LatheGeometry(dressPoints,32),dressMat);const pos=dress.geometry.attributes.position;for(let i=0;i<pos.count;i++){const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i),n=Math.sin(i*8.3)*.012;pos.setXYZ(i,x+n,y+(y<.7?Math.sin(i*3.1)*.035:0),z+n);}dress.geometry.computeVertexNormals();dress.castShadow=true;body.add(dress);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.sin(a)*.16,z=Math.cos(a)*.16;tube(body,[[x,1.47,z],[x*1.2,1.08,z*1.2],[x*1.65,.62,z*1.65]],.0055,seamMat);}
  for(let i=0;i<7;i++){const x=-.12+i*.04;tube(body,[[x,1.45,.18],[x+.014,1.42,.2],[x,1.39,.19]],.005,seamMat);}
  for(let i=0;i<5;i++)tube(body,[[-.07+i*.035,1.2,.17],[-.055+i*.035,1.16,.18],[-.065+i*.035,1.12,.18]],.004,seamMat);
  bone(body,skin,.36,.052,0,1.82,0);
  const shawl=new THREE.Mesh(new THREE.TorusGeometry(.18,.055,8,24,Math.PI*1.55),material('#414e42',{roughness:1}));shawl.position.set(0,1.66,.025);shawl.rotation.set(Math.PI/2,0,Math.PI*.22);body.add(shawl);
  const head=new THREE.Group();head.position.set(0,2.04,.015);body.add(head);const face=addFace(head);
  ellipsoid(head,hairMat,0,.005,-.075,.19,.29,.13);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(1,24,16,0,Math.PI*2,0,Math.PI*.4),hairMat);cap.scale.set(.19,.29,.16);cap.position.set(0,.015,-.005);head.add(cap);
  const hair=[];const hairGroup=new THREE.Group();head.add(hairGroup);for(const side of [-1,1])for(let i=0;i<8;i++){const x=side*(.13+i*.009),z=-.065+i*.014;tube(hairGroup,[[x,.14,z],[x+side*.025,-.04,z+.075],[x+side*.04,-.26,z+.07],[x+side*.02,-.55,z+.04],[x+side*.075,-.8,z+.015]],.009+(i%3)*.003,i%3===0?hairEdge:hairMat);}mergeDirect(hairGroup);hair.push(hairGroup);
  for(let i=0;i<6;i++){const x=-.13+i*.052;tube(head,[[x,.08,-.13],[x*1.1,-.3,-.18],[x*1.3,-.68,-.17],[x*1.5,-.95,-.12]],.008,hairMat);}
  const legs=[];for(const side of [-1,1]){const leg=new THREE.Group();leg.position.set(side*.105,1.03,0);body.add(leg);bone(leg,skin,.47,.043,0,-.23,0);const shin=new THREE.Group();shin.position.y=-.47;leg.add(shin);bone(shin,skin,.45,.031,0,-.22,0);ellipsoid(shin,skin,0,-.46,.075,.055,.04,.13);for(let i=0;i<5;i++)ellipsoid(shin,skin,(i-2)*.018,-.46,.18,.012,.02,.038);mergeDirect(shin);legs.push({leg,shin});}
  const arms=[],fingers=[];for(const side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*.235,1.68,0);body.add(arm);bone(arm,skin,.52,.037,0,-.25,0);const elbow=new THREE.Group();elbow.position.y=-.51;arm.add(elbow);bone(elbow,skin,.49,.026,0,-.23,0);const hand=new THREE.Group();hand.position.set(0,-.51,.015);elbow.add(hand);ellipsoid(hand,skin,0,-.055,0,.043,.075,.023);const fs=[];for(let i=0;i<5;i++){const f=new THREE.Group();f.position.set((i-2)*.019,-.105,.006);hand.add(f);bone(f,skin,i===0?.15:.23,.0075,0,-.09,0);ellipsoid(f,skin,0,-.18,0,.008,.014,.008);mergeDirect(f);fs.push(f);}tube(hand,[[0,-.025,.026],[.014,-.055,.027],[-.013,-.075,.027],[.004,-.1,.027]],.003,material('#724338'));arms.push({arm,elbow,hand});fingers.push(fs);}
  mergeDirect(head,[...face.eyeMeshes,...face.pupils,face.mouth]);mergeDirect(body);
  const eyesTarget=new THREE.Vector3();let count=0;
  function animate(time,speed=0,state='PATROL',player=null) {
    const moving=Math.min(speed,1),gait=time*(moving>0?6:1.35);body.position.y=Math.sin(gait*2)*.012*moving-(state==='SEARCH'?.13:0);body.rotation.x=state==='SEARCH'?.18:0;
    legs[0].leg.rotation.x=Math.sin(gait)*.36*moving;legs[1].leg.rotation.x=-Math.sin(gait)*.36*moving;legs[0].shin.rotation.x=Math.max(0,-Math.sin(gait))*.21*moving;legs[1].shin.rotation.x=Math.max(0,Math.sin(gait))*.21*moving;
    arms[0].arm.rotation.x=Math.sin(gait+.55)*.23*moving+.025;arms[1].arm.rotation.x=-Math.sin(gait-.8)*.28*moving-.035;arms[0].arm.rotation.z=.075+Math.sin(time*.8)*.025;arms[1].arm.rotation.z=-.09+Math.sin(time*.7)*.035;arms[0].elbow.rotation.x=-.08;arms[1].elbow.rotation.x=-.13;arms[0].hand.rotation.z=0;arms[1].hand.rotation.z=0;
    fingers.forEach(fs=>fs.forEach((f,i)=>{f.rotation.x=Math.sin(time*.8+i)*.035;f.rotation.z=(i-2)*.045;}));
    head.rotation.z=Math.sin(time*.65)*.08+(state==='OBSERVE'?.22:0);head.rotation.y=state==='OBSERVE'&&time%19>16?Math.sin(time*.8)*2.05:Math.sin(time*.3)*.12;
    hair.forEach((h,i)=>{h.rotation.z=Math.sin(time*1.7+i*.6)*.035+Math.sin(gait)*.035*moving;h.rotation.x=Math.sin(time*1.1+i)*.025;});
    if(player){head.updateMatrixWorld(true);eyesTarget.copy(player);head.worldToLocal(eyesTarget);face.pupils.forEach((p,i)=>{p.position.x=(i===0?-.078:.078)+THREE.MathUtils.clamp(eyesTarget.x*.006,-.007,.007);p.position.y=.062+THREE.MathUtils.clamp((eyesTarget.y-2)*.008,-.006,.006);});}
    const blink=time%13;const closed=blink>12.7&&blink<12.84;face.eyeMeshes.forEach(e=>e.scale.y=closed?.004:.048);face.pupils.forEach(p=>p.scale.y=closed?.001:.013);
    if(count>0){arms[1].arm.rotation.x=-1.8;arms[1].arm.rotation.z=-.1;arms[1].elbow.rotation.x=-.3;fingers[1].forEach((f,i)=>{const extended=count===5?true:i>0&&i<=count;f.rotation.x=extended?0:1.7;f.rotation.z=(i-2)*.13;});}
    if(state==='WAVE'){arms[1].arm.rotation.x=-1.35;arms[1].elbow.rotation.x=-.55;arms[1].hand.rotation.z=Math.sin(time*3)*.3;fingers[1].forEach((f,i)=>{f.rotation.x=i===0?.3:Math.sin(time*3+i*.2)*.3+.45;});}
    if(state==='CAPTURE'){arms[0].arm.rotation.x=-1.3;arms[1].arm.rotation.x=-1.3;arms[0].arm.rotation.z=.5;arms[1].arm.rotation.z=-.5;head.rotation.z=.18;}
  }
  return {group,head,body,arms,legs,eyes:face.pupils,face,animate,setCount(n){count=n;},setVisible(v){group.visible=v;}};
}
