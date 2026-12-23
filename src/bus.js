import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { material } from './textures.js';

const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const unitBox=new THREE.BoxGeometry(1,1,1);unitBox.userData.shared=true;
const roundedCache=new Map(),cushionCache=new Map();
function rounded(w,h,d,r=.06,segments=2) { const key=[w,h,d,r,segments].join(':');if(!roundedCache.has(key)){const geometry=new RoundedBoxGeometry(w,h,d,segments,r);geometry.userData.shared=true;roundedCache.set(key,geometry);}return roundedCache.get(key); }
function mesh(parent,name,geometry,mat,x=0,y=0,z=0) { const object=new THREE.Mesh(geometry,mat);object.name=name;object.position.set(x,y,z);object.receiveShadow=true;parent.add(object);return object; }
function box(parent,name,x,y,z,w,h,d,mat,shadow=true) { const object=mesh(parent,name,unitBox,mat,x,y,z);object.scale.set(w,h,d);object.castShadow=shadow;return object; }
function soft(parent,name,x,y,z,w,h,d,mat,r=.06) { const object=mesh(parent,name,rounded(w,h,d,r),mat,x,y,z);object.castShadow=true;return object; }
function cushion(parent,name,x,y,z,w,h,d,mat,bulge=.035,axis='z') { const key=[w,h,d,bulge,axis].join(':');if(!cushionCache.has(key)){const geometry=rounded(w,h,d,Math.min(w,h,d)*.32,3).clone();const p=geometry.getAttribute('position');for(let i=0;i<p.count;i++){const xx=p.getX(i),yy=p.getY(i),zz=p.getZ(i),edge=Math.max(0,1-(xx/(w*.5))**2)*Math.max(0,1-(yy/(h*.5))**2);if(axis==='z')p.setZ(i,zz+Math.sign(zz||1)*edge*bulge);else p.setY(i,yy+Math.sign(yy||1)*edge*bulge);}geometry.computeVertexNormals();geometry.userData.shared=true;cushionCache.set(key,geometry);}return mesh(parent,name,cushionCache.get(key),mat,x,y,z); }
function shapedPanel(parent,name,w,h,depth,radius,mat,x,y,z) { const shape=new THREE.Shape(),a=-w/2,b=-h/2,c=w/2,d=h/2;shape.moveTo(a+radius,b);shape.lineTo(c-radius,b);shape.quadraticCurveTo(c,b,c,b+radius);shape.lineTo(c,d-radius);shape.quadraticCurveTo(c,d,c-radius,d);shape.lineTo(a+radius,d);shape.quadraticCurveTo(a,d,a,d-radius);shape.lineTo(a,b+radius);shape.quadraticCurveTo(a,b,a+radius,b);const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.025,bevelThickness:.025,curveSegments:8});const object=mesh(parent,name,geometry,mat,x,y,z);object.castShadow=true;return object; }
function frame(parent,name,width,height,x,y,z,mat,thickness=.035,depth=.045) { for(const side of [-1,1]){soft(parent,`${name}-side-${side}`,x+side*(width/2-thickness/2),y,z,thickness,height,depth,mat,thickness*.35);soft(parent,`${name}-edge-${side}`,x,y+side*(height/2-thickness/2),z,width,thickness,depth,mat,thickness*.35);} }
function glassSurface(width,height,curve=.09) { const positions=[],uv=[],indices=[],segments=20,rows=8;for(let j=0;j<=rows;j++){const v=j/rows;for(let i=0;i<=segments;i++){const u=i/segments,x=(u-.5)*width,y=(v-.5)*height,z=curve*(Math.abs(u-.5)*2)**2+.085*(v-.5);positions.push(x,y,z);uv.push(u,v);if(i<segments&&j<rows){const a=j*(segments+1)+i,b=a+1,c=a+segments+1,d=c+1;indices.push(a,b,c,b,d,c);}}}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry; }
function rod(parent,name,start,end,radius,mat,segments=8) { const a=V(...start),b=V(...end),direction=b.clone().sub(a),object=mesh(parent,name,new THREE.CylinderGeometry(radius,radius,direction.length(),segments,1,true),mat);object.position.copy(a.add(b).multiplyScalar(.5));object.quaternion.setFromUnitVectors(V(0,1,0),direction.normalize());return object; }
function panel(parent,name,x,y,z,w,h,mat,rotation=0) { const object=mesh(parent,name,new THREE.PlaneGeometry(w,h),mat,x,y,z);object.rotation.y=rotation;return object; }
function line(parent,name,points,radius,mat) { const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));return mesh(parent,name,new THREE.TubeGeometry(curve,Math.max(6,points.length*4),radius,5,false),mat); }
function decal(parent,name,x,y,z,w,h,text,rotation,signTexture,mat) { const texture=signTexture?.(text,w/h);const options={map:texture,roughness:.55,metalness:.12,side:THREE.FrontSide};if(name.startsWith('route-'))Object.assign(options,{emissive:'#f3b365',emissiveMap:texture,emissiveIntensity:1.45});const object=panel(parent,name,x,y,z,w,h,texture?new THREE.MeshStandardMaterial(options):mat,rotation);object.receiveShadow=false;return object; }
function crossSection(parent,name,sections,z1,z2,mat) {
  const positions=[],indices=[];for(const z of [z1,z2])for(const [x,y] of sections)positions.push(x,y,z);
  const n=sections.length;for(let i=0;i<n-1;i++){const a=i,b=i+1,c=i+n,d=i+n+1;indices.push(a,c,b,b,c,d);}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute([...sections,...sections].flatMap(([x,y],i)=>[i<n?x/2.6:x/2.6,(i<n?0:1)]),2));geometry.setIndex(indices);geometry.computeVertexNormals();return mesh(parent,name,geometry,mat);
}
function tire(parent,name,x,z,materials) {
  const group=new THREE.Group();group.name=name;group.userData.dynamic=true;group.position.set(x,.48,z);parent.add(group);
  const side=Math.sign(x),rubber=mesh(group,`${name}-rubber`,new THREE.CylinderGeometry(.46,.46,.29,40,1),materials.rubber);rubber.rotation.z=Math.PI/2;rubber.castShadow=true;
  const wall=mesh(group,`${name}-sidewall`,new THREE.CylinderGeometry(.385,.385,.30,40,1),materials.tireSide);wall.rotation.z=Math.PI/2;
  const rim=mesh(group,`${name}-rim`,new THREE.CylinderGeometry(.255,.255,.315,32,1),materials.rim);rim.rotation.z=Math.PI/2;
  const hub=mesh(group,`${name}-hub`,new THREE.CylinderGeometry(.112,.112,.34,24,1),materials.dark);hub.rotation.z=Math.PI/2;
  const trim=mesh(group,`${name}-trim`,new THREE.TorusGeometry(.255,.015,6,40),materials.metal,side*.165);trim.rotation.y=Math.PI/2;
  const bead=mesh(group,`${name}-bead`,new THREE.TorusGeometry(.345,.012,6,40),materials.rubber,side*.16);bead.rotation.y=Math.PI/2;
  for(let i=0;i<6;i++){const a=i*Math.PI/3;const bolt=mesh(group,`${name}-bolt-${i}`,new THREE.CylinderGeometry(.020,.020,.025,8),materials.metal,side*.181,Math.cos(a)*.15,Math.sin(a)*.15);bolt.rotation.z=Math.PI/2;const hole=mesh(group,`${name}-vent-${i}`,new THREE.CylinderGeometry(.052,.052,.02,12),materials.dark,side*.17,Math.cos(a+.24)*.205,Math.sin(a+.24)*.205);hole.rotation.z=Math.PI/2;}
  for(const offset of [-.105,.105]){const ring=mesh(group,`${name}-tread`,new THREE.TorusGeometry(.455,.013,5,40),materials.tireSide,offset);ring.rotation.y=Math.PI/2;}
  const blocks=new THREE.InstancedMesh(unitBox,materials.tireSide,48);blocks.name=`${name}-tread-blocks`;const dummy=new THREE.Object3D();for(let i=0;i<48;i++){const a=i*Math.PI*2/48,xOffset=i%2?.055:-.055;dummy.position.set(xOffset,Math.cos(a)*.457,Math.sin(a)*.457);dummy.rotation.set(a,0,0);dummy.scale.set(.13,.018,.07);dummy.updateMatrix();blocks.setMatrixAt(i,dummy.matrix);}blocks.instanceMatrix.needsUpdate=true;group.add(blocks);
  return group;
}
function wheelArch(parent,name,x,z,mat,liner) {
  const shape=new THREE.Shape();shape.absarc(0,0,.59,0,Math.PI,false);shape.lineTo(.50,0);shape.absarc(0,0,.50,Math.PI,0,true);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:.10,bevelEnabled:true,bevelSegments:2,bevelSize:.012,bevelThickness:.012,curveSegments:20});const object=mesh(parent,name,geo,mat,x,.48,z);object.rotation.y=x>0?Math.PI/2:-Math.PI/2;object.position.x=x;object.position.z=z+.05;
  const inner=mesh(parent,`${name}-liner`,new THREE.TorusGeometry(.52,.035,6,28,Math.PI),liner,x-Math.sign(x)*.07,.48,z);inner.rotation.y=Math.PI/2;return object;
}
function seat(parent,name,x,z,materials) {
  const group=new THREE.Group();group.name=name;group.position.set(x,0,z);parent.add(group);
  for(const sx of [-.23,.23]){soft(group,`${name}-leg`,sx,.37,.03,.065,.54,.095,materials.dark,.025);soft(group,`${name}-foot`,sx,.13,.03,.23,.065,.31,materials.metal,.025);}
  soft(group,`${name}-base`,0,.65,0,.70,.15,.68,materials.dark,.055);
  cushion(group,`${name}-cushion`,0,.76,-.045,.65,.17,.61,materials.fabric,.045,'y');
  const shell=soft(group,`${name}-shell`,0,1.05,.27,.72,.75,.15,materials.dark,.07);shell.rotation.x=-.13;
  const back=cushion(group,`${name}-back`,0,1.05,.20,.66,.63,.19,materials.fabric,.045);back.rotation.x=-.13;
  const upper=cushion(group,`${name}-headrest`,0,1.36,.25,.56,.21,.17,materials.fabric,.028);upper.rotation.x=-.13;
  for(const side of [-1,1]){
    const edge=box(group,`${name}-piping-${side}`,side*.29,1.02,.235,.026,.48,.10,materials.seam);edge.rotation.x=-.13;
    rod(group,`${name}-arm-${side}`,[side*.34,.76,-.18],[side*.34,.90,-.17],.023,materials.dark);rod(group,`${name}-armrest-${side}`,[side*.34,.90,-.17],[side*.34,.90,.17],.028,materials.metal);
    for(const offset of [-.10,.10]){const stitch=mesh(group,`${name}-stitch`,new THREE.SphereGeometry(.009,6,4),materials.label,side*.23,1.03+offset,.302);stitch.scale.z=.35;}
  }
  for(const sx of [-.13,0,.13]){const channel=box(group,`${name}-channel`,sx,1.03,.304,.009,.39,.012,materials.seam);channel.rotation.x=-.13;}
  for(const sx of [-.13,.13]){const button=mesh(group,`${name}-button`,new THREE.SphereGeometry(.014,8,6),materials.seam,sx,1.06,.319);button.scale.z=.32;}
  box(group,`${name}-number`,0,1.34,.344,.115,.055,.014,materials.dark);box(group,`${name}-number-mark`,0,1.34,.355,.05,.008,.008,materials.label);
  rod(group,`${name}-rear-handle`,[-.18,1.30,.38],[.18,1.30,.38],.015,materials.metal);
  return group;
}
function passenger(parent,name,x,z,coat) {
  const group=new THREE.Group();group.name=name;group.position.set(x,0,z);group.userData.dynamic=true;parent.add(group);
  const skin=material('#8a765e',{roughness:.95}),hair=material('#2b2823',{roughness:1}),dark=material('#202820',{roughness:.93}),clothes=material(coat,{roughness:.97});
  cushion(group,`${name}-torso`,0,1.0,.13,.37,.48,.27,clothes,.035);
  const head=mesh(group,`${name}-head`,new THREE.SphereGeometry(.14,20,14),skin,0,1.36,.12);head.scale.set(.87,1.15,.92);
  const cap=mesh(group,`${name}-hair`,new THREE.SphereGeometry(.146,20,12,0,Math.PI*2,0,Math.PI*.57),hair,0,1.40,.10);cap.scale.set(.89,1.05,.96);
  for(const side of [-1,1]){const ear=mesh(group,`${name}-ear`,new THREE.SphereGeometry(.026,10,8),skin,side*.116,1.36,.11);ear.scale.set(.48,1,.75);}
  soft(group,`${name}-collar`,0,1.23,.15,.23,.075,.18,dark,.03);
  for(const side of [-1,1]){
    rod(group,`${name}-shoulder`,[side*.15,1.16,.13],[side*.22,.92,.11],.06,clothes);
    rod(group,`${name}-forearm`,[side*.22,.92,.11],[side*.16,.79,-.08],.045,clothes);
    mesh(group,`${name}-hand`,new THREE.SphereGeometry(.045,8,6),skin,side*.16,.79,-.08);
    rod(group,`${name}-thigh`,[side*.10,.72,.08],[side*.11,.63,-.28],.075,dark);rod(group,`${name}-shin`,[side*.11,.63,-.28],[side*.11,.24,-.36],.052,dark);soft(group,`${name}-shoe`,side*.11,.17,-.40,.13,.11,.26,dark,.035);
  }
  return group;
}
function driver(parent,materials) {
  const group=new THREE.Group();group.name='bus-driver';group.position.set(-.54,0,-2.40);group.rotation.y=Math.PI;group.userData.dynamic=true;parent.add(group);
  const skin=material('#9e8768',{roughness:.9}),hair=material('#302b23',{roughness:.98}),coat=material('#34453e',{roughness:.85});
  cushion(group,'bus-driver-torso',0,1.13,0,.44,.56,.29,coat,.045);
  const head=mesh(group,'bus-driver-head',new THREE.SphereGeometry(.15,24,18),skin,0,1.61,.025);head.scale.set(.87,1.10,.90);
  const cap=mesh(group,'bus-driver-hair',new THREE.SphereGeometry(.152,20,14,0,Math.PI*2,0,Math.PI*.53),hair,0,1.66,.008);cap.scale.set(.95,1.02,.97);
  soft(group,'bus-driver-cap',0,1.75,.03,.33,.065,.29,materials.dark,.032);soft(group,'bus-driver-cap-peak',0,1.71,.18,.28,.035,.17,materials.dark,.02);
  box(group,'bus-driver-cap-badge',0,1.75,.18,.075,.026,.012,materials.label);soft(group,'bus-driver-shirt',0,1.27,.153,.12,.18,.018,material('#a2a78a',{roughness:.85}),.015);soft(group,'bus-driver-tie',0,1.24,.17,.035,.16,.018,materials.seam,.012);
  for(const side of [-1,1]){const ear=mesh(group,'bus-driver-ear',new THREE.SphereGeometry(.028,10,8),skin,side*.128,1.60,.018);ear.scale.set(.45,1,.72);const collar=soft(group,'bus-driver-collar',side*.07,1.36,.15,.09,.07,.025,materials.dark,.018);collar.rotation.z=side*.3;}
  const nose=mesh(group,'bus-driver-nose',new THREE.SphereGeometry(.025,10,8),skin,0,1.60,.155);nose.scale.set(.65,1,.9);
  for(const side of [-1,1]){
    rod(group,'bus-driver-upper-arm',[side*.21,1.30,0],[side*.28,1.04,.18],.067,coat);rod(group,'bus-driver-forearm',[side*.28,1.04,.18],[side*.18,1.23,.67],.048,coat);mesh(group,'bus-driver-hand',new THREE.SphereGeometry(.052,10,8),skin,side*.18,1.23,.69);
    rod(group,'bus-driver-thigh',[side*.13,.83,.01],[side*.13,.66,.34],.085,materials.dark);rod(group,'bus-driver-shin',[side*.13,.66,.34],[side*.13,.25,.41],.055,materials.dark);soft(group,'bus-driver-shoe',side*.13,.17,.48,.15,.12,.28,materials.dark,.045);
    const eye=mesh(group,'bus-driver-eye',new THREE.SphereGeometry(.014,8,6),materials.dark,side*.055,1.63,.145);eye.scale.set(.9,.55,.35);
  }
  box(group,'bus-driver-badge',-.10,1.26,.151,.075,.025,.012,materials.label);return group;
}

