import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { material, wood, metal, plaster, tiles, sign, paper, sky, mirrorPatina } from './textures.js';
import { ITEMS, ZONES, zoneAt } from './campaign.js';
import { decorateEstate, updateEstateLighting, fallbackMirror } from './estate-decor.js';

const BOX=new THREE.BoxGeometry(1,1,1);
const SPHERE=new THREE.SphereGeometry(1,12,8);
const MAT={wall:material('#a5ad93',{map:plaster()}),ceiling:material('#8a8574',{map:plaster()}),wood:material('#8d7350',{map:wood()}),dark:material('#18251d'),stone:material('#69766b',{map:tiles()}),metal:material('#748174',{map:metal(),metalness:.3,roughness:.6}),green:material('#344d3a'),gold:material('#d3a55b',{metalness:.65,roughness:.32}),paper:material('#b9a77e'),glass:material('#8fa99b',{transparent:true,opacity:.22,roughness:.18,metalness:.3})};
const box=(parent,x,y,z,w,h,d,mat=MAT.wall)=>{const m=new THREE.Mesh(BOX,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.receiveShadow=true;parent.add(m);return m;};
const sphere=(parent,x,y,z,r,mat)=>{const m=new THREE.Mesh(SPHERE,mat);m.position.set(x,y,z);m.scale.setScalar(r);parent.add(m);return m;};
const label=(parent,x,y,z,text,w=1.5,h=.3,rot=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:sign(text,'#e0c995','#29392d',512,w/h),side:THREE.DoubleSide,roughness:.9}));m.position.set(x,y,z);m.rotation.y=rot;parent.add(m);return m;};
const light=(parent,x,y,z,color,intensity=14,distance=10)=>{const l=new THREE.PointLight(color,intensity,distance,1.6);l.position.set(x,y,z);parent.add(l);return l;};
const group=(parent,x=0,z=0)=>{const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);return g;};

export const FURNITURE=[
  {id:'nightstand',type:'nightstand',room:'bedroom',x:3.0,z:7.35,rot:Math.PI,contents:['note']},
  {id:'bed-wardrobe',type:'wardrobe',room:'bedroom',x:5.3,z:7.3,rot:Math.PI,contents:['battery'],hide:true},
  {id:'hall-desk',type:'desk',room:'hall',x:1.72,z:5.2,rot:-Math.PI/2,contents:['plan']},
  {id:'hall-cabinet',type:'cupboard',room:'hall',x:-1.8,z:7.35,rot:Math.PI,contents:[]},
  {id:'kitchen-drawer',type:'drawer',room:'kitchen',x:-4.2,z:-0.45,rot:0,contents:['houseKey','codeNote']},
  {id:'kitchen-cupboard',type:'cupboard',room:'kitchen',x:-5.55,z:0.2,rot:Math.PI/2,contents:['brassKey']},
  {id:'fridge',type:'refrigerator',room:'kitchen',x:-5.5,z:1.6,rot:Math.PI/2,contents:['battery']},
  {id:'kitchen-box',type:'box',room:'kitchen',x:-2.45,z:3.8,rot:-Math.PI/2,contents:[]},
  {id:'dining-dresser',type:'dresser',room:'dining',x:-5.35,z:-1.15,rot:Math.PI/2,contents:['ribbon']},
  {id:'back-desk',type:'desk',room:'back-room',x:-2.8,z:-7.3,rot:0,contents:['diary']},
  {id:'west-wardrobe',type:'wardrobe',room:'west-gallery',x:-8.45,z:-6.5,rot:-Math.PI/2,contents:[],hide:true},
  {id:'office-desk',type:'desk',room:'office',x:-17,z:-7.4,rot:0,contents:['recorder','bookClue']},
  {id:'office-locker',type:'locker',room:'office',x:-20.65,z:-6.5,rot:Math.PI/2,contents:['battery']},
  {id:'living-bookshelf',type:'bookshelf',room:'living',x:-20.5,z:4,rot:Math.PI/2,contents:[],puzzle:'bookshelf'},
  {id:'living-chest',type:'chest',room:'living',x:-17,z:7.55,rot:Math.PI,contents:['photoA']},
  {id:'living-drawer',type:'drawer',room:'living',x:-13.55,z:2.1,rot:-Math.PI/2,contents:[]},
  {id:'west-bath-cabinet',type:'cupboard',room:'bathroom-west',x:-17.8,z:-14.6,rot:0,contents:['battery']},
  {id:'guest-nightstand',type:'nightstand',room:'guest',x:-18.55,z:10.05,rot:0,contents:['calendar']},
  {id:'guest-suitcase',type:'suitcase',room:'guest',x:-15.5,z:14.65,rot:Math.PI,contents:['photo']},
  {id:'sealed-wardrobe',type:'wardrobe',room:'sealed',x:20.6,z:5.7,rot:-Math.PI/2,contents:['cipher'],hide:true},
  {id:'sealed-dresser',type:'dresser',room:'sealed',x:17,z:7.6,rot:Math.PI,contents:['pendant']},
  {id:'abandoned-desk',type:'desk',room:'abandoned',x:17,z:-7.45,rot:0,contents:['doorOrder']},
  {id:'abandoned-box',type:'box',room:'abandoned',x:20.55,z:-2,rot:-Math.PI/2,contents:[]},
  {id:'east-bath-cabinet',type:'cupboard',room:'bathroom-east',x:18.8,z:-14.6,rot:0,contents:['battery']},
  {id:'linen-dresser',type:'dresser',room:'linen',x:18.8,z:9.45,rot:0,contents:['battery']},
  {id:'linen-suitcase',type:'suitcase',room:'linen',x:15.5,z:14.65,rot:Math.PI,contents:[]},
  {id:'secret-chest',type:'chest',room:'secret',x:-27.4,z:4,rot:Math.PI/2,contents:['photoA','secretA']},
  {id:'wine-box',type:'box',room:'wine',x:-10.5,z:-46.5,rot:Math.PI/2,contents:['battery']},
  {id:'wine-drawer',type:'drawer',room:'wine',x:-6.2,z:-51.65,rot:0,contents:['tape']},
  {id:'reserve-chest',type:'chest',room:'reserve',x:10.4,z:-46.4,rot:-Math.PI/2,contents:['wrench','battery']},
  {id:'reserve-box',type:'box',room:'reserve',x:5.5,z:-51.65,rot:0,contents:[]},
  {id:'boiler-locker',type:'locker',room:'boiler',x:-10.65,z:-58.5,rot:Math.PI/2,contents:['fuse']},
  {id:'archive-desk',type:'desk',room:'archive',x:7,z:-60.55,rot:0,contents:['gardenKey','secretC']},
  {id:'archive-chest',type:'chest',room:'archive',x:10.4,z:-55.2,rot:-Math.PI/2,contents:['truth'],locked:true,puzzle:'archive'},
  {id:'machine-drawer',type:'drawer',room:'boiler-end',x:2.4,z:-67.65,rot:0,contents:['battery']},
  {id:'attic-chest',type:'chest',room:'attic',x:39,z:-30.6,rot:0,contents:['photoB','secretB']},
  {id:'attic-drawer',type:'drawer',room:'attic',x:43.4,z:-25.2,rot:-Math.PI/2,contents:['cipherKey']},
  {id:'attic-storage-box',type:'box',room:'attic-storage',x:51.55,z:-24.5,rot:-Math.PI/2,contents:['battery']},
  {id:'attic-secret-suitcase',type:'suitcase',room:'attic-secret',x:28.5,z:-24,rot:Math.PI/2,contents:['pendant']},
  {id:'garage-locker',type:'locker',room:'garage',x:-18.55,z:18,rot:Math.PI/2,contents:['fuse','wrench']},
  {id:'garage-box',type:'box',room:'garage',x:-11.45,z:22,rot:-Math.PI/2,contents:['battery']},
  {id:'shed-chest',type:'chest',room:'shed',x:18.4,z:18,rot:-Math.PI/2,contents:['spareKey','battery']},
  {id:'outbuilding-desk',type:'desk',room:'outbuilding',x:-17,z:39.5,rot:0,contents:['atticKey','cipher']},
  {id:'outbuilding-box',type:'box',room:'outbuilding',x:-20.55,z:45,rot:Math.PI/2,contents:['battery']},
  {id:'old-desk',type:'desk',room:'old-building',x:17,z:48.55,rot:0,contents:['truth','diary']},
  {id:'old-cupboard',type:'cupboard',room:'old-building',x:21.6,z:51,rot:-Math.PI/2,contents:['battery']},
];

