import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
const smooth=(a,b,value)=>{const t=clamp((value-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const random=seed=>{let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};};
const hash=(x,z)=>{const n=Math.sin(x*127.1+z*311.7)*43758.5453123;return n-Math.floor(n);};
const color=(hex)=>new THREE.Color(hex);
const up=new THREE.Vector3(0,1,0),dummy=new THREE.Object3D(),temp=new THREE.Color();

export function terrainHeight(x,z) {
  const edge=smooth(7.5,27,Math.abs(x));
  const wave=Math.sin(x*.095+z*.073)*.55+Math.sin(z*.145-x*.071)*.28+Math.sin(x*.27+z*.19)*.12;
  return edge*(.65+(wave+1)*1.30);
}

function addColors(geometry,shade) {
  const p=geometry.getAttribute('position'),colors=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const value=shade(p.getX(i),p.getY(i),p.getZ(i),i);colors[i*3]=value;colors[i*3+1]=value;colors[i*3+2]=value;}
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));return geometry;
}
function plain(geometry) { return geometry.index?geometry.toNonIndexed():geometry; }
function merged(parts) {
  const geometries=parts.map(plain),result=mergeGeometries(geometries,false);
  for(const geometry of geometries)geometry.dispose();
  for(const geometry of parts)if(!geometries.includes(geometry))geometry.dispose();
  if(!result)throw new Error('Landscape geometries could not be merged');
  return result;
}
function material(options={}) { return new THREE.MeshLambertMaterial({color:'#ffffff',...options}); }
function mesh(group,name,geometry,mat) { const object=new THREE.Mesh(geometry,mat);object.name=name;object.receiveShadow=true;group.add(object);return object; }
function instance(group,name,geometry,mat,items) {
  const object=new THREE.InstancedMesh(geometry,mat,items.length);object.name=name;object.receiveShadow=true;
  items.forEach((item,index)=>{dummy.position.set(item.x,item.y??0,item.z);dummy.rotation.set(item.rx??0,item.ry??0,item.rz??0);dummy.scale.set(item.sx??item.s??1,item.sy??item.s??1,item.sz??item.s??1);dummy.updateMatrix();object.setMatrixAt(index,dummy.matrix);if(item.color)object.setColorAt(index,temp.set(item.color));});
  object.instanceMatrix.needsUpdate=true;if(object.instanceColor)object.instanceColor.needsUpdate=true;object.computeBoundingSphere();group.add(object);return object;
}