export function createBus(textures={}) {
  const bus=new THREE.Group();bus.name='val-brume-bus';bus.userData.dynamic=true;bus.userData.preservePBR=true;
  const environment=textures.environment||null;
  const paint=new THREE.MeshPhysicalMaterial({color:'#b2a071',map:textures.paint||null,bumpMap:textures.paintBump||null,bumpScale:.022,roughnessMap:textures.paintRoughness||null,roughness:.66,metalness:.18,clearcoat:.24,clearcoatRoughness:.55,envMap:environment,envMapIntensity:.30});
  const faded=paint.clone();faded.color.set('#b9a16b');faded.roughness=.70;faded.clearcoat=.18;
  const roof=material('#34433a',{roughness:.62,metalness:.28,envMap:environment,envMapIntensity:.22,side:THREE.DoubleSide});
  const dark=material('#26332b',{roughness:.68,metalness:.16,envMap:environment,envMapIntensity:.22});
  const rubber=material('#111715',{roughness:.95,bumpMap:textures.metalBump||null,bumpScale:.014});const tireSide=material('#30372e',{roughness:.86,bumpMap:textures.metalBump||null,bumpScale:.012});
  const metal=material('#778573',{roughness:.38,metalness:.72,bumpMap:textures.metalBump||null,bumpScale:.008,envMap:environment,envMapIntensity:.45});const rim=material('#7e8b75',{roughness:.38,metalness:.68,envMap:environment,envMapIntensity:.48});const gaugeMetal=material('#5e705f',{roughness:.4,metalness:.65,envMap:environment,envMapIntensity:.28});
  const fabric=material('#657a6b',{map:textures.fabric||null,bumpMap:textures.fabricBump||null,bumpScale:.018,roughnessMap:textures.fabricRoughness||null,roughness:.92,envMap:environment,envMapIntensity:.08});const seam=material('#2b4136',{roughness:.88});
  const floor=material('#89917b',{map:textures.floor||null,bumpMap:textures.metalBump||null,bumpScale:.015,roughness:.86,metalness:.08});
  const label=material('#d8b471',{roughness:.48,metalness:.28,envMap:environment,envMapIntensity:.35});
  const glass=new THREE.MeshPhysicalMaterial({color:'#91aa9d',transparent:true,opacity:.10,roughness:.15,metalness:.08,clearcoat:.32,clearcoatRoughness:.22,envMap:environment,envMapIntensity:.34,depthWrite:false,side:THREE.DoubleSide});
  const frontGlass=new THREE.MeshPhysicalMaterial({color:'#87a394',transparent:true,opacity:.05,roughness:.16,metalness:.05,clearcoat:.22,clearcoatRoughness:.28,envMap:environment,envMapIntensity:.22,depthWrite:false,side:THREE.DoubleSide});
  const dirtyGlass=textures.glass?new THREE.MeshBasicMaterial({map:textures.glass,transparent:true,opacity:.20,depthWrite:false,side:THREE.DoubleSide}):null;
  const reflection=textures.reflection?new THREE.MeshBasicMaterial({map:textures.reflection,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide}):null;
  const frontReflection=reflection?.clone();if(frontReflection)frontReflection.opacity=.06;
  const glow=new THREE.MeshStandardMaterial({color:'#e8dca6',map:textures.lens||null,emissive:'#ffce75',emissiveMap:textures.lens||null,emissiveIntensity:1.4,roughness:.25,metalness:.15,envMap:environment,envMapIntensity:.4});
  const amber=material('#b8793d',{emissive:'#b74e20',emissiveIntensity:.42,roughness:.27,metalness:.18,envMap:environment,envMapIntensity:.35});
  const red=material('#963f32',{emissive:'#b32b20',emissiveIntensity:1.0,roughness:.29,metalness:.16,envMap:environment,envMapIntensity:.3});
  const interior=material('#c7c4a0',{emissive:'#efda9f',emissiveIntensity:1.0,roughness:.5});
  const livery=textures.livery?new THREE.MeshBasicMaterial({map:textures.livery,transparent:true,alphaTest:.08,depthWrite:false}):null;
  const plate=textures.plate?new THREE.MeshStandardMaterial({map:textures.plate,roughness:.48,metalness:.22}):null;
  const shadow=textures.shadow?new THREE.MeshBasicMaterial({map:textures.shadow,transparent:true,opacity:.72,depthWrite:false}):null;
  const materials={paint,faded,roof,dark,rubber,tireSide,metal,rim,gaugeMetal,fabric,seam,floor,label,glass,frontGlass,dirtyGlass,reflection,frontReflection,glow,amber,red,interior,livery,plate,shadow};const wheels=[];

  soft(bus,'bus-chassis',0,.23,0,2.37,.21,8.02,dark,.055);box(bus,'bus-floor',0,.37,0,2.31,.10,7.76,floor);
  box(bus,'bus-aisle',0,.435,.15,.65,.022,6.7,dark);
  for(let z=-2.9;z<3.8;z+=.35)box(bus,'bus-aisle-rib',0,.45,z,.61,.014,.025,metal);
  if(shadow){const contact=mesh(bus,'bus-contact-shadow',new THREE.PlaneGeometry(3.7,9.3),shadow,0,.065,0);contact.rotation.x=-Math.PI/2;contact.renderOrder=0;contact.receiveShadow=false;}
  for(const side of [-1,1]){soft(bus,'bus-lower-skirt',side*1.20,.43,0,.14,.22,7.75,dark,.055);soft(bus,'bus-side-belt',side*1.295,.99,0,.035,.055,7.65,faded,.022);}
  for(const side of [-1,1]){
    const segments=side===1?[[-3.86,-3.10],[-2.20,3.86]]:[[-3.86,3.86]];
    box(bus,'bus-sill',side*1.18,.48,0,.18,.25,7.9,dark);
    for(const [start,end] of segments){const length=end-start,z=(start+end)/2;soft(bus,'bus-side-lower',side*1.22,.76,z,.13,.48,length,paint,.06);box(bus,'bus-side-stripe',side*1.295,.82,z,.025,.10,length,faded);box(bus,'bus-side-trim',side*1.30,.55,z,.035,.045,length,metal);soft(bus,'bus-window-sill',side*1.20,1.19,z,.17,.10,length,dark,.035);}
    soft(bus,'bus-window-upper',side*1.22,2.48,0,.16,.18,7.74,paint,.06);
    box(bus,'bus-window-upper-trim',side*1.31,2.56,0,.035,.045,7.72,metal);soft(bus,'bus-side-roof',side*1.15,2.67,0,.18,.13,7.74,roof,.055);
    for(const z of [-3.25,-2.05,-.85,.35,1.55,2.75,3.75]){soft(bus,'bus-window-post',side*1.23,1.85,z,.13,1.25,.085,dark,.035);box(bus,'bus-window-post-trim',side*1.31,1.85,z,.022,1.21,.027,metal);}
    for(const z of [-2.65,-1.45,-.25,.95,2.15,3.30]){
      if(side===1&&z===-2.65)continue;
      const pane=panel(bus,'bus-side-glass',side*1.235,1.86,z,1.08,1.15,glass,side===1?Math.PI/2:-Math.PI/2);pane.castShadow=false;
      if(reflection){const sheen=panel(bus,'bus-side-reflection',side*1.242,1.86,z,1.06,1.13,reflection,side===1?Math.PI/2:-Math.PI/2);sheen.castShadow=false;}
      box(bus,'bus-window-rubber',side*1.255,1.88,z,.04,.045,1.08,dark);box(bus,'bus-window-rubber-upper',side*1.255,2.42,z,.04,.035,1.08,dark);
      soft(bus,'bus-window-latch',side*1.27,1.78,z+.25,.035,.035,.10,metal,.012);
      for(const offset of [-.42,.42])box(bus,'bus-window-bolt',side*1.30,1.30,z+offset,.016,.03,.035,metal);
    }
    for(const z of [-2.62,2.64]){wheels.push(tire(bus,`bus-wheel-${side}-${z}`,side*1.31,z,materials));wheelArch(bus,`bus-wheel-arch-${side}-${z}`,side*1.29,z,paint,dark);}
    for(const z of [-1.10,1.05,2.00]){box(bus,'bus-panel-seam',side*1.30,.75,z,.012,.30,.014,dark);box(bus,'bus-panel-rivet',side*1.315,.98,z,.012,.023,.025,metal);}
    if(livery){soft(bus,'bus-livery-panel',side*1.315,.78,.15,.045,.30,1.82,dark,.02);panel(bus,`bus-side-livery-${side}`,side*1.345,.78,.15,1.74,.27,livery,side===1?Math.PI/2:-Math.PI/2);}
    soft(bus,'bus-service-hatch',side*1.305,.76,3.15,.045,.40,.67,paint,.035);for(let i=0;i<4;i++)box(bus,'bus-service-vent',side*1.333,.70+i*.045,3.15,.014,.014,.42,dark);
    box(bus,'bus-side-marker',side*1.315,1.08,3.65,.025,.075,.12,amber);box(bus,'bus-side-marker',side*1.315,1.08,-3.65,.025,.075,.12,amber);
    rod(bus,'bus-mirror-arm',[side*1.10,2.06,-3.42],[side*1.52,2.03,-3.68],.025,dark);rod(bus,'bus-mirror-arm',[side*1.52,2.03,-3.68],[side*1.60,1.83,-3.68],.025,dark);
    soft(bus,'bus-exterior-mirror',side*1.60,1.78,-3.68,.15,.32,.12,dark,.06);panel(bus,'bus-exterior-mirror-glass',side*1.60,1.78,-3.605,.10,.23,material('#71807a',{metalness:.75,roughness:.18}));
  }
  const curvedRoof=crossSection(bus,'bus-curved-roof',[[-1.13,2.68],[-1.08,2.75],[-.91,2.82],[0,2.86],[.91,2.82],[1.08,2.75],[1.13,2.68]],-3.80,3.76,roof);curvedRoof.userData.keep=true;
  soft(bus,'bus-roof-vent',0,2.89,.35,.75,.13,1.05,dark,.06);for(let i=0;i<6;i++)box(bus,'bus-roof-vent-slat',0,2.97,-.05+i*.16,.58,.018,.035,metal);
  box(bus,'bus-ceiling',0,2.64,.05,2.16,.10,7.45,material('#4e5d50',{roughness:.88}));
  for(const side of [-1,1]){soft(bus,'bus-ceiling-trim',side*.89,2.53,.05,.09,.12,7.35,dark,.035);rod(bus,'bus-ceiling-edge',[side*.98,2.46,-3.55],[side*.98,2.46,3.58],.018,metal);}
  for(const z of [-2.75,-.75,1.25,3.10]){soft(bus,'bus-ceiling-light-frame',0,2.53,z,.43,.085,.66,dark,.035);soft(bus,'bus-ceiling-light',0,2.48,z,.32,.025,.52,interior,.012);for(const side of [-1,1])box(bus,'bus-ceiling-light-edge',side*.18,2.49,z,.018,.035,.55,metal);}
  for(const side of [-1,1]){rod(bus,'bus-interior-rail',[side*.47,2.34,-3.10],[side*.47,2.34,3.35],.024,metal);for(const z of [-2.8,-1.45,-.10,1.25,2.60])rod(bus,'bus-rail-support',[side*.47,2.34,z],[side*.47,2.60,z],.019,metal);}
  for(const z of [-1.15,1.15,2.65]){rod(bus,'bus-overhead-grab',[-.45,2.34,z],[.45,2.34,z],.022,metal);for(const x of [-.28,.28]){const strap=mesh(bus,'bus-hanging-strap',new THREE.TorusGeometry(.075,.012,6,18),dark,x,2.12,z);strap.scale.y=1.35;rod(bus,'bus-strap-link',[x,2.24,z],[x,2.33,z],.010,metal);}}
  for(const x of [-.45,.45])rod(bus,'bus-handrail',[x,1.03,-2.82],[x,2.26,-2.82],.026,metal);
  rod(bus,'bus-handrail-top',[-.45,2.26,-2.82],[.45,2.26,-2.82],.026,metal);
  soft(bus,'bus-rear-panel',0,.82,3.83,2.40,.72,.13,paint,.06);soft(bus,'bus-rear-header',0,2.63,3.83,2.40,.30,.13,paint,.06);for(const side of [-1,1])soft(bus,'bus-rear-pillar',side*1.13,1.83,3.83,.18,1.35,.13,paint,.06);soft(bus,'bus-rear-window-sill',0,1.34,3.83,2.08,.23,.13,dark,.05);frame(bus,'bus-rear-window-frame',1.88,1.01,0,1.97,3.92,dark,.065,.10);panel(bus,'bus-rear-window',0,1.97,3.96,1.72,.85,glass);if(reflection)panel(bus,'bus-rear-reflection',0,1.97,3.968,1.70,.83,reflection);soft(bus,'bus-rear-bumper',0,.55,3.97,2.45,.20,.18,dark,.065);for(const side of [-1,1]){soft(bus,'bus-rear-light-housing',side*.91,1.01,3.98,.34,.18,.06,dark,.05);soft(bus,'bus-rear-light',side*.91,1.01,4.02,.27,.12,.035,red,.03);box(bus,'bus-rear-reflector',side*.67,.65,4.02,.18,.055,.025,amber);}
  if(plate)panel(bus,'bus-rear-plate',0,.79,4.025,.52,.13,plate);rod(bus,'bus-exhaust',[-.75,.25,3.62],[-.75,.25,4.15],.045,metal);

  // Front fascia: curved glass, a shaped shell and separate recessed lamp housings.
  shapedPanel(bus,'bus-front-lower',2.42,.72,.15,.16,paint,0,.82,-4.08);soft(bus,'bus-front-bumper',0,.44,-4.04,2.55,.19,.23,dark,.07);box(bus,'bus-front-bumper-trim',0,.52,-4.17,2.42,.045,.025,metal);
  shapedPanel(bus,'bus-front-header',2.47,.30,.15,.11,paint,0,2.63,-4.08);box(bus,'bus-front-header-trim',0,2.48,-4.07,2.45,.045,.05,dark);
  for(const side of [-1,1]){
    const pillar=soft(bus,'bus-front-pillar',side*1.18,1.79,-3.98,.17,1.40,.17,paint,.065);pillar.rotation.z=side*.055;
    soft(bus,'bus-front-window-seal',side*1.10,1.82,-4.075,.045,1.27,.065,dark,.02);
    shapedPanel(bus,'bus-front-light-surround',.43,.29,.08,.075,dark,side*.92,.78,-4.13);frame(bus,'bus-headlight-bezel',.34,.19,side*.92,.79,-4.185,metal,.019,.026);panel(bus,'bus-headlight',side*.92,.79,-4.20,.29,.15,glow,Math.PI);soft(bus,'bus-indicator',side*.92,1.02,-4.12,.23,.065,.04,amber,.02);
    box(bus,'bus-front-vent',side*.75,.63,-4.105,.30,.06,.025,dark);
  }
  const windshieldGeometry=glassSurface(2.21,1.22,.10),windshield=mesh(bus,'bus-windshield',windshieldGeometry,frontGlass,0,1.82,-4.10);windshield.castShadow=false;windshield.receiveShadow=false;windshield.userData.dynamic=true;
  if(dirtyGlass){const weather=mesh(bus,'bus-windshield-weather',windshieldGeometry,dirtyGlass,0,1.82,-4.105);weather.castShadow=false;weather.receiveShadow=false;}
  if(frontReflection){const sheen=mesh(bus,'bus-windshield-reflection',windshieldGeometry,frontReflection,0,1.82,-4.108);sheen.castShadow=false;sheen.receiveShadow=false;}
  line(bus,'bus-windshield-gasket',[[-1.10,1.21,-4.03],[-.6,1.21,-4.08],[0,1.21,-4.10],[.6,1.21,-4.08],[1.10,1.21,-4.03]],.025,dark);line(bus,'bus-windshield-gasket',[[-1.10,2.43,-4.00],[-.6,2.43,-4.045],[0,2.43,-4.06],[.6,2.43,-4.045],[1.10,2.43,-4.00]],.025,dark);
  box(bus,'bus-front-divider',0,1.82,-4.11,.05,1.22,.08,dark);box(bus,'bus-front-divider-trim',0,1.82,-4.16,.014,1.19,.025,metal);
  for(const x of [-.56,.56]){
    const wiper=new THREE.Group();wiper.name=`bus-wiper-${x<0?'left':'right'}`;wiper.userData.dynamic=true;wiper.position.set(x,1.29,-4.17);wiper.rotation.z=x<0?.20:-.20;bus.add(wiper);
    rod(wiper,'bus-wiper-arm',[0,0,0],[x<0?.17:-.17,.37,.025],.014,metal);rod(wiper,'bus-wiper-blade',[x<0?.11:-.11,.37,.028],[x<0?.41:-.41,.39,.028],.019,dark);mesh(wiper,'bus-wiper-pivot',new THREE.SphereGeometry(.027,10,8),dark);
  }
  const grille=shapedPanel(bus,'bus-front-grille',.82,.25,.06,.045,dark,0,.79,-4.14);grille.userData.keep=true;for(let i=0;i<5;i++)box(bus,'bus-front-grille-slat',0,.70+i*.045,-4.17,.73,.017,.025,metal);
  for(const x of [-.43,.43])box(bus,'bus-front-bolt',x,.93,-4.18,.025,.025,.014,metal);
  for(const x of [-.94,.94])soft(bus,'bus-bumper-guard',x,.43,-4.18,.10,.24,.08,rubber,.035);rod(bus,'bus-tow-hook',[-.08,.36,-4.17],[.08,.36,-4.17],.025,metal);
  const fleet=decal(bus,'bus-fleet-number',.48,1.05,-4.13,.21,.13,'05',Math.PI,textures.sign,paint);fleet.name='bus-fleet-number';
  if(plate)panel(bus,'bus-front-plate',0,.53,-4.195,.52,.13,plate,Math.PI);
  soft(bus,'bus-route-housing',0,2.65,-4.12,1.84,.34,.06,dark,.035);decal(bus,'route-front-outside',0,2.65,-4.16,1.72,.28,'05 · VAL-BRUME',Math.PI,textures.sign,paint);decal(bus,'route-front-inside',0,2.65,-3.85,1.72,.28,'05 · VAL-BRUME',0,textures.sign,paint);
  soft(bus,'bus-route-side-housing',1.315,2.53,.15,.065,.34,3.53,dark,.025);decal(bus,'route-side-outside',1.36,2.53,.15,3.40,.28,'05 · VAL-BRUME',Math.PI/2,textures.sign,paint);decal(bus,'route-side-inside',1.10,2.48,.15,3.40,.23,'05 · VAL-BRUME',-Math.PI/2,textures.sign,paint);
  decal(bus,'route-rear-outside',0,2.55,4.02,1.45,.29,'LIGNE 05',0,textures.sign,paint);decal(bus,'route-rear-inside',0,2.55,3.75,1.45,.29,'LIGNE 05',Math.PI,textures.sign,paint);

  const door=new THREE.Group();door.name='bus-door';door.userData.dynamic=true;door.position.set(1.22,0,-2.65);bus.add(door);
  for(const side of [-1,1]){
    const leaf=new THREE.Group();leaf.name=side<0?'bus-door-front':'bus-door-back';leaf.position.z=side*.34;door.add(leaf);
    soft(leaf,'bus-door-panel',0,.75,0,.11,.71,.66,paint,.045);for(const edge of [-1,1]){soft(leaf,'bus-door-frame',0,1.73,edge*.29,.11,.91,.052,dark,.022);soft(leaf,'bus-door-frame',0,edge<0?1.27:2.18,0,.11,.055,.62,dark,.022);}
    panel(leaf,'bus-door-glass',.064,1.73,0,.53,.78,glass,Math.PI/2);if(reflection)panel(leaf,'bus-door-reflection',.068,1.73,0,.52,.76,reflection,Math.PI/2);box(leaf,'bus-door-rail',.10,1.25,0,.04,.045,.53,metal);
    rod(leaf,'bus-door-handle',[.11,1.08,side<0?.22:-.22],[.11,1.23,side<0?.22:-.22],.019,metal);box(leaf,'bus-door-window-divider',.075,1.78,0,.025,.78,.025,metal);
  }
  soft(bus,'bus-door-frame',1.25,2.34,-2.65,.15,.15,.88,dark,.045);for(const z of [-3.08,-2.22])soft(bus,'bus-door-frame',1.25,1.38,z,.15,1.94,.07,dark,.03);
  for(let i=0;i<3;i++){soft(bus,'bus-step',1.02,.18+i*.12,-2.66,.58-i*.12,.065,.66,metal,.025);box(bus,'bus-step-tread',1.02,.22+i*.12,-2.66,.51-i*.10,.014,.54,dark);box(bus,'bus-step-edge',1.28-i*.06,.22+i*.12,-2.66,.025,.016,.55,label);}

  const dashboard=soft(bus,'bus-dashboard',-.48,.94,-3.43,1.32,.43,.55,dark,.09);dashboard.userData.dynamic=true;
  soft(bus,'bus-dashboard-top',-.48,1.14,-3.45,1.34,.07,.61,material('#4a5849',{roughness:.72,metalness:.18,envMap:environment,envMapIntensity:.25}),.04);
  const gauges=textures.dashboard?panel(bus,'bus-gauges',-.48,1.00,-3.135,1.02,.31,new THREE.MeshStandardMaterial({map:textures.dashboard,roughness:.62,emissive:'#a8ba8d',emissiveMap:textures.dashboard,emissiveIntensity:.32})):box(bus,'bus-gauges',-.48,1.0,-3.13,1.02,.31,.035,dark);
  gauges.userData.dynamic=true;
  for(let i=0;i<3;i++){const dial=mesh(bus,'bus-dial-rim',new THREE.TorusGeometry(.088,.008,6,28),gaugeMetal,-.82+i*.34,1.04,-3.10);dial.name='bus-dial-rim';}
  for(let i=0;i<5;i++){const button=mesh(bus,'bus-dashboard-button',new THREE.CylinderGeometry(.022,.022,.025,12),i===2?amber:metal,-.85+i*.15,.84,-3.12);button.rotation.x=Math.PI/2;}
  soft(bus,'bus-radio',.01,.99,-3.11,.25,.18,.08,dark,.025);soft(bus,'bus-radio-screen',.01,1.025,-3.055,.18,.07,.014,material('#344f41',{emissive:'#6f8f68',emissiveIntensity:.35,roughness:.4}),.012);for(let i=0;i<3;i++)box(bus,'bus-radio-button',-.055+i*.055,.93,-3.055,.032,.018,.012,metal);
  soft(bus,'bus-dashboard-vent',-.99,1.06,-3.10,.13,.10,.035,dark,.02);for(let i=0;i<3;i++)box(bus,'bus-dashboard-vent-slat',-.99,1.03+i*.025,-3.075,.10,.008,.012,metal);
  rod(bus,'bus-gear-lever',[-.13,.56,-2.75],[-.13,.89,-2.89],.023,metal);soft(bus,'bus-gear-knob',-.13,.91,-2.9,.08,.075,.08,dark,.028);
  const wheel=new THREE.Group();wheel.name='bus-steering-wheel';wheel.userData.dynamic=true;wheel.position.set(-.68,1.28,-3.20);wheel.rotation.x=-.22;bus.add(wheel);
  mesh(wheel,'bus-steering-rim',new THREE.TorusGeometry(.215,.032,10,36),dark);mesh(wheel,'bus-steering-rim-trim',new THREE.TorusGeometry(.215,.009,6,36),metal,0,0,.025);
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3+Math.PI/2;rod(wheel,'bus-steering-spoke',[0,0,0],[Math.cos(a)*.18,Math.sin(a)*.18,0],.021,dark);}mesh(wheel,'bus-steering-hub',new THREE.CylinderGeometry(.065,.065,.06,20),dark).rotation.x=Math.PI/2;soft(wheel,'bus-steering-horn',0,0,.04,.075,.055,.025,materials.metal,.018);
  rod(bus,'bus-steering-column',[-.68,1.13,-3.27],[-.68,.92,-3.48],.055,dark);
  const driverSeat=seat(bus,'bus-driver-seat',-.49,-2.22,materials);driverSeat.scale.set(.84,.92,1);
  const seats=[];for(let row=0;row<6;row++)for(const side of [-1,1])seats.push(seat(bus,`bus-seat-${row}-${side}`,side*.82,-.78+row*.86,materials));
  const passengers=[];for(let i=0;i<4;i++)passengers.push(passenger(bus,`bus-passenger-${i}`,i%2?-.82:.82,-.78+i*.86,['#536056','#775744','#505d64','#705846'][i]));
  const mirrorFrame=soft(bus,'bus-interior-mirror-frame',.32,2.15,-3.53,.52,.20,.075,dark,.035);mirrorFrame.userData.dynamic=true;
  const mirror=panel(bus,'bus-interior-mirror',.32,2.15,-3.485,.45,.13,new THREE.MeshBasicMaterial({color:'#849184'}));mirror.userData.dynamic=true;
  const mirrorCamera=new THREE.PerspectiveCamera(65,3.2,.1,50);mirrorCamera.position.set(.32,2.18,-3.45);mirrorCamera.rotation.y=Math.PI;bus.add(mirrorCamera);
  const mirrorTarget=new THREE.WebGLRenderTarget(512,160);mirror.material.map=mirrorTarget.texture;
  const speedCanvas=typeof document!=='undefined'?document.createElement?.('canvas'):null;let speedTexture=null,speedDisplay=null;if(speedCanvas){speedCanvas.width=256;speedCanvas.height=128;speedTexture=new THREE.CanvasTexture(speedCanvas);speedTexture.colorSpace=THREE.SRGBColorSpace;soft(bus,'bus-speed-bezel',-.48,.93,-3.095,.23,.105,.035,dark,.018);speedDisplay=panel(bus,'bus-speed-display',-.48,.93,-3.07,.19,.085,new THREE.MeshBasicMaterial({map:speedTexture}));speedDisplay.userData.dynamic=true;}
  const headlights=[],headlightBeams=[];for(const x of [-.91,.91]){const light=new THREE.SpotLight('#f3dca3',55,65,.48,.7,1.5);light.position.set(x,.80,-4.21);light.target.position.set(x,0,-29);bus.add(light);bus.add(light.target);headlights.push(light);const geometry=new THREE.ConeGeometry(.85,9,24,1,true),positions=geometry.getAttribute('position'),colors=new Float32Array(positions.count*3);for(let i=0;i<positions.count;i++){const shade=Math.max(0,(positions.getY(i)+4.5)/9);colors[i*3]=shade;colors[i*3+1]=shade;colors[i*3+2]=shade;}geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));const beam=mesh(bus,'bus-headlight-beam',geometry,new THREE.MeshBasicMaterial({color:'#e4d497',vertexColors:true,transparent:true,opacity:.075,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),x,.66,-8.5);beam.rotation.x=Math.PI/2;beam.renderOrder=1;beam.userData.dynamic=true;headlightBeams.push(beam);}
  const exteriorFill=new THREE.PointLight('#b8c9b6',5,8,2);exteriorFill.name='bus-exterior-fill';exteriorFill.position.set(3.4,2.8,-1.2);bus.add(exteriorFill);const frontFill=new THREE.PointLight('#c2c8a8',3.5,7,2);frontFill.name='bus-front-fill';frontFill.position.set(0,2.0,-5.5);bus.add(frontFill);
  const interiorLights=[];for(const [z,intensity] of [[-2.7,2.8],[-.2,3.8],[2.1,2.6]]){const light=new THREE.PointLight('#ead09a',intensity,6.6,1.65);light.position.set(0,2.27,z);light.userData.base=intensity;bus.add(light);interiorLights.push(light);}
  const dashLight=new THREE.PointLight('#7d9e83',1.1,2.3,1.6);dashLight.position.set(-.52,1.22,-3.1);bus.add(dashLight);
  const driverModel=driver(bus,materials);driverModel.visible=false;
  const wipers=[bus.getObjectByName('bus-wiper-left'),bus.getObjectByName('bus-wiper-right')];
  return {bus,dashboard,steeringWheel:wheel,mirror,mirrorCamera,mirrorTarget,doorLeaf:door,doorLeaves:door.children.filter(c=>c.isGroup),doorProgress:0,doorTarget:0,doorMotion:false,windshield,speedCanvas,speedTexture,speedDisplay,headlights,headlightBeams,interiorLights,dashLight,exteriorFill,frontFill,driver:driverModel,passengers,seats,wheels,wipers,glow,materials};
}