export const ESTATE_DOORS=[
  {id:'hall-west',x:-6,z:4,axis:'z',label:'Galerie ouest'},
  {id:'hall-east',x:6,z:0,axis:'z',label:'Galerie est'},
  {id:'office',x:-12.5,z:-4,axis:'z',label:'Bureau'},
  {id:'living',x:-12.5,z:4,axis:'z',label:'Salon'},
  {id:'bath-west',x:-12.5,z:-12,axis:'z',label:'Salle de bains ouest'},
  {id:'guest',x:-12.5,z:12,axis:'z',label:'Chambre d’amis'},
  {id:'sealed',x:12.5,z:4,axis:'z',label:'Chambre condamnée',key:'brassKey'},
  {id:'abandoned',x:12.5,z:-4,axis:'z',label:'Chambre abandonnée'},
  {id:'bath-east',x:12.5,z:-12,axis:'z',label:'Salle de bains est'},
  {id:'linen',x:12.5,z:12,axis:'z',label:'Lingerie'},
  {id:'passage',x:-21,z:4,axis:'z',label:'Passage de la bibliothèque',required:'bookshelfOpen'},
  {id:'wine',x:-2.5,z:-48,axis:'z',label:'Cave à vin'},
  {id:'reserve',x:2.5,z:-48,axis:'z',label:'Réserve'},
  {id:'boiler',x:-2.5,z:-57,axis:'z',label:'Chaufferie'},
  {id:'archive',x:2.5,z:-57,axis:'z',label:'Archives',required:'archiveSolved'},
  {id:'machine',x:0,z:-61.5,axis:'x',label:'Salle des machines'},
  {id:'attic-storage',x:44.5,z:-23,axis:'z',label:'Stockage du grenier'},
  {id:'attic-secret',x:35.5,z:-23,axis:'z',label:'Réduit du grenier'},
  {id:'garage',x:-11,z:20,axis:'z',label:'Garage'},
  {id:'shed',x:11,z:20,axis:'z',label:'Remise'},
  {id:'forest-gate',x:0,z:34,axis:'x',label:'Portail de la forêt',key:'gardenKey'},
  {id:'outbuilding',x:-13,z:43,axis:'z',label:'Dépendance'},
  {id:'old-building',x:12,z:53,axis:'z',label:'Ancien bâtiment'},
  {id:'final-gate',x:0,z:-111,axis:'x',label:'Porte de la chambre finale',required:'finalUnlocked'},
];