function groundGeometry() {
  const geometry=new THREE.PlaneGeometry(260,600,64,150);geometry.rotateX(-Math.PI/2);geometry.translate(0,0,-180);
  const p=geometry.getAttribute('position'),uv=geometry.getAttribute('uv'),colors=new Float32Array(p.count*3),base=color('#697450'),roadside=color('#635d46'),dark=color('#414e34'),dry=color('#756744');
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),distance=Math.abs(x),height=terrainHeight(x,z),variation=(Math.sin(x*.19+z*.13)+Math.sin(z*.31-x*.12)+Math.sin(x*.53+z*.27))*.085;
    p.setY(i,height);uv.setXY(i,x/11,z/11);
    const tint=base.clone().lerp(dark,smooth(11,65,distance)*.42).lerp(roadside,1-smooth(4,11,distance));
    if(variation>.045)tint.lerp(dry,(variation-.045)*2.8);
    tint.multiplyScalar(.92+variation);colors[i*3]=tint.r;colors[i*3+1]=tint.g;colors[i*3+2]=tint.b;
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();return geometry;
}
function roadGeometry() {
  const geometry=new THREE.PlaneGeometry(8,600);geometry.rotateX(-Math.PI/2);geometry.translate(0,.055,-180);
  const p=geometry.getAttribute('position'),uv=geometry.getAttribute('uv');for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+4)/8,(p.getZ(i)+480)/16);return geometry;
}
function shoulderGeometry(side) {
  const positions=[],uv=[],colors=[],indices=[],segments=110,inner=4.02,base=color('#6b6750'),outer=color('#586044');
  for(let i=0;i<=segments;i++){
    const z=-450+i*5.5,edge=4.75+Math.sin(z*.21)*.19+Math.sin(z*.53)*.12;
    for(let j=0;j<2;j++){
      const x=side*(j?edge:inner),v=j?outer:base,shade=.92+Math.sin(z*.48+side)*.08;
      positions.push(x,.028,z);uv.push(x/8,z/8);colors.push(v.r*shade,v.g*shade,v.b*shade);
    }
    if(i<segments){const a=i*2;if(side<0)indices.push(a,a+1,a+2,a+1,a+3,a+2);else indices.push(a,a+2,a+1,a+1,a+2,a+3);}
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}
function ridgeGeometry(width,depth,amplitude,seed) {
  const geometry=new THREE.PlaneGeometry(width,depth,52,10);geometry.rotateX(-Math.PI/2);const p=geometry.getAttribute('position'),colors=new Float32Array(p.count*3),base=color('#344b43'),tip=color('#63715a');
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),nx=(x+width/2)/width,nz=(z+depth/2)/depth,edge=Math.pow(Math.sin(nz*Math.PI),1.25),profile=.57+.24*Math.sin(nx*11+seed)+.13*Math.sin(nx*27-seed*.7)+.09*Math.sin(nx*53+seed*2);
    const height=-2+Math.max(.08,profile)*amplitude*edge;p.setY(i,height);const tint=base.clone().lerp(tip,clamp(height/amplitude*.65));colors[i*3]=tint.r;colors[i*3+1]=tint.g;colors[i*3+2]=tint.b;
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();return geometry;
}
function branch(parts,start,end,bottom,top,segments=6) {
  const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),direction=b.clone().sub(a),length=direction.length(),geometry=new THREE.CylinderGeometry(top,bottom,length,segments,1,true);
  const quaternion=new THREE.Quaternion().setFromUnitVectors(up,direction.normalize()),matrix=new THREE.Matrix4().compose(a.add(b).multiplyScalar(.5),quaternion,new THREE.Vector3(1,1,1));geometry.applyMatrix4(matrix);parts.push(geometry);
}
function barkGeometry(style) {
  const parts=[],r=random(810+style*71),lean=(r()-.5)*.35;
  branch(parts,[0,0,0],[.08,2.15,.04],.22,.15,8);branch(parts,[.08,2.15,.04],[lean,4.3,-.08],.15,.10,7);branch(parts,[lean,4.3,-.08],[lean-.16,6.25,.04],.10,.055,6);branch(parts,[lean-.16,6.25,.04],[lean+.10,7.65,-.06],.055,.015,5);
  if(style===2){for(let i=0;i<7;i++){const y=2.2+i*.72,a=i*2.4;for(const side of [-1,1]){const x=side*(1.0+(i%3)*.22),z=Math.sin(a+side)*.65;branch(parts,[0,y,0],[x,y+.32,z],.055,.025,5);}}}
  else {
    for(let i=0;i<10;i++){
      const side=i%2?-1:1,y=2.05+i*.47,angle=i*2.15+style*.5,length=1.15+(i%4)*.27+(style===1?.35:0),x=side*Math.cos(angle)*length,z=Math.sin(angle)*length;
      const mid=[side*Math.cos(angle)*length*.49,y+.35,z*.48],end=[x,y+.72+(i%3)*.2,z];branch(parts,[lean*.4,y-.18,0],mid,.105-i*.004,.065-i*.002,6);branch(parts,mid,end,.065-i*.002,.018,5);
      const twig=[end[0]+side*(.45+r()*.28),end[1]+.42+r()*.26,end[2]+(r()-.5)*.42];branch(parts,[mix(mid[0],end[0],.62),mix(mid[1],end[1],.62),mix(mid[2],end[2],.62)],twig,.035,.009,4);
      if(style===1||i%3===0){const fork=[end[0]+side*.28,end[1]+.61,end[2]-(.34+r()*.2)];branch(parts,end,fork,.026,.008,4);}
    }
  }
  return merged(parts);
}
function clusterGeometry(radius=1,seed=1) {
  const geometry=new THREE.SphereGeometry(radius,9,7),p=geometry.getAttribute('position');
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),angle=Math.atan2(z,x),noise=1+Math.sin(angle*7+y*3+seed)*.15+Math.sin(angle*13-y*5+seed)*.07;p.setXYZ(i,x*noise,y*(1+Math.sin(angle*5+seed)*.07),z*noise);}
  geometry.computeVertexNormals();return geometry;
}
function canopyGeometry(style) {
  const parts=[],clusters=style===0?[[-1.25,6.0,.10,1.05,.85,.95],[1.25,6.10,.20,1.10,.90,.95],[0,6.65,-.15,1.35,1.10,1.15],[-.75,7.25,.0,.85,.75,.80],[.75,7.35,-.25,.85,.75,.85],[-1.85,6.45,-.30,.70,.65,.70],[1.80,6.50,.30,.75,.65,.70],[.15,5.85,1.0,.85,.65,.75],[-.30,6.25,-1.0,.80,.75,.75],[-1.0,6.85,.75,.60,.55,.60],[1.0,6.85,-.65,.65,.55,.60]]:[[-1.10,6.0,.08,1.05,.85,.90],[1.10,6.15,-.14,1.05,.90,.88],[.05,6.85,.02,1.15,1.05,.95],[-.65,7.25,-.10,.75,.70,.70],[.80,7.15,.18,.75,.65,.70],[.15,5.75,1.02,.75,.60,.70],[-1.55,6.55,-.25,.62,.60,.60],[1.50,6.55,.30,.62,.60,.60]];
  clusters.forEach(([x,y,z,sx,sy,sz],i)=>{const g=clusterGeometry(1,style*9+i);g.scale(sx,sy,sz);g.translate(x,y,z);addColors(g,(px,py,pz)=>.73+.19*clamp((py-5)/3)+.08*Math.sin(px*2+pz*3+i));parts.push(g);});return merged(parts);
}
function pineGeometry() {
  const parts=[];for(let i=0;i<6;i++){
    const radius=2.12-i*.30,height=2.55-i*.18,y=2.15+i*.90,geometry=new THREE.ConeGeometry(radius,height,12,3,true),p=geometry.getAttribute('position');
    for(let j=0;j<p.count;j++){const x=p.getX(j),py=p.getY(j),z=p.getZ(j),angle=Math.atan2(z,x),jagged=1+Math.sin(angle*7+i*2)*.20+Math.cos(angle*13+i)*.10;p.setXYZ(j,x*jagged,py+Math.sin(angle*5+i)*.19,z*jagged);}
    geometry.rotateY(i*.63);geometry.translate(0,y,0);geometry.computeVertexNormals();addColors(geometry,(x,py,z)=>.68+.25*clamp((py-1)/8)+.08*Math.sin(x*2+z*3+i));parts.push(geometry);
  }return merged(parts);
}
function leafCardsGeometry() {
  const parts=[],positions=[[-1.55,6.0,.15,2.3],[1.45,6.25,.05,2.3],[0,7.05,-.15,2.5],[-.70,7.45,.05,1.8],[.90,7.25,.25,1.8],[-1.80,6.70,-.35,1.6],[1.65,6.70,.35,1.6]];
  positions.forEach(([x,y,z,size],i)=>{for(let j=0;j<2;j++){const g=new THREE.PlaneGeometry(size,size);g.rotateY(j===0?i*.75+ .25:i*.75+1.8);g.translate(x,y,z);parts.push(g);}});return merged(parts);
}
function grassGeometry() {
  const positions=[],colors=[],indices=[],r=random(928);for(let i=0;i<8;i++){
    const a=i*Math.PI*2/8+(r()-.5)*.5,h=.32+r()*.48,spread=.12+r()*.24,width=.025+r()*.025,dx=Math.cos(a),dz=Math.sin(a),base=positions.length/3;
    positions.push(-dz*width,0,dx*width,dz*width,0,-dx*width,dx*spread*.45-dz*width*.6,h*.48,dz*spread*.45+dx*width*.6,dx*spread*.45+dz*width*.6,h*.48,dz*spread*.45-dx*width*.6,dx*spread,h,dz*spread);
    colors.push(.45,.45,.45,.45,.45,.45,.75,.75,.75,.75,.75,.75,1,1,1);indices.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4);
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}
function rockGeometry() {
  const geometry=new THREE.IcosahedronGeometry(1,1),p=geometry.getAttribute('position');for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),factor=1+Math.sin(x*8+y*5+z*7)*.13;p.setXYZ(i,x*factor,y*.62*factor,z*factor);}
  geometry.computeVertexNormals();addColors(geometry,(x,y,z)=>.72+.22*clamp(y+.5)+.08*Math.sin(x*3+z*4));return geometry;
}
function shrubGeometry() {
  const parts=[];for(const [x,y,z,sx,sy,sz] of [[-.35,.40,0,.65,.43,.55],[.30,.48,.05,.68,.48,.58],[0,.65,-.18,.48,.42,.45]]){const g=clusterGeometry(1,Math.floor(x*100));g.scale(sx,sy,sz);g.translate(x,y,z);addColors(g,(px,py,pz)=>.68+.28*clamp(py));parts.push(g);}return merged(parts);
}
function fenceGeometry() {
  const parts=[];for(const side of [-1,1]){const start=side<0?12:-48,end=side<0?34:-12;for(let z=start;z<=end;z+=4){const x=side*(7.8+Math.sin(z*.23)*.18),g=new THREE.BoxGeometry(.13,1.05,.13);g.rotateZ(Math.sin(z)*.035);g.translate(x,.52,z);parts.push(g);if(z<end){const rail=new THREE.BoxGeometry(.07,.09,4.05);rail.translate(x,.72,z+2);parts.push(rail);const low=new THREE.BoxGeometry(.06,.07,4.05);low.translate(x,.35,z+2);parts.push(low);}}}return merged(parts);
}
function placeTrees() {
  const trees=[],r=random(505);const featured=[[-9,3,'broad',.92],[-11,15,'bare',1.12],[-8.7,28,'pine',.94],[-13,43,'broad',1.12],[9.4,1,'broad',.94],[11.5,14,'bare',1.08],[9.8,29,'pine',.97],[13,43,'broad',1.10],[-8.5,-8,'pine',.95],[9.4,-13,'bare',1.05],[-10.5,-29,'broad',1.05],[11,-34,'pine',1.06],[-9,-53,'bare',.97],[10,-62,'broad',1.08]];
  for(const [x,z,type,s] of featured)trees.push({x,z,type,s,variant:Math.floor(r()*2),rotation:r()*Math.PI*2,color:r()});
  for(const side of [-1,1])for(let band=0;band<3;band++){const count=[22,20,16][band];for(let i=0;i<count;i++){
    const z=-175+i*(255/(count-1))+(r()-.5)*5.8,x=side*(8.8+band*13+r()*10),value=r(),type=value<.38?'pine':value<.72?'broad':'bare',scale=(.72+r()*.48)+(band===2?.18:0);
    if(Math.abs(x)<9&&z>0&&z<15)continue;if(featured.some(t=>Math.abs(t[0]-x)<2.5&&Math.abs(t[1]-z)<3))continue;
    trees.push({x,z,type,s:scale,variant:Math.floor(r()*2),rotation:r()*Math.PI*2,color:r()});
  }}
  return trees.map(t=>({...t,y:terrainHeight(t.x,t.z),ry:t.rotation,sx:t.s*(.9+hash(t.x,t.z)*.18),sy:t.s,sz:t.s*(.9+hash(t.z,t.x)*.18)}));
}
function detailPosition(r,side) {
  const z=-92+r()*145,x=side*(5.1+r()*6.4);if(side>0&&x<8.4&&z>4.5&&z<11.5)return null;if(side>0&&x<5.2&&z>6.2&&z<8.8)return null;return {x,z,y:terrainHeight(x,z)+.025};
}