export function setBusDoorProgress(model,progress=0) { if(!model)return;const value=Math.max(0,Math.min(1,progress));model.doorProgress=value;model.doorLeaves.forEach((leaf,i)=>{leaf.position.z=(i===0?-1:1)*(.34+.44*value);leaf.position.x=.07*value;}); }
export function setBusDoors(model,open) { if(!model)return;model.doorTarget=open?1:0;model.doorMotion=false;setBusDoorProgress(model,model.doorTarget); }
export function updateBusDoors(model,dt) { if(!model?.doorMotion)return;const target=model.doorTarget??0,current=model.doorProgress??0;if(Math.abs(target-current)<.005){setBusDoorProgress(model,target);model.doorMotion=false;return;}const next=current+Math.sign(target-current)*Math.min(Math.abs(target-current),Math.max(0,dt)*1.8);setBusDoorProgress(model,next);if(Math.abs(target-next)<.005)model.doorMotion=false; }

export function animateBus(model,time,stage='stop',speed=0,settings={}) {
  if(!model?.bus)return;
  const moving=['ride','running','drive'].includes(stage),wiping=moving||stage==='boarding';
  for(const [i,wiper] of model.wipers.entries())if(wiper){const angle=wiping?Math.sin(time*.88+i*.14)*.37:0;wiper.rotation.z=(i===0?.20:-.20)+angle;}
  if(model.steeringWheel)model.steeringWheel.rotation.z=moving?Math.sin(time*.54)*.045:0;
  if(model.interiorLights)for(const [i,light] of model.interiorLights.entries()){const base=light.userData.base||6;let level=1;if(stage==='running'&&settings.flash){const wave=(time+i*.63)%5.8;level=wave>3.8&&wave<4.5?.70:1;}light.intensity=base*level;}
  if(model.glow)model.glow.emissiveIntensity=model.headlights?.[0]?.visible?1.4:.12;
  if(model.headlightBeams)model.headlightBeams.forEach(beam=>beam.visible=!!model.headlights?.[0]?.visible);
  if(model.dashLight)model.dashLight.intensity=stage==='running'?.85:1.1;
  const outside=['stop','arriving','boarding'].includes(stage);if(model.exteriorFill)model.exteriorFill.visible=outside;if(model.frontFill)model.frontFill.visible=outside;
  const last=model.bus.userData.lastWheelTime??time;model.bus.userData.lastWheelTime=time;
  if(moving&&model.wheels){const dt=Math.min(.15,Math.max(0,time-last));for(const wheel of model.wheels)wheel.rotation.x-=speed/3.6/.46*dt;}
}