export const PORTALS=[
  {id:'cellar-down',x:0,z:-20.5,zone:'landing',label:'Descendre au sous-sol',target:{x:0,z:-44,yaw:0},key:'brassKey',flag:'cellarUnlocked',kind:'stairs'},
  {id:'cellar-up',x:0,z:-43.5,zone:'cellar',label:'Remonter au palier',target:{x:0,z:-19,yaw:Math.PI},kind:'stairs'},
  {id:'attic-up',x:2.8,z:-20.5,zone:'landing',label:'Monter au grenier',target:{x:40,z:-18.2,yaw:0},key:'atticKey',flag:'atticEntered',kind:'stairs'},
  {id:'attic-down',x:40,z:-17.5,zone:'attic',label:'Redescendre au palier',target:{x:2.8,z:-19,yaw:Math.PI},kind:'stairs'},
  {id:'tunnel-cellar',x:0,z:-67.3,zone:'boiler-end',label:'Entrer dans les tunnels',target:{x:0,z:-91,yaw:0},required:'cellarSolved',kind:'hatch'},
  {id:'tunnel-old',x:17,z:49,zone:'old-building',label:'Descendre dans les tunnels',target:{x:0,z:-91,yaw:0},required:'mechanismSolved',kind:'hatch'},
  {id:'tunnel-return',x:0,z:-89.5,zone:'tunnels',label:'Remonter au sous-sol',target:{x:0,z:-65.8,yaw:Math.PI},kind:'stairs'},
  {id:'garden-exit',x:0,z:30.5,zone:'garden',label:'Quitter le domaine avec Élise',target:{x:0,z:8.5,yaw:0},kind:'exit'},
  {id:'school',x:2.8,z:-6.7,zone:'back-room',label:'Passage vers l’école (parcours original)',kind:'school'},
];