export function createLandscape({groundTexture=null,roadTexture=null,foliageTexture=null,leafTexture=null}={}) {
  const group=new THREE.Group();group.name='opening-landscape';
  const terrain=mesh(group,'opening-ground',groundGeometry(),material({map:groundTexture,vertexColors:true}));terrain.receiveShadow=true;
  const road=mesh(group,'opening-road',roadGeometry(),material({map:roadTexture,color:'#d6d5bd'}));road.receiveShadow=true;
  const shoulderMat=material({map:groundTexture,vertexColors:true,side:THREE.DoubleSide});
  mesh(group,'opening-shoulder-left',shoulderGeometry(-1),shoulderMat);mesh(group,'opening-shoulder-right',shoulderGeometry(1),shoulderMat);
  const ridgeParts=[];for(const [x,z,width,depth,height,rotation,seed] of [[0,102,260,42,17,0,1],[0,-155,260,48,19,0,3],[0,72,210,28,10,0,5],[0,-112,210,30,11,0,7],[-72,-28,260,38,15,Math.PI/2,9],[72,-28,260,38,15,-Math.PI/2,11]]){const g=ridgeGeometry(width,depth,height,seed);g.rotateY(rotation);g.translate(x,0,z);ridgeParts.push(g);}
  mesh(group,'opening-hills',merged(ridgeParts),material({vertexColors:true,side:THREE.DoubleSide}));

  const trees=placeTrees(),bark=material({color:'#ffffff'}),broadMat=material({vertexColors:true}),pineMat=material({vertexColors:true}),cardMat=material({map:foliageTexture,alphaTest:.43,side:THREE.DoubleSide,transparent:false});
  const barkPalette=['#473b2d','#574632','#3a3328','#64503a'],broadPalette=['#6b4d30','#7b5632','#485b3c','#8a6138','#3e5238'],pinePalette=['#344c3b','#415941','#4c6041','#3c503c'];
  const treeItems=(type,variant)=>trees.filter(t=>t.type===type&&(variant===undefined||t.variant===variant)).map(t=>({...t,color:type==='pine'?pinePalette[Math.floor(t.color*pinePalette.length)%pinePalette.length]:broadPalette[Math.floor(t.color*broadPalette.length)%broadPalette.length]}));
  for(const [type,style] of [['broad',0],['bare',1],['pine',2]]){
    const items=trees.filter(t=>t.type===type).map(t=>({...t,color:barkPalette[Math.floor(t.color*barkPalette.length)%barkPalette.length]}));instance(group,`opening-trees-${type}-bark`,barkGeometry(style),bark,items);
  }
  for(let variant=0;variant<2;variant++)instance(group,`opening-trees-broad-canopy-${variant}`,canopyGeometry(variant),broadMat,treeItems('broad',variant));
  instance(group,'opening-trees-pine-canopy',pineGeometry(),pineMat,treeItems('pine'));
  if(foliageTexture)instance(group,'opening-trees-leaf-cards',leafCardsGeometry(),cardMat,treeItems('broad'));

  const r=random(1905),grass=[],rocks=[],shrubs=[],leaves=[];
  for(let i=0;i<300;i++){const p=detailPosition(r,i%2?-1:1);if(!p)continue;grass.push({...p,s:.65+r()*.85,ry:r()*Math.PI*2,color:['#76804e','#9a8250','#657449','#a08b5a'][i%4]});}
  for(let i=0;i<40;i++){const p=detailPosition(r,i%2?-1:1);if(!p)continue;const scale=.18+r()*.48;rocks.push({...p,sx:scale*(1+r()*.7),sy:scale*.65,sz:scale*(.8+r()*.5),ry:r()*Math.PI*2,color:['#74776a','#626b5b','#897b5f'][i%3]});}
  for(let i=0;i<42;i++){const p=detailPosition(r,i%2?-1:1);if(!p)continue;shrubs.push({...p,s:.45+r()*.75,ry:r()*Math.PI*2,color:['#52613b','#72553b','#675337'][i%3]});}
  for(let i=0;i<190;i++){const side=i%2?-1:1,z=-75+r()*120,x=side*(4.15+r()*2.8);if(side>0&&x<7.8&&z>5&&z<11)continue;leaves.push({x,z,y:terrainHeight(x,z)+.038,rx:-Math.PI/2,rz:r()*Math.PI*2,s:.12+r()*.13,color:['#f1c780','#e5a65d','#d48a48'][i%3]});}
  instance(group,'opening-grass',grassGeometry(),material({vertexColors:true,side:THREE.DoubleSide}),grass);
  instance(group,'opening-rocks',rockGeometry(),material({vertexColors:true}),rocks);
  instance(group,'opening-shrubs',shrubGeometry(),material({vertexColors:true}),shrubs);
  if(leafTexture)instance(group,'opening-ground-leaves',new THREE.PlaneGeometry(1,1),material({map:leafTexture,alphaTest:.3,side:THREE.DoubleSide,transparent:false}),leaves);
  mesh(group,'opening-fence',fenceGeometry(),material({color:'#63513a'}));
  group.userData.treeCount=trees.length;group.userData.grassCount=grass.length;group.userData.rockCount=rocks.length;group.userData.leafCount=leaves.length;
  return group;
}