function wall(world,parent,x,z,w,d,h=3.4) { const m=box(parent,x,h/2,z,w,h,d,MAT.wall);world.addCollider(x,z,w,d);world.rayObjects.push(m);box(parent,x,.14,z,w+.04,.28,d+.04,MAT.dark);box(parent,x,1.15,z,w+.04,.08,d+.04,MAT.green);box(parent,x,h-.12,z,w+.06,.16,d+.06,MAT.dark);return m; }
function room(world,parent,zone,openings=[],floor=MAT.wood) { const {x,z,w,d}=zone;box(parent,x,-.08,z,w,.16,d,floor);const halfW=w/2,halfD=d/2;for(const side of ['north','south','east','west']){const list=openings.filter(o=>o.side===side);if(!list.length){if(side==='north'||side==='south')wall(world,parent,x,z+(side==='north'?-halfD:halfD),w,.18);else wall(world,parent,x+(side==='west'?-halfW:halfW),z,.18,d);continue;}const axis=side==='north'||side==='south'?'x':'z',center=axis==='x'?x:z,length=axis==='x'?w:d;let from=center-length/2;for(const opening of list.sort((a,b)=>a.at-b.at)){const a=opening.at-(opening.width||1.8)/2,b=opening.at+(opening.width||1.8)/2;const headerMid=(a+b)/2,headerLen=b-a;if(axis==='x')box(parent,headerMid,2.82,z+(side==='north'?-halfD:halfD),headerLen,1.16,.18,MAT.wall);else box(parent,x+(side==='west'?-halfW:halfW),2.82,headerMid,.18,1.16,headerLen,MAT.wall);if(a>from){const mid=(from+a)/2;if(axis==='x')wall(world,parent,mid,z+(side==='north'?-halfD:halfD),a-from,.18);else wall(world,parent,x+(side==='west'?-halfW:halfW),mid,.18,a-from);}from=b;}if(from<center+length/2){const mid=(from+center+length/2)/2;if(axis==='x')wall(world,parent,mid,z+(side==='north'?-halfD:halfD),center+length/2-from,.18);else wall(world,parent,x+(side==='west'?-halfW:halfW),mid,.18,center+length/2-from);}}
  if(zone.region!=='forest'&&zone.region!=='garden'){box(parent,x,3.5,z,w,.18,d,MAT.ceiling);for(let bx=x-w/2+1.1;bx<x+w/2-.5;bx+=2.2)box(parent,bx,3.34,z,.18,.16,d,MAT.wood);const fill=light(parent,x,2.8,z,zone.region==='cellar'?'#a4b39b':zone.region==='attic'?'#cda86d':'#e3c58b',zone.region==='cellar'?3.2:4.2,Math.max(w,d)*.65);world.estate?.roomLights.push({zone:zone.id,region:zone.region,x,z,light:fill,intensity:fill.intensity});}
  if(zone.id!=='hall'&&zone.id!=='bedroom')label(parent,x,2.78,z+halfD-.13,zone.name.toUpperCase(),Math.min(3,w*.65),.26,Math.PI);
}
function connector(world,parent,x,z,w,d,floor=MAT.wood,axis='x') { box(parent,x,-.08,z,w,.16,d,floor);box(parent,x,3.46,z,w,.16,d,MAT.ceiling);if(axis==='x'){for(const s of [-1,1]){box(parent,x,1.7,z+s*(d/2-.05),w,3.4,.12,MAT.wall);world.addCollider(x,z+s*(d/2-.05),w,.12);}}else{for(const s of [-1,1]){box(parent,x+s*(w/2-.05),1.7,z,.12,3.4,d,MAT.wall);world.addCollider(x+s*(w/2-.05),z,.12,d);}} }
function furniture(world,parent,definition) { const g=group(parent,definition.x,definition.z);g.rotation.y=definition.rot||0;const type=definition.type;const size={nightstand:[.62,.75,.55],drawer:[1.05,.82,.62],desk:[1.5,.85,.8],dresser:[1.3,1,.65],cupboard:[.9,1.75,.65],wardrobe:[1.1,2.3,.72],bookshelf:[1.8,2.3,.48],chest:[1.1,.65,.7],box:[.75,.55,.6],suitcase:[.85,.5,.5],refrigerator:[.85,1.9,.75],locker:[.75,2.1,.6]}[type]||[.8,.8,.6];const [w,h,d]=size;const body=type==='refrigerator'||type==='locker'?MAT.metal:MAT.wood;const hollow=['wardrobe','cupboard','refrigerator','locker','dresser','chest','box','suitcase','drawer','nightstand','desk'].includes(type);if(hollow){box(g,0,h/2,-d/2+.04,w,h,.08,body);for(const x of [-w/2+.04,w/2-.04])box(g,x,h/2,0,.08,h,d,body);box(g,0,.07,0,w,.14,d,body);if(!['chest','box','suitcase'].includes(type))box(g,0,h-.06,0,w,.12,d,body);if(['wardrobe','cupboard','refrigerator','locker','dresser'].includes(type)){for(const y of [h*.34,h*.68])box(g,0,y,0,w-.12,.06,d-.12,MAT.dark);}if(['drawer','nightstand','desk'].includes(type))box(g,0,.38,0,w-.12,.05,d-.12,MAT.dark);}else{box(g,0,h/2,0,w,h,d,body);box(g,0,h*.72,d/2-.04,w*.92,h*.48,.08,MAT.dark);}if(type==='desk'){box(g,0,.82,0,w,.12,d,MAT.wood);for(const x of [-w/2+.1,w/2-.1])for(const z of [-d/2+.1,d/2-.1])box(g,x,.4,z,.09,.8,.09,MAT.dark);box(g,0,.57,d/2-.03,w*.8,.28,.08,MAT.wood);}
  const moving=new THREE.Group();if(type==='drawer'||type==='nightstand'||type==='desk'){moving.position.set(0,.58,d/2+.03);box(moving,0,0,0,w*.82,.2,.08,MAT.wood);box(moving,0,0,.06,.19,.035,.04,MAT.gold);box(moving,0,-.05,-.08,w*.75,.04,d*.65,MAT.dark);}else if(type==='chest'||type==='box'||type==='suitcase'){moving.position.set(0,h-.04,-d/2);box(moving,0,.03,d/2,w,.08,d,MAT.wood);box(moving,0,.08,d/2,.22,.035,.04,MAT.gold);for(const x of [-w*.3,w*.3])box(moving,x,.08,d/2,.045,.025,d*.9,MAT.metal);for(const x of [-w/2+.025,w/2-.025])box(g,x,h*.48,d/2-.025,.05,h*.72,.05,MAT.metal);}else if(type==='bookshelf'){for(let j=0;j<4;j++){box(g,0,.28+j*.48,.27,w,.07,.45,MAT.wood);for(let i=0;i<10;i++){const book=material(['#5a6a4b','#694332','#888066','#3b5148','#796b48'][i%5]);box(g,-.73+i*.16,.46+j*.48,.34,.11,.28+(i%3)*.04,.18,book);}}moving.position.set(0,1.1,.29);box(moving,0,0,0,w*.88,.06,.08,MAT.gold);}else{moving.position.set(-w/2+.06,h/2,d/2+.05);box(moving,w/2-.06,0,0,w-.12,h*.82,.08,body);box(moving,w-.23,0,.07,.045,.16,.05,MAT.gold);box(moving,w/2-.06,0,.055,.025,h*.68,.025,MAT.dark);if(['wardrobe','cupboard','locker','refrigerator','dresser'].includes(type)){for(const py of [h*.22,-h*.22]){box(moving,0,py+.14,.05,w*.55,.032,.015,MAT.dark);box(moving,0,py-.14,.05,w*.55,.032,.015,MAT.dark);box(moving,-w*.27,py,.05,.032,h*.31,.015,MAT.dark);box(moving,w*.27,py,.05,.032,h*.31,.015,MAT.dark);}}if(['wardrobe','cupboard','locker'].includes(type)){box(g,0,h+.04,0,w+.12,.1,d+.08,MAT.dark);for(const x of [-w/2+.08,w/2-.08])box(g,x,.08,0,.1,.16,d*.8,MAT.dark);}}
  g.add(moving);const contents=group(g,0,0);contents.position.y=['wardrobe','cupboard','refrigerator','locker'].includes(type)?.85:['chest','box','suitcase'].includes(type)?.28:.48;for(const id of definition.contents){const visual=box(contents,0,.06,0,.18,.07,.14,ITEMS[id]?.type==='key'?MAT.gold:MAT.paper);visual.visible=false;visual.userData.item=id;}
  g.traverse(mesh=>{if(!mesh.isMesh||mesh.parent===contents)return;mesh.userData.furniture=g;world.furnitureSurfaces?.push(mesh);});const collider={x:definition.x,z:definition.z,w:Math.abs(Math.sin(definition.rot||0))>.5?d:w,d:Math.abs(Math.sin(definition.rot||0))>.5?w:d};world.addCollider(collider.x,collider.z,collider.w,collider.d);const position=new THREE.Vector3(definition.x,Math.min(1.35,h*.72),definition.z);world.interact(g,'furniture',`Fouiller : ${type==='refrigerator'?'réfrigérateur':type==='nightstand'?'table de nuit':type==='wardrobe'?'armoire':type==='bookshelf'?'bibliothèque':type==='drawer'?'tiroir':type==='cupboard'?'placard':type==='dresser'?'commode':type==='chest'?'coffre':type==='locker'?'casier':type==='suitcase'?'valise':type==='box'?'boîte':'bureau'}`,()=>definition.id,position);if(definition.hide)world.hiding.push({id:world.hiding.length,x:definition.x,z:definition.z,rot:definition.rot||0,label:'Se cacher dans l’armoire',position:new THREE.Vector3(definition.x,1.35,definition.z),uses:0,plate:null});return {...definition,group:g,moving,contents,items:definition.contents,collider,open:false,position}; }
function portal(world,parent,p) { const g=group(parent,p.x,p.z);if(p.kind==='stairs'){for(let i=0;i<4;i++)box(g,0,.12+i*.13,-.25-i*.25,1.7,.12,.3,MAT.wood);box(g,0,.2,.25,1.9,.3,.22,MAT.dark);}else if(p.kind==='hatch'){box(g,0,.08,0,1.4,.16,1.1,MAT.dark);box(g,0,.2,0,1.25,.08,.95,MAT.metal);box(g,0,.3,.1,.35,.04,.08,MAT.gold);}else if(p.kind==='school'){box(g,0,.08,0,1.3,.12,1.2,MAT.dark);label(g,0,.15,0,'ÉCOLE',1,.28);g.children[g.children.length-1].rotation.x=-Math.PI/2;}else{box(g,0,.9,0,.08,1.8,.08,MAT.gold);label(g,0,1.7,0,'SORTIE',1.1,.28);}
  world.interact(g,'portal',p.label,()=>p.id,new THREE.Vector3(p.x,1.1,p.z));return {...p,group:g}; }
function tree(parent,x,z,index) { const g=group(parent,x,z);const h=5+(index*7%9);const trunk=box(g,0,h/2,0,.24,h,.24,MAT.dark);for(let j=0;j<3;j++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),material(['#344936','#3f533c','#4d5a3b'][index%3]));crown.position.set(Math.sin(j*2)*.45,h*.72+j*.65,Math.cos(j*2)*.35);crown.scale.set(1.4,1.7,1.3);g.add(crown);}return trunk; }
function daughter(parent,x,z) { const g=group(parent,x,z);const skin=material('#b99a72'),hair=material('#6b3e24'),dress=material('#b18a45');sphere(g,0,1.05,0,.15,skin);sphere(g,0,1.11,-.025,.16,hair);sphere(g,0,1.04,-.07,.13,hair);for(const side of [-1,1])sphere(g,side*.045,1.07,.13,.012,MAT.dark);sphere(g,0,1.01,.14,.018,material('#80513b'));box(g,0,.68,0,.3,.42,.2,dress);for(const side of [-1,1]){box(g,side*.09,.29,0,.07,.43,.09,skin);box(g,side*.09,.1,.05,.1,.08,.16,MAT.dark);const arm=box(g,side*.23,.68,0,.065,.35,.07,skin);arm.rotation.z=side*.15;}g.userData.dynamic=true;g.visible=false;return g; }
function cage(world,parent) { const g=group(parent,0,-117);const iron=material('#58655b',{metalness:.65,roughness:.48});box(g,0,.16,0,2.65,.12,2.05,MAT.dark);for(const x of [-1.3,1.3]){for(const z of [-1,1])box(g,x,1.15,z,.075,2.3,.075,iron);for(let z=-.8;z<=.8;z+=.4)box(g,x,1.15,z,.045,2.1,.045,iron);box(g,x,2.25,0,.08,.08,2.1,iron);box(g,x,.3,0,.08,.08,2.1,iron);}for(let x=-1.1;x<=1.1;x+=.3)box(g,x,1.15,-1,.045,2.1,.045,iron);box(g,0,2.25,-1,2.65,.08,.08,iron);box(g,0,.3,-1,2.65,.08,.08,iron);const pivot=new THREE.Group();pivot.position.set(-.65,0,1);g.add(pivot);for(const x of [0,1.3])box(pivot,x,1.15,0,.055,2.2,.055,iron);for(let x=.2;x<1.3;x+=.25)box(pivot,x,1.15,0,.045,2.1,.045,iron);box(pivot,.65,2.25,0,1.3,.08,.08,iron);box(pivot,.65,.3,0,1.3,.08,.08,iron);box(pivot,1.12,1.05,.08,.13,.18,.09,MAT.gold);const lock=new THREE.Mesh(new THREE.TorusGeometry(.065,.014,8,16),MAT.gold);lock.position.set(1.12,1.18,.09);pivot.add(lock);const result={group:g,door:pivot,open:false,position:new THREE.Vector3(0,1.1,-115.9)};world.interact(g,'cage','Libérer Élise',()=> 'cage',result.position);world.addCollider(-1.3,-117,.08,2);world.addCollider(1.3,-117,.08,2);world.addCollider(0,-118,2.6,.08);return result; }

export function buildEstate(world,state) {
  const regions={};for(const id of ['house','cellar','attic','garden','forest','tunnels']){regions[id]=new THREE.Group();regions[id].name='estate-'+id;world.group.add(regions[id]);}
  // Coque sombre autour des bâtiments fermés : le moindre interstice
  // (porte, angle, plafond) montre la nuit noire, jamais l'extérieur.
  const shellMat=new THREE.MeshBasicMaterial({color:'#040605',side:THREE.BackSide,fog:false});
  for(const [id,minX,maxX,minZ,maxZ] of [['house',-29,23,-23,17],['cellar',-13,13,-70,-41],['attic',27,53,-33,-13],['tunnels',-12,12,-119,-87]]){const shell=new THREE.Mesh(new THREE.BoxGeometry(maxX-minX,7,maxZ-minZ),shellMat);shell.position.set((minX+maxX)/2,2.8,(minZ+maxZ)/2);regions[id].add(shell);}
  const estate={regions,furniture:[],doors:[],portals:[],items:[],symbols:[],lamps:[],roomLights:[],zone:null,mirror:null};world.estate=estate;
  const get=id=>ZONES.find(z=>z.id===id);
  const openings={
    'west-gallery':[{side:'east',at:4},{side:'west',at:4},{side:'west',at:-4},{side:'west',at:-12},{side:'west',at:12}],
    'east-gallery':[{side:'west',at:0},{side:'east',at:4},{side:'east',at:-4},{side:'east',at:-12},{side:'east',at:12}],
    'north-gallery':[{side:'south',at:0},{side:'north',at:0}],landing:[{side:'south',at:0}],office:[{side:'east',at:-4}],living:[{side:'east',at:4},{side:'west',at:4}],guest:[{side:'east',at:12}],sealed:[{side:'west',at:4}],abandoned:[{side:'west',at:-4}],linen:[{side:'west',at:12}],'bathroom-west':[{side:'east',at:-12}],'bathroom-east':[{side:'west',at:-12}],secret:[{side:'east',at:4}],
    cellar:[{side:'south',at:0},{side:'west',at:-48},{side:'east',at:-48},{side:'west',at:-57},{side:'east',at:-57},{side:'north',at:0}],wine:[{side:'east',at:-48}],reserve:[{side:'west',at:-48}],boiler:[{side:'east',at:-57}],archive:[{side:'west',at:-57}],'boiler-end':[{side:'south',at:0}],
    attic:[{side:'south',at:40},{side:'east',at:-23},{side:'west',at:-23}],'attic-storage':[{side:'west',at:-23}],'attic-secret':[{side:'east',at:-23}],garage:[{side:'east',at:20}],shed:[{side:'west',at:20}],outbuilding:[{side:'east',at:43}],'old-building':[{side:'west',at:53}],tunnels:[{side:'north',at:0}],final:[{side:'south',at:0}],
  };
  for(const id of ['west-gallery','east-gallery','north-gallery','landing','office','living','guest','sealed','abandoned','linen','bathroom-west','bathroom-east','secret']){const z=get(id);room(world,regions.house,z,openings[id]||[]);}
  for(const z of [-12,-4,4,12]){connector(world,regions.house,-12.5,z,1,1.8);connector(world,regions.house,12.5,z,1,1.8);}connector(world,regions.house,-7,4,2,1.8);connector(world,regions.house,7,0,2,1.8);connector(world,regions.house,-21.5,4,1,1.8);
  for(const id of ['cellar','wine','reserve','boiler','archive','boiler-end']){const z=get(id);room(world,regions.cellar,z,openings[id]||[],id==='boiler'||id==='boiler-end'?MAT.metal:MAT.stone);}for(const z of [-48,-57]){connector(world,regions.cellar,-2.5,z,1,1.8,MAT.stone);connector(world,regions.cellar,2.5,z,1,1.8,MAT.stone);}connector(world,regions.cellar,0,-61.5,1.8,1,MAT.stone,'z');
  for(const id of ['attic','attic-storage','attic-secret'])room(world,regions.attic,get(id),openings[id]||[]);for(const x of [35.5,44.5])connector(world,regions.attic,x,-23,1,1.8);
  const garden=get('garden');box(regions.garden,0,-.08,22,22,.16,24,material('#56634a'));box(regions.garden,0,.015,22,2.8,.035,24,material('#777761'));for(const x of [-11,11]){wall(world,regions.garden,x,14.5,.18,9,1.3);wall(world,regions.garden,x,27,.18,12,1.3);}wall(world,regions.garden,-6,34,10,.18,1.3);wall(world,regions.garden,6,34,10,.18,1.3);for(const x of [-2,2]){box(regions.garden,x,1.15,34,.18,2.3,.18,MAT.dark);sphere(regions.garden,x,2.35,34,.15,MAT.gold);}for(const id of ['garage','shed'])room(world,regions.garden,get(id),openings[id]||[],MAT.stone);connector(world,regions.garden,-11,20,1,1.8,MAT.stone);connector(world,regions.garden,11,20,1,1.8,MAT.stone);
  box(regions.forest,0,-.1,47,44,.2,30,material('#3f503c'));for(const z of [35,39,43,47,51,55,59]){const x=Math.sin((z-35)*.25)*2;box(regions.forest,x,.01,z,2.4,.04,4.2,material('#696e58'));}for(let i=0;i<48;i++){const side=i%2?1:-1,x=side*(6+(i*7%15)),z=34+(i*11%27);if(Math.abs(x)<10&&z>40&&z<48)continue;tree(regions.forest,x,z,i);if(i%2===0)world.addCollider(x,z,.32,.32);}for(const id of ['outbuilding','old-building'])room(world,regions.forest,get(id),openings[id]||[],id==='old-building'?MAT.stone:MAT.wood);connector(world,regions.forest,-13,43,1,1.8);connector(world,regions.forest,12,53,1,1.8);label(regions.forest,-10,1.8,40,'DÉPENDANCE',2,.35,Math.PI/2);label(regions.forest,10,1.8,53,'ANCIEN BÂTIMENT',2.3,.35,-Math.PI/2);
  const tunnels=get('tunnels');box(regions.tunnels,0,-.08,-99,4,.16,18,MAT.stone);wall(world,regions.tunnels,-2,-99,.18,18);wall(world,regions.tunnels,2,-99,.18,18);wall(world,regions.tunnels,-1.45,-108,1.1,.18);wall(world,regions.tunnels,1.45,-108,1.1,.18);box(regions.tunnels,0,3.4,-99,4,.18,18,MAT.dark);box(regions.tunnels,0,-.08,-105,18,.16,3,MAT.stone);for(const x of [-8,8]){wall(world,regions.tunnels,x,-106.5,2,.18);wall(world,regions.tunnels,x,-103.5,2,.18);wall(world,regions.tunnels,x+(x<0?-1:1),-105,.18,3);}connector(world,regions.tunnels,0,-109.5,1.8,3,MAT.stone,'z');connector(world,regions.tunnels,0,-112,1.8,2,MAT.stone,'z');room(world,regions.tunnels,get('final'),openings.final,MAT.stone);
  for(const def of ESTATE_DOORS){const d=world.door(def.x,def.z,def.axis,!!def.key||!!def.required,def.label);d.id=def.id;d.key=def.key;d.recovery=def.recovery;d.required=def.required;d.group.userData.interact.label=def.label;d.group.userData.interact.position=new THREE.Vector3(def.x,1.3,def.z);if(!def.key&&!def.required){d.open=true;d.pivot.rotation.y=d.swing;d.targetAngle=d.swing;}estate.doors.push(d);}
  for(const def of PORTALS)estate.portals.push(portal(world,regions[def.zone==='landing'||def.zone==='back-room'?'house':def.zone==='cellar'||def.zone==='boiler-end'?'cellar':def.zone==='attic'?'attic':def.zone==='garden'?'garden':def.zone==='old-building'?'forest':'tunnels'],def));
  for(const def of FURNITURE){const zone=get(def.room);estate.furniture.push(furniture(world,regions[zone.region]||regions.house,def));}
  for(const [id,x,z] of [['moon',-6,-105],['eye',0,-105],['sun',6,-105]]){const g=group(regions.tunnels,x,z);box(g,0,1.1,0,1.2,2.2,.12,MAT.wood);label(g,0,1.6,.08,id==='moon'?'LUNE':id==='eye'?'ŒIL':'SOLEIL',1,.28);box(g,.35,1,.1,.08,.15,.08,MAT.gold);world.interact(g,'symbol-door',`Porte : ${id==='moon'?'lune':id==='eye'?'œil':'soleil'}`,()=>id,new THREE.Vector3(x,1.3,z));estate.symbols.push({id,group:g,x,z});}
  const archive=group(regions.cellar,1.6,-57);box(archive,0,1.3,0,.45,.7,.18,MAT.dark);label(archive,0,1.4,.11,'CODE',.35,.18);world.interact(archive,'puzzle','Saisir le code des archives',()=> 'archive',new THREE.Vector3(1.6,1.3,-57));estate.archive=archive;
  const mech=group(regions.forest,17,50.5);box(mech,0,1.2,0,1.3,1.2,.3,MAT.metal);for(const x of [-.4,0,.4]){const valve=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,8,16),MAT.gold);valve.position.set(x,1.25,.2);mech.add(valve);}world.interact(mech,'puzzle','Actionner le mécanisme sonore',()=> 'mechanism',new THREE.Vector3(17,1.3,50.5));estate.mechanism=mech;
  const mirrorFrame=group(regions.house,-19.4,-14.75);box(mirrorFrame,0,1.75,0,1.5,2,.1,MAT.gold);let mirror;if(!world.lowQuality){mirror=new Reflector(new THREE.PlaneGeometry(1.3,1.8),{textureWidth:384,textureHeight:384,color:0x9aab91,clipBias:.003});mirror.position.set(0,1.75,.07);mirror.rotation.y=0;mirrorFrame.add(mirror);const patina=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.8),new THREE.MeshBasicMaterial({map:mirrorPatina(),transparent:true,opacity:.38,depthWrite:false}));patina.position.set(0,1.75,.085);mirrorFrame.add(patina);estate.mirrorPatina=patina;}else{mirror=box(mirrorFrame,0,1.75,.07,1.3,1.8,.03,fallbackMirror());}estate.mirror=mirror;estate.mirrorFrame=mirrorFrame;world.mirrorSurface=mirror;
  const bench=group(regions.garden,-6,22);box(bench,0,.5,0,2,.12,.65,MAT.wood);box(bench,0,.9,-.28,2,.65,.08,MAT.wood);for(const x of [-.8,.8])box(bench,x,.23,0,.08,.46,.5,MAT.dark);world.addCollider(-6,22,2,.65);
  const shedRoof=box(regions.garden,15,3.4,20,8.3,.18,10.3,MAT.dark);shedRoof.rotation.z=.025;const garageRoof=box(regions.garden,-15,3.4,20,8.3,.18,10.3,MAT.dark);garageRoof.rotation.z=-.025;
  const final=get('final');estate.cage=cage(world,regions.tunnels);estate.daughter=daughter(regions.tunnels,0,-117);estate.daughter.position.y=.14;estate.daughter.visible=false;world.cage=estate.cage;world.daughter=estate.daughter;world.houseExit=new THREE.Vector3(0,0,30.5);world.patrol=[new THREE.Vector3(0,0,4),new THREE.Vector3(-10,0,4),new THREE.Vector3(-10,0,-4),new THREE.Vector3(10,0,0),new THREE.Vector3(0,0,-12)];
  const dustGeo=new THREE.BufferGeometry(),dust=new Float32Array(360);for(let i=0;i<360;i+=3){dust[i]=(Math.random()-.5)*42;dust[i+1]=Math.random()*3.3;dust[i+2]=(Math.random()-.5)*34;}dustGeo.setAttribute('position',new THREE.BufferAttribute(dust,3));world.dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:'#c9c4a0',size:.018,transparent:true,opacity:.24}));regions.house.add(world.dust);
  decorateEstate(world,estate);
  const dynamic=[...estate.furniture.map(f=>f.group),...estate.doors.map(d=>d.group),...estate.portals.map(p=>p.group),estate.cage.group,estate.daughter,...estate.symbols.map(s=>s.group),estate.archive,estate.mechanism,estate.mirrorFrame];for(const root of Object.values(regions))world.mergeStatic(root,dynamic);world.optimizeMaterials();estate.dynamic=dynamic;estate.zone=zoneAt(0,4);return estate; }

export function syncEstate(world,state) { const e=world.estate;if(!e)return;
for(const f of e.furniture){const open=!!state.opened?.[f.id];if(f.initialized&&f.open!==open)e.animationUntil=performance.now()+850;f.open=open;f.group.userData.interact.label=(open?'Fermer':'Fouiller')+' : '+(f.type==='refrigerator'?'réfrigérateur':f.type==='nightstand'?'table de nuit':f.type==='wardrobe'?'armoire':f.type==='bookshelf'?'bibliothèque':f.type==='drawer'?'tiroir':f.type==='cupboard'?'placard':f.type==='dresser'?'commode':f.type==='chest'?'coffre':f.type==='locker'?'casier':f.type==='suitcase'?'valise':f.type==='box'?'boîte':'bureau');if(!f.initialized){f.restZ=f.moving.position.z;if(f.type==='drawer'||f.type==='nightstand'||f.type==='desk')f.moving.position.z=f.restZ+(open?.42:0);else if(f.type==='chest'||f.type==='box'||f.type==='suitcase')f.moving.rotation.x=open?-1.25:0;else if(f.type!=='bookshelf')f.moving.rotation.y=open?-1.25:0;f.initialized=true;}for(const m of f.contents.children)m.visible=open&&!state.collected?.includes(m.userData.item)&&!state.taken?.[f.id+':'+m.userData.item];if(f.id==='living-bookshelf'){if(!f.passageInitialized){if(state.flags.bookshelfOpen){f.group.position.x=-19.8;f.group.position.z=6.0;}f.passageInitialized=true;}else if(!!e.bookshelfOpen!==!!state.flags.bookshelfOpen)e.animationUntil=performance.now()+1000;e.bookshelfOpen=!!state.flags.bookshelfOpen;if(state.flags.bookshelfOpen)world.colliders=world.colliders.filter(c=>c!==f.collider);else if(!world.colliders.includes(f.collider))world.colliders.push(f.collider);}}
  for(const d of e.doors){if(d.required&&state.flags[d.required]){d.locked=false;d.open=true;d.targetAngle=d.swing;}if(d.key&&state.flags['shared_'+d.key])d.locked=false;if(state.doors?.[d.id]!==undefined){d.open=state.doors[d.id];d.targetAngle=d.open?d.swing:0;}if(d.open)d.pivot.rotation.y=d.targetAngle??d.swing;}
  e.daughter.visible=!!state.flags.daughterRescued||!!state.flags.finalUnlocked&&e.zone?.id==='final';e.cage.open=!!state.flags.daughterRescued;if(e.cage.open)e.cage.door.rotation.y=-Math.PI/2;world.cage=e.cage;world.daughter=e.daughter;for(const p of e.portals){if(p.id==='school')p.group.userData.interact.disabled=false;}
}

export function updateEstate(world,state,player,dt=.016,time=0) { const e=world.estate;if(!e)return;
  const spiderTime=time||performance.now()/1000;
  for(const sp of e.spiders||[]){
    const dist=Math.hypot(player.x-sp.x,player.z-sp.z);
    if(sp.mode==='idle'){
      sp.body.position.y=sp.baseHang+Math.sin(spiderTime*.6+sp.phase)*.05;
      sp.body.rotation.z=Math.sin(spiderTime*.8+sp.phase)*.12;
      sp.body.rotation.y=Math.sin(spiderTime*.23+sp.phase)*.5;
      if(dist<2.7&&sp.cool<=0){sp.mode='drop';sp.t=0;}else sp.cool-=dt;
    }else if(sp.mode==='drop'){
      sp.t+=dt*2.8;const k=Math.min(1,sp.t);sp.body.position.y=sp.baseHang-(sp.baseHang-1.25)*k*k;
      sp.body.rotation.y+=dt*3;
      if(k>=1){sp.mode='hold';sp.t=0;}
    }else if(sp.mode==='hold'){
      sp.t+=dt;sp.body.rotation.y+=dt*2.2;sp.body.rotation.z=Math.sin(spiderTime*14+sp.phase)*.08;
      if(sp.t>.9){sp.mode='climb';sp.t=0;}
    }else{
      sp.t+=dt*1.5;const k=Math.min(1,sp.t);sp.body.position.y=1.25+(sp.baseHang-1.25)*k;
      if(k>=1){sp.mode='idle';sp.cool=16;}
    }
    const len=Math.max(.05,sp.topY-sp.body.position.y);
    sp.thread.scale.y=len/sp.baseThread;sp.thread.position.y=(sp.topY+sp.body.position.y)/2;
  }const alpha=1-Math.exp(-10*dt),shelfAlpha=1-Math.exp(-5*dt);const zone=zoneAt(player.x,player.z);e.zone=zone;e.daughter.visible=!!state.flags.daughterRescued||!!state.flags.finalUnlocked&&zone.id==='final';for(const [id,root] of Object.entries(e.regions)){if(id==='house')root.visible=zone.region==='house';else root.visible=zone.region===id;}if(e.mirror)e.mirror.visible=zone.id==='bathroom-west'&&Math.hypot(player.x+19.4,player.z+14.75)<7;if(e.mirrorPatina)e.mirrorPatina.visible=!!e.mirror?.visible;updateEstateLighting(e,world,state,player,time);for(const f of e.furniture){const open=!!state.opened?.[f.id];if(f.type==='drawer'||f.type==='nightstand'||f.type==='desk')f.moving.position.z=THREE.MathUtils.lerp(f.moving.position.z,(f.restZ??f.moving.position.z)+(open?.42:0),alpha);else if(f.type==='chest'||f.type==='box'||f.type==='suitcase')f.moving.rotation.x=THREE.MathUtils.lerp(f.moving.rotation.x,open?-1.25:0,alpha);else if(f.type==='bookshelf'&&f.id==='living-bookshelf'){const target=state.flags.bookshelfOpen;f.group.position.x=THREE.MathUtils.lerp(f.group.position.x,target?-20.6:-20.5,shelfAlpha);f.group.position.z=THREE.MathUtils.lerp(f.group.position.z,target?6.2:4,shelfAlpha);if(f.collider){f.collider.x=f.group.position.x;f.collider.z=f.group.position.z;}}else if(f.type!=='bookshelf')f.moving.rotation.y=THREE.MathUtils.lerp(f.moving.rotation.y,open?-1.25:0,alpha);}return zone; }
