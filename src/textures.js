import * as THREE from 'three';

let seed = 5;
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const cache = new Map();
export function canvasTexture(key, size, draw, repeat = 1) {
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = size; const ctx = canvas.getContext('2d'); draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(repeat, repeat); texture.anisotropy = 4; cache.set(key, texture); return texture;
}
export function plaster() { return canvasTexture('plaster', 512, (c,s) => {
  c.fillStyle = '#7d8879'; c.fillRect(0,0,s,s);
  for (let i=0;i<7000;i++) { const n=rand(); c.fillStyle = n>.5 ? `rgba(10,18,13,${rand()*.12})` : `rgba(210,210,176,${rand()*.12})`; c.fillRect(rand()*s,rand()*s,rand()*7+1,rand()*10+1); }
  for(let i=0;i<22;i++) { let x=rand()*s,y=rand()*s; c.beginPath(); c.moveTo(x,y); for(let j=0;j<8;j++){x+=(rand()-.5)*22;y+=rand()*15;c.lineTo(x,y);} c.strokeStyle='rgba(22,26,20,.3)'; c.lineWidth=rand()*2; c.stroke(); }
  const g=c.createLinearGradient(0,0,0,s);g.addColorStop(0,'rgba(13,20,17,.08)');g.addColorStop(.65,'rgba(10,18,15,0)');g.addColorStop(1,'rgba(13,20,17,.42)');c.fillStyle=g;c.fillRect(0,0,s,s);
}); }
export function tiles() { return canvasTexture('tiles', 512, (c,s) => { c.fillStyle='#4a4d45'; c.fillRect(0,0,s,s); for(let y=0;y<8;y++)for(let x=0;x<8;x++){const light=(x+y)%2===0;c.fillStyle=light?'#73796b':'#343e37';c.fillRect(x*64+2,y*64+2,60,60);for(let i=0;i<80;i++){c.fillStyle=`rgba(15,20,14,${rand()*.22})`;c.fillRect(x*64+rand()*64,y*64+rand()*64,rand()*3,rand()*3);}} for(let i=0;i<60;i++){c.strokeStyle='rgba(14,19,15,.3)';c.beginPath();c.moveTo(rand()*s,rand()*s);c.lineTo(rand()*s,rand()*s);c.stroke();} }, 5); }
export function wood() { return canvasTexture('wood', 512, (c,s) => {
  // Planches : chaque rangée a sa propre teinte, joints sombres,
  // abouts décalés et grain du bois.
  c.fillStyle='#544334';c.fillRect(0,0,s,s);
  for(let y=0;y<s;y+=64){const tone=rand();c.fillStyle=tone>.66?'rgba(146,110,72,.20)':tone>.33?'rgba(96,72,50,.12)':'rgba(28,22,16,.16)';c.fillRect(0,y,s,64);c.fillStyle='rgba(13,12,9,.65)';c.fillRect(0,y,s,3);c.fillStyle='rgba(190,150,100,.14)';c.fillRect(0,y+3,s,1.5);const joint=rand()*s;c.fillRect(joint,y,3,64);}
  for(let i=0;i<220;i++){c.strokeStyle=`rgba(${rand()>.5?'20,15,10':'160,120,80'},${rand()*.28})`;c.lineWidth=rand()*2.4+.4;c.beginPath();let y=rand()*s;c.moveTo(0,y);c.bezierCurveTo(s*.3,y+rand()*12,s*.6,y-rand()*12,s,y+rand()*8);c.stroke();}
  for(let i=0;i<14;i++){const x=rand()*s,y=rand()*s;c.strokeStyle='rgba(24,18,12,.35)';c.beginPath();c.ellipse(x,y,4+rand()*7,2+rand()*3,0,0,Math.PI*2);c.stroke();}
}, 2); }
export function bedSheet() { return canvasTexture('bed-sheet',512,(c,s)=>{c.fillStyle='#b4aa8b';c.fillRect(0,0,s,s);for(let i=0;i<11000;i++){const n=rand();c.fillStyle=n>.5?'rgba(42,42,30,.13)':'rgba(226,211,168,.15)';c.fillRect(rand()*s,rand()*s,rand()*5+1,rand()*3+1);}for(let i=0;i<18;i++){const x=rand()*s,y=rand()*s,r=15+rand()*55;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(69,39,29,.32)');g.addColorStop(.55,'rgba(75,45,29,.14)');g.addColorStop(1,'rgba(75,45,29,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}c.strokeStyle='rgba(64,34,27,.48)';c.lineWidth=5;for(let i=0;i<6;i++){c.beginPath();c.moveTo(240+i*9,270);c.lineTo(220+i*13,210-rand()*35);c.stroke();}c.fillStyle='rgba(64,34,27,.3)';c.beginPath();c.ellipse(265,285,45,32,-.2,0,Math.PI*2);c.fill();for(let i=0;i<14;i++){c.strokeStyle='rgba(31,29,23,.3)';c.lineWidth=1+rand()*2;c.beginPath();const x=rand()*s,y=rand()*s;c.moveTo(x,y);c.lineTo(x+rand()*80-40,y+rand()*110);c.stroke();}}); }
export function shelterMarks() { return canvasTexture('shelter-marks',256,(c,s)=>{for(let i=0;i<5;i++){const x=38+i*36,y=32+(i%2)*12;const g=c.createRadialGradient(x,y+42,2,x,y+42,20);g.addColorStop(0,'rgba(55,15,13,.85)');g.addColorStop(.65,'rgba(58,18,14,.6)');g.addColorStop(1,'rgba(58,18,14,0)');c.fillStyle=g;c.beginPath();c.ellipse(x,y+42,18,53,.08,0,Math.PI*2);c.fill();c.fillStyle='rgba(55,18,14,.65)';c.beginPath();c.ellipse(x,y+100,8,55,.06,0,Math.PI*2);c.fill();}c.fillStyle='rgba(55,18,14,.75)';c.beginPath();c.ellipse(125,145,65,46,-.1,0,Math.PI*2);c.fill();for(let i=0;i<14;i++){c.strokeStyle=`rgba(66,20,15,${.13+rand()*.3})`;c.lineWidth=2+rand()*5;c.beginPath();const x=75+rand()*95,y=160+rand()*25;c.moveTo(x,y);c.lineTo(x+rand()*14-7,y+rand()*55);c.stroke();}}); }
export function metal() { return canvasTexture('metal', 256, (c,s) => { c.fillStyle='#59645d';c.fillRect(0,0,s,s);for(let i=0;i<5000;i++){c.fillStyle=`rgba(${rand()>.5?'170,163,135':'16,24,20'},${rand()*.25})`;c.fillRect(rand()*s,rand()*s,rand()*4,rand()*2);}for(let i=0;i<8;i++){const x=rand()*s;c.fillStyle='rgba(82,45,25,.35)';c.fillRect(x,rand()*s,rand()*7,rand()*80);}}); }
const skyClamp = value => Math.max(0,Math.min(1,value));
const skySmooth = (a,b,value) => { const t=skyClamp((value-a)/(b-a));return t*t*(3-2*t); };
const skyMix = (a,b,t) => a+(b-a)*t;
function skyHash(x,y) { let n=Math.imul(x,374761393)+Math.imul(y,668265263)+1442695041;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295; }
const skyWrap=(n,period)=>((n%period)+period)%period;
function skyNoise(x,y,period) {
  const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
  const x0=skyWrap(ix,period),x1=skyWrap(ix+1,period),a=skyHash(x0,iy),b=skyHash(x1,iy),c=skyHash(x0,iy+1),d=skyHash(x1,iy+1);
  return skyMix(skyMix(a,b,sx),skyMix(c,d,sx),sy);
}
function skyFractal(x,y,period,octaves=5) { let value=0,weight=0,amplitude=.55,frequency=1;for(let i=0;i<octaves;i++){value+=skyNoise(x*frequency,y*frequency,period*frequency)*amplitude;weight+=amplitude;amplitude*=.5;frequency*=2;}return value/weight; }
let stormSkyCanvasCache=null;
function stormSkyCanvas() {
  if(stormSkyCanvasCache)return stormSkyCanvasCache;
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#080f19');gradient.addColorStop(.17,'#111d2b');gradient.addColorStop(.34,'#20313e');gradient.addColorStop(.48,'#344a56');gradient.addColorStop(.61,'#263b47');gradient.addColorStop(.78,'#1a2a32');gradient.addColorStop(1,'#111e24');c.fillStyle=gradient;c.fillRect(0,0,w,h);
  const haze=c.createRadialGradient(w*.50,h*.46,8,w*.50,h*.46,w*.56);haze.addColorStop(0,'rgba(96,130,140,.15)');haze.addColorStop(.44,'rgba(65,94,111,.08)');haze.addColorStop(1,'rgba(13,26,37,0)');c.fillStyle=haze;c.fillRect(0,0,w,h);
  const clouds=document.createElement('canvas');clouds.width=w;clouds.height=h;const cc=clouds.getContext('2d'),image=cc.createImageData(w,h),data=image.data,density=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,index=y*w+x,height=Math.max(0,(.56-v)*2),warp=skyNoise(u*7+3,v*11+7,7),warp2=skyNoise(u*7+19,v*13+11,7);
    const low=skyFractal(u*9+warp*.85+3,v*25+warp2*.75+7,9),mid=skyFractal(u*13+warp*.95+21,v*35+warp2*.85+17,13),high=skyFractal(u*21+warp*.55+57,v*58+warp2*.52+23,21,4);
    const lowBand=Math.exp(-(((height-.13)/.15)**2)),midBand=Math.exp(-(((height-.44)/.23)**2)),highBand=Math.exp(-(((height-.78)/.23)**2));
    const lowCloud=skySmooth(.32,.66,low)*lowBand,midCloud=skySmooth(.36,.69,mid)*midBand,highCloud=skySmooth(.47,.77,high)*highBand;
    const cover=1-(1-lowCloud*.93)*(1-midCloud*.88)*(1-highCloud*.60),bank=skySmooth(.20,.43,v)*(.22+skyNoise(u*5+4,v*8+2,5)*.18);
    density[index]=Math.min(.96,cover+bank);
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,index=y*w+x,pixel=index*4,cloud=density[index];if(cloud<.004)continue;
    const above=density[Math.max(0,y-4)*w+x],below=density[Math.min(h-1,y+4)*w+x],edge=skyClamp((below-above)*4.8),underside=skyClamp((above-below)*3.8),detail=skyNoise(u*89+11,v*103+13,89),shade=skyClamp(.42+edge*.48-underside*.28+(detail-.5)*.26),horizon=skySmooth(.34,.54,v);
    data[pixel]=skyMix(skyMix(5,18,horizon),skyMix(82,98,horizon),shade);data[pixel+1]=skyMix(skyMix(11,28,horizon),skyMix(108,120,horizon),shade);data[pixel+2]=skyMix(skyMix(19,37,horizon),skyMix(126,138,horizon),shade);data[pixel+3]=Math.round(Math.min(.94,cloud*.94)*255);
  }
  cc.putImageData(image,0,0);c.drawImage(clouds,0,0);
  const underside=c.createLinearGradient(0,h*.50,0,h*.73);underside.addColorStop(0,'rgba(12,23,32,0)');underside.addColorStop(.43,'rgba(9,19,28,.28)');underside.addColorStop(1,'rgba(10,21,29,0)');c.fillStyle=underside;c.fillRect(0,h*.50,w,h*.23);
  stormSkyCanvasCache=canvas;return canvas;
}
export function outdoorSky() {
  if(cache.has('opening-sky-panorama'))return cache.get('opening-sky-panorama');
  const texture=new THREE.CanvasTexture(stormSkyCanvas());texture.name='opening-sky-panorama';texture.colorSpace=THREE.SRGBColorSpace;texture.mapping=THREE.EquirectangularReflectionMapping;texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.ClampToEdgeWrapping;texture.anisotropy=4;cache.set(texture.name,texture);return texture;
}
export function stormLightning() {
  const key='opening-storm-lightning';if(cache.has(key))return cache.get(key);
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;const c=canvas.getContext('2d');c.clearRect(0,0,256,512);c.lineCap='round';c.lineJoin='round';
  const paths=[[[143,8],[125,56],[147,87],[113,132],[132,168],[94,208],[117,240],[85,291],[106,330],[76,378],[92,409],[70,460],[81,505]],[[126,132],[165,155],[174,189],[205,218]],[[113,240],[65,268],[60,302],[32,327]],[[94,335],[144,355],[153,388],[177,414]],[[82,414],[43,438],[36,472]]];
  const draw=(points,width,color,blur=0)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.shadowColor=color;c.shadowBlur=blur;c.stroke();};
  for(const [i,path] of paths.entries()){draw(path,i?6:13,'rgba(78,151,235,.65)',i?12:28);draw(path,i?2.8:6,'rgba(163,215,255,.9)',i?6:13);draw(path,i?1.1:2.2,'#f0f8ff',i?3:7);}
  c.shadowBlur=0;const texture=new THREE.CanvasTexture(canvas);texture.name=key;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;cache.set(key,texture);return texture;
}
export function stormGlow() { return canvasTexture('opening-storm-glow',256,(c,s)=>{const g=c.createRadialGradient(s*.5,s*.48,2,s*.5,s*.48,s*.49);g.addColorStop(0,'rgba(137,197,255,.72)');g.addColorStop(.15,'rgba(105,171,239,.45)');g.addColorStop(.42,'rgba(72,125,185,.19)');g.addColorStop(.72,'rgba(44,82,130,.06)');g.addColorStop(1,'rgba(29,58,89,0)');c.fillStyle=g;c.fillRect(0,0,s,s);}); }
// The bedroom window needs a flat crop, not the spherical mapping used by the outdoor scene.
export function sky() {
  if(cache.has('opening-sky-window'))return cache.get('opening-sky-window');
  const source=stormSkyCanvas(),canvas=document.createElement('canvas');canvas.width=768;canvas.height=512;const c=canvas.getContext('2d');c.drawImage(source,source.width*.38,source.height*.12,source.width*.38,source.height*.52,0,0,canvas.width,canvas.height);
  const texture=new THREE.CanvasTexture(canvas);texture.name='opening-sky-window';texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.ClampToEdgeWrapping;texture.anisotropy=4;cache.set(texture.name,texture);return texture;
}
export function road() { return canvasTexture('road', 512, (c,s) => {
  c.fillStyle='#62675f';c.fillRect(0,0,s,s);for(let i=0;i<22000;i++){const n=rand();c.fillStyle=n>.5?'rgba(190,180,145,.18)':'rgba(8,15,12,.18)';c.fillRect(rand()*s,rand()*s,rand()*3+1,rand()*3+1);}for(let i=0;i<25;i++){c.strokeStyle='rgba(8,13,10,.22)';c.lineWidth=rand()*1.2;const x=rand()*s,y=rand()*s,dx=rand()*75-37,dy=rand()*100;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();}
  let seed=91;const local=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<14;i++){const x=local()*s,y=local()*s,r=15+local()*65,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(23,32,27,.04)');g.addColorStop(1,'rgba(23,32,27,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
  for(const x of [145,367]){const g=c.createLinearGradient(x-18,0,x+18,0);g.addColorStop(0,'rgba(25,32,26,0)');g.addColorStop(.5,'rgba(25,32,26,.07)');g.addColorStop(1,'rgba(25,32,26,0)');c.fillStyle=g;c.fillRect(x-18,0,36,s);}
  for(let i=0;i<6;i++){let x=local()*s,y=local()*s;c.beginPath();c.moveTo(x,y);for(let j=0;j<4;j++){x+=(local()-.5)*24;y+=12+local()*18;c.lineTo(x,y);}c.strokeStyle='rgba(18,26,21,.14)';c.lineWidth=.5+local()*.8;c.stroke();}
}); }
export function landscapeGround() { return canvasTexture('landscape-ground',512,(c,s)=>{
  let seed=405;const local=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};c.fillStyle='#c1c0a8';c.fillRect(0,0,s,s);
  for(let i=0;i<11500;i++){const light=local()>.48;c.fillStyle=light?`rgba(235,224,175,${.04+local()*.12})`:`rgba(35,43,28,${.07+local()*.16})`;c.fillRect(local()*s,local()*s,1+local()*3,1+local()*3);}
  for(let i=0;i<420;i++){const x=local()*s,y=local()*s;c.strokeStyle=local()>.5?'rgba(65,75,39,.22)':'rgba(173,146,83,.24)';c.lineWidth=.6+local()*1.0;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(local()-.5)*8,y-4,x+(local()-.5)*11,y-6-local()*10);c.stroke();}
  for(let i=0;i<14;i++){const x=local()*s,y=local()*s,r=14+local()*54,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(57,62,37,.06)');g.addColorStop(1,'rgba(57,62,37,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
}); }
export function landscapeFoliage() { return canvasTexture('landscape-foliage',256,(c,s)=>{
  let seed=811;const local=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};c.clearRect(0,0,s,s);
  for(let cluster=0;cluster<8;cluster++){const angle=cluster*Math.PI*2/8,cx=s/2+Math.cos(angle)*48,cy=s/2+Math.sin(angle)*43;for(let i=0;i<36;i++){const a=local()*Math.PI*2,r=Math.sqrt(local())*53,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.72;if(x<4||y<4||x>s-4||y>s-4)continue;const shade=local()>.25?210:125;c.fillStyle=`rgba(${shade},${shade},${shade},${.72+local()*.28})`;c.beginPath();c.ellipse(x,y,2+local()*4,1+local()*2.5,local()*Math.PI,0,Math.PI*2);c.fill();}}
  c.strokeStyle='rgba(120,120,120,.55)';c.lineWidth=1.4;for(let i=0;i<9;i++){const a=i*Math.PI*2/9;c.beginPath();c.moveTo(s/2,s/2);c.quadraticCurveTo(s/2+Math.cos(a+.2)*45,s/2+Math.sin(a+.2)*45,s/2+Math.cos(a)*86,s/2+Math.sin(a)*78);c.stroke();}
}); }
export function paper(title, lines = [], options = {}) { const key='paper-'+title+'-'+lines.join('|')+'-'+Boolean(options.drawing)+'-'+Boolean(options.dark);return canvasTexture(key,512,(c,s)=>{c.fillStyle=options.dark?'#293b32':'#b8ab87';c.fillRect(0,0,s,s);for(let i=0;i<1800;i++){c.fillStyle=`rgba(60,45,25,${rand()*.12})`;c.fillRect(rand()*s,rand()*s,rand()*4,rand()*4);}c.strokeStyle=options.dark?'#87917b':'#4a4535';c.lineWidth=3;c.strokeRect(15,15,s-30,s-30);c.fillStyle=options.dark?'#b7bba0':'#292d24';c.textAlign='center';c.font='bold 30px Georgia';c.fillText(title,s/2,70);c.font='21px Georgia';lines.forEach((line,i)=>c.fillText(line,s/2,130+i*42));if(options.drawing){c.strokeStyle='#4f3025';c.lineWidth=3;c.beginPath();c.moveTo(140,340);c.lineTo(140,270);c.lineTo(120,220);c.lineTo(140,210);c.lineTo(160,250);c.lineTo(180,190);c.lineTo(200,190);c.lineTo(190,260);c.lineTo(220,180);c.lineTo(240,190);c.lineTo(220,270);c.lineTo(260,210);c.lineTo(280,220);c.lineTo(240,290);c.lineTo(270,270);c.lineTo(285,290);c.lineTo(230,340);c.closePath();c.stroke();} }); }
export function photo() { return canvasTexture('family-photo',512,(c,s)=>{c.fillStyle='#b7aa84';c.fillRect(0,0,s,s);c.fillStyle='#384039';c.fillRect(25,25,462,340);c.fillStyle='#69715c';c.fillRect(25,25,462,180);c.fillStyle='#252f26';c.fillRect(25,270,462,95);const person=(x,y,r,shirt,hair)=>{c.fillStyle='#b29b75';c.beginPath();c.ellipse(x,y,r,r*1.2,0,0,Math.PI*2);c.fill();c.fillStyle=hair;c.beginPath();c.ellipse(x,y-r*.42,r*1.08,r*.75,0,Math.PI,Math.PI*2);c.fill();c.fillStyle=shirt;c.fillRect(x-r*1.25,y+r*.95,r*2.5,r*2.15);c.fillStyle='#252c22';c.beginPath();c.arc(x-r*.3,y,2,0,Math.PI*2);c.arc(x+r*.3,y,2,0,Math.PI*2);c.fill();};person(170,155,37,'#435447','#332d24');person(270,220,28,'#a57a3e','#6a3d24');c.strokeStyle='#a78e63';c.lineWidth=10;c.beginPath();c.moveTo(200,215);c.lineTo(245,258);c.stroke();person(392,170,24,'#69675a','#acaa8b');c.strokeStyle='#8c3023';c.lineWidth=5;c.beginPath();c.ellipse(270,224,44,65,-.1,0,Math.PI*2);c.stroke();c.fillStyle='#282d24';c.textAlign='center';c.font='22px Georgia';c.fillText('THOMAS ET ÉLISE · VAL-BRUME',s/2,410);c.font='italic 21px Georgia';c.fillText('Papa, je t’attends.',s/2,455);}); }
export function sign(text, color='#d1c5a0', bg='#23362e', size=512, aspect=1) { if(aspect===1)return canvasTexture('sign-'+text+'-'+color, size, (c,s)=>{c.fillStyle=bg;c.fillRect(0,0,s,s);c.strokeStyle=color;c.lineWidth=5;c.strokeRect(15,15,s-30,s-30);c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.font='bold 48px Georgia';const words=text.split('\n');words.forEach((line,i)=>c.fillText(line,s/2,s/2+(i-(words.length-1)/2)*70));});const key='sign-'+text+'-'+color+'-'+aspect;if(cache.has(key))return cache.get(key);const canvas=document.createElement('canvas');canvas.width=size;canvas.height=Math.max(64,Math.round(size/aspect));const c=canvas.getContext('2d'),h=canvas.height;c.fillStyle=bg;c.fillRect(0,0,size,h);c.strokeStyle=color;c.lineWidth=4;c.strokeRect(9,9,size-18,h-18);c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;const font=Math.min(52,h*.52);c.font=`bold ${font}px Georgia`;const words=text.split('\n');words.forEach((line,i)=>c.fillText(line,size/2,h/2+(i-(words.length-1)/2)*font*1.2,size-28));const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;cache.set(key,texture);return texture; }
export function clockFace(hour=12, minute=0) { const key=`clock-${hour}-${minute}`;return canvasTexture(key,256,(c,s)=>{c.fillStyle='#c1bba0';c.fillRect(0,0,s,s);c.strokeStyle='#2d342b';c.lineWidth=8;c.beginPath();c.arc(128,128,116,0,Math.PI*2);c.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6;c.save();c.translate(128,128);c.rotate(a);c.fillStyle='#30372d';c.fillRect(-2,-106,4,14);c.restore();}c.lineCap='round';c.strokeStyle='#2d342b';c.lineWidth=7;c.beginPath();c.moveTo(128,128);c.lineTo(128+Math.sin(hour*Math.PI/6+minute*Math.PI/360)*53,128-Math.cos(hour*Math.PI/6+minute*Math.PI/360)*53);c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(128,128);c.lineTo(128+Math.sin(minute*Math.PI/30)*85,128-Math.cos(minute*Math.PI/30)*85);c.stroke();c.fillStyle='#7f3826';c.beginPath();c.arc(128,128,6,0,Math.PI*2);c.fill();}); }
export function dashboard() { if(cache.has('dashboard'))return cache.get('dashboard');const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;const c=canvas.getContext('2d');c.fillStyle='#17231b';c.fillRect(0,0,512,256);for(let i=0;i<3;i++){const x=90+i*166;c.fillStyle='#0b130e';c.beginPath();c.arc(x,105,68,0,Math.PI*2);c.fill();c.strokeStyle='#7d8868';c.lineWidth=4;c.stroke();for(let j=0;j<10;j++){const a=Math.PI*.8+j*Math.PI*.16;c.beginPath();c.moveTo(x+Math.cos(a)*52,105+Math.sin(a)*52);c.lineTo(x+Math.cos(a)*60,105+Math.sin(a)*60);c.stroke();}c.strokeStyle='#c89b5b';c.lineWidth=3;c.beginPath();c.moveTo(x,105);c.lineTo(x+Math.cos(-1+i*.3)*42,105+Math.sin(-1+i*.3)*42);c.stroke();c.fillStyle='#b8bea0';c.font='13px monospace';c.textAlign='center';c.fillText(['VITESSE','ESSENCE','TEMP.'][i],x,190);}c.fillStyle='#58634e';c.fillRect(45,215,420,22);for(let i=0;i<8;i++){c.fillStyle=i%2?'#a68b4c':'#344c36';c.fillRect(55+i*50,220,30,10);}const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;cache.set('dashboard',t);return t; }
export function leaf() { return canvasTexture('leaf',64,(c,s)=>{c.clearRect(0,0,s,s);c.fillStyle='#a55e28';c.beginPath();c.moveTo(32,2);c.lineTo(39,19);c.lineTo(55,14);c.lineTo(48,29);c.lineTo(60,36);c.lineTo(43,40);c.lineTo(45,53);c.lineTo(32,47);c.lineTo(19,60);c.lineTo(19,43);c.lineTo(4,39);c.lineTo(16,28);c.lineTo(8,15);c.lineTo(25,20);c.closePath();c.fill();c.strokeStyle='#6e3b1e';c.lineWidth=2;c.beginPath();c.moveTo(32,6);c.lineTo(32,60);c.stroke();}); }

function busRandom(initial) { let seed=initial;return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}; }
export function busPaint() { return canvasTexture('bus-weathered-paint',512,(c,s)=>{
  const r=busRandom(116);c.fillStyle='#d2c69c';c.fillRect(0,0,s,s);
  for(let i=0;i<17000;i++){const light=r()>.52;c.fillStyle=light?`rgba(244,227,164,${.035+r()*.11})`:`rgba(35,42,30,${.035+r()*.13})`;c.fillRect(r()*s,r()*s,.6+r()*3,.6+r()*3);}
  for(let i=0;i<42;i++){const x=r()*s,y=r()*s,h=15+r()*115,g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'rgba(45,42,29,.02)');g.addColorStop(.28,`rgba(70,49,29,${.06+r()*.12})`);g.addColorStop(1,'rgba(55,43,27,0)');c.fillStyle=g;c.fillRect(x,y,1+r()*4,h);}
  for(let i=0;i<150;i++){const x=r()*s,y=r()*s;c.strokeStyle=i%4?'rgba(36,43,30,.18)':'rgba(247,230,169,.28)';c.lineWidth=.4+r()*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+4+r()*27,y+(r()-.5)*5);c.stroke();}
  for(let i=0;i<38;i++){const x=r()*s,y=r()*s;c.fillStyle=i%3?'rgba(92,58,33,.28)':'rgba(32,41,30,.4)';c.beginPath();c.ellipse(x,y,1+r()*2,.5+r()*1.5,r()*Math.PI,0,Math.PI*2);c.fill();}
  const grime=c.createLinearGradient(0,0,0,s);grime.addColorStop(0,'rgba(34,43,31,0)');grime.addColorStop(.65,'rgba(33,40,29,.025)');grime.addColorStop(1,'rgba(22,31,24,.22)');c.fillStyle=grime;c.fillRect(0,0,s,s);
}); }
export function busFabric() { return canvasTexture('bus-worn-fabric',256,(c,s)=>{
  const r=busRandom(323);c.fillStyle='#b2b7a3';c.fillRect(0,0,s,s);
  for(let y=0;y<s;y+=3){c.fillStyle=y%6?'rgba(31,48,37,.20)':'rgba(227,224,175,.13)';c.fillRect(0,y,s,1);}
  for(let x=0;x<s;x+=3){c.fillStyle=x%6?'rgba(27,43,32,.16)':'rgba(212,210,160,.10)';c.fillRect(x,0,1,s);}
  for(let x=0;x<s;x+=32){c.fillStyle=x%64?'rgba(29,44,34,.10)':'rgba(228,219,170,.10)';c.fillRect(x,0,14,s);}
  for(let i=0;i<60;i++){const x=r()*s,y=r()*s,rr=5+r()*30,g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'rgba(27,42,31,.13)');g.addColorStop(1,'rgba(27,42,31,0)');c.fillStyle=g;c.fillRect(x-rr,y-rr,rr*2,rr*2);}
  for(const x of [18,238]){c.strokeStyle='rgba(28,42,31,.42)';c.lineWidth=2;c.beginPath();c.moveTo(x,0);c.lineTo(x,s);c.stroke();c.strokeStyle='rgba(220,215,166,.27)';c.lineWidth=1;c.beginPath();c.moveTo(x+3,0);c.lineTo(x+3,s);c.stroke();}
}); }
export function busFloor() { return canvasTexture('bus-floor',256,(c,s)=>{
  const r=busRandom(654);c.fillStyle='#747b69';c.fillRect(0,0,s,s);
  for(let y=0;y<s;y+=8){c.fillStyle='rgba(15,27,20,.58)';c.fillRect(0,y,s,2);c.fillStyle='rgba(196,187,140,.28)';c.fillRect(0,y+2,s,1);}
  for(let i=0;i<5200;i++){c.fillStyle=i%2?'rgba(12,24,18,.22)':'rgba(204,190,136,.19)';c.fillRect(r()*s,r()*s,.6+r()*2.5,.6+r()*2.5);}
  const wear=c.createLinearGradient(0,0,s,0);wear.addColorStop(0,'rgba(22,31,23,.18)');wear.addColorStop(.48,'rgba(223,207,153,.08)');wear.addColorStop(1,'rgba(22,31,23,.18)');c.fillStyle=wear;c.fillRect(0,0,s,s);
}); }
export function busGlass() { return canvasTexture('bus-window-weather',512,(c,s)=>{
  const r=busRandom(171);c.clearRect(0,0,s,s);
  for(let i=0;i<185;i++){const x=r()*s,y=r()*s;c.strokeStyle=`rgba(174,190,161,${.07+r()*.18})`;c.lineWidth=.4+r()*.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(r()-.5)*5,y+12,x+(r()-.5)*7,y+15+r()*38);c.stroke();}
  for(let i=0;i<110;i++){const x=r()*s,y=r()*s,rr=.6+r()*2.2;c.fillStyle=`rgba(207,211,174,${.08+r()*.20})`;c.beginPath();c.ellipse(x,y,rr,rr*1.4,r(),0,Math.PI*2);c.fill();}
  for(const [x,y,rr] of [[85,425,165],[430,430,165]]){c.strokeStyle='rgba(208,213,176,.15)';c.lineWidth=3;c.beginPath();c.arc(x,y,rr,Math.PI*1.14,Math.PI*1.75);c.stroke();c.strokeStyle='rgba(32,53,40,.18)';c.lineWidth=5;c.beginPath();c.arc(x,y,rr+5,Math.PI*1.14,Math.PI*1.75);c.stroke();}
  const fog=c.createLinearGradient(0,0,0,s);fog.addColorStop(0,'rgba(149,168,143,.08)');fog.addColorStop(.65,'rgba(142,156,137,0)');fog.addColorStop(1,'rgba(142,156,137,.18)');c.fillStyle=fog;c.fillRect(0,0,s,s);
}); }
export function busDestination(text,aspect=6) {
  const key='bus-destination-'+text+'-'+aspect;if(cache.has(key))return cache.get(key);
  const canvas=document.createElement('canvas');canvas.height=128;canvas.width=Math.max(128,Math.round(128*aspect));const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.fillStyle='#101713';c.fillRect(0,0,w,h);c.strokeStyle='#4b442c';c.lineWidth=3;c.strokeRect(3,3,w-6,h-6);
  const mask=document.createElement('canvas');mask.width=w;mask.height=h;const m=mask.getContext('2d');m.fillStyle='#fff';m.textAlign='center';m.textBaseline='middle';m.font=`700 ${Math.min(h*.72,(w-30)/(Math.max(1,text.length)*.64))}px monospace`;m.fillText(text,w/2,h/2,w-30);const pixels=m.getImageData(0,0,w,h).data;
  const pitch=Math.max(2,Math.round(h/25));for(let y=6;y<h-5;y+=pitch)for(let x=6;x<w-5;x+=pitch){const i=(y*w+x)*4;if(pixels[i+3]>65){c.fillStyle=pixels[i+3]>150?'#f1b75e':'#a86632';c.beginPath();c.arc(x,y,Math.max(.75,pitch*.29),0,Math.PI*2);c.fill();}}
  c.fillStyle='rgba(14,21,16,.18)';for(let y=1;y<h;y+=3)c.fillRect(0,y,w,1);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;cache.set(key,texture);return texture;
}
export function routeMist() { return canvasTexture('route-mist',256,(c,s)=>{
  const r=busRandom(426);c.clearRect(0,0,s,s);const g=c.createRadialGradient(s*.5,s*.49,3,s*.5,s*.49,s*.53);g.addColorStop(0,'rgba(173,191,177,.68)');g.addColorStop(.32,'rgba(151,176,163,.48)');g.addColorStop(.68,'rgba(126,153,143,.16)');g.addColorStop(1,'rgba(126,153,143,0)');c.fillStyle=g;c.fillRect(0,0,s,s);
  for(let i=0;i<190;i++){const x=r()*s,y=r()*s,rr=6+r()*22,shade=c.createRadialGradient(x,y,0,x,y,rr);shade.addColorStop(0,'rgba(173,188,170,.045)');shade.addColorStop(1,'rgba(173,188,170,0)');c.fillStyle=shade;c.fillRect(x-rr,y-rr,rr*2,rr*2);}
}); }
export function creatureSkin() { return canvasTexture('creature-skin',256,(c,s)=>{c.fillStyle='#a2a99a';c.fillRect(0,0,s,s);for(let i=0;i<5500;i++){const n=rand();c.fillStyle=n>.45?`rgba(41,54,42,${rand()*.24})`:`rgba(219,211,173,${rand()*.18})`;c.fillRect(rand()*s,rand()*s,rand()*5+1,rand()*3+1);}
  // Ridules profondes, taches de vieillesse et marbrures terreuses.
  for(let i=0;i<46;i++){const x=rand()*s,y=rand()*s;c.strokeStyle=`rgba(38,44,34,${.25+rand()*.3})`;c.lineWidth=rand()*1.6+.4;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+14,y+6,x-10,y+20,x+5,y+38);c.stroke();}
  for(let i=0;i<16;i++){const x=rand()*s,y=rand()*s,r=8+rand()*26,g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(74,64,44,${.12+rand()*.16})`);g.addColorStop(1,'rgba(74,64,44,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  for(let i=0;i<90;i++){c.fillStyle=`rgba(30,34,28,${.18+rand()*.25})`;c.beginPath();c.ellipse(rand()*s,rand()*s,1+rand()*2.4,.6+rand()*1.4,rand()*3,0,Math.PI*2);c.fill();}}); }
export function creatureCloth() { return canvasTexture('creature-cloth',256,(c,s)=>{c.fillStyle='#6b675f';c.fillRect(0,0,s,s);for(let i=0;i<12000;i++){const n=rand();c.fillStyle=n>.5?`rgba(39,34,24,${rand()*.25})`:`rgba(219,200,151,${rand()*.18})`;c.fillRect(rand()*s,rand()*s,rand()*3+1,rand()*2+1);}for(let i=0;i<14;i++){const x=rand()*s;c.fillStyle='rgba(47,37,25,.28)';c.fillRect(x,rand()*s,rand()*9+2,rand()*75+12);}for(let y=0;y<s;y+=8){c.fillStyle='rgba(44,38,26,.13)';c.fillRect(0,y,s,1);}}); }
export function wallpaper() { return canvasTexture('estate-wallpaper',256,(c,s)=>{
  // Papier peint ancien discret : rayures verticales à peine visibles,
  // minuscules losanges en quinconce, salissures et coulures.
  c.fillStyle='#5b6350';c.fillRect(0,0,s,s);
  for(let x=0;x<s;x+=32){c.fillStyle='rgba(255,250,230,.055)';c.fillRect(x,0,15,s);c.fillStyle='rgba(18,24,18,.07)';c.fillRect(x+15,0,2,s);}
  for(let y=16;y<s;y+=32)for(let x=16;x<s;x+=32){const xx=x+((Math.floor(y/32)%2)?16:0);c.save();c.translate(xx% s,y);c.rotate(Math.PI/4);c.fillStyle='rgba(172,152,96,.20)';c.fillRect(-2.2,-2.2,4.4,4.4);c.restore();}
  for(let i=0;i<2200;i++){c.fillStyle=`rgba(${i%3?'21,30,23':'171,155,102'},${rand()*.13})`;c.fillRect(rand()*s,rand()*s,rand()*4+1,rand()*6+1);}
  for(let i=0;i<10;i++){const x=rand()*s,y=rand()*s;c.strokeStyle='rgba(20,27,21,.4)';c.lineWidth=rand()*3+1;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*20-10,y+rand()*45);c.lineTo(x+rand()*38-19,y+rand()*70);c.stroke();}
  for(let i=0;i<7;i++){const x=rand()*s;c.fillStyle=`rgba(28,30,20,${.05+rand()*.08})`;const g=c.createLinearGradient(x,0,x,s);g.addColorStop(0,'rgba(28,30,20,0)');g.addColorStop(1,'rgba(28,30,20,.35)');c.fillStyle=g;c.fillRect(x,rand()*s*.4,3+rand()*7,s);}
},2); }
export function rug() { return canvasTexture('estate-rug',256,(c,s)=>{
  c.fillStyle='#382b25';c.fillRect(0,0,s,s);c.strokeStyle='#8b6842';c.lineWidth=8;c.strokeRect(9,9,s-18,s-18);c.strokeStyle='#4f4933';c.lineWidth=3;c.strokeRect(21,21,s-42,s-42);
  for(let i=0;i<4;i++){const inset=32+i*20;c.strokeStyle=i%2?'#71523a':'#5e573a';c.lineWidth=2;c.beginPath();c.moveTo(s/2,inset);c.lineTo(s-inset,s/2);c.lineTo(s/2,s-inset);c.lineTo(inset,s/2);c.closePath();c.stroke();}
  c.fillStyle='#74543a';c.beginPath();c.arc(s/2,s/2,13,0,Math.PI*2);c.fill();c.fillStyle='#a17c4b';c.beginPath();c.arc(s/2,s/2,5,0,Math.PI*2);c.fill();
  for(let i=0;i<1600;i++){c.fillStyle=`rgba(${i%2?'12,16,12':'157,125,77'},${rand()*.16})`;c.fillRect(rand()*s,rand()*s,rand()*3+1,rand()*3+1);}
}); }
export function portrait() { return canvasTexture('estate-portrait',256,(c,s)=>{
  const g=c.createRadialGradient(132,105,8,130,125,155);g.addColorStop(0,'#756e53');g.addColorStop(.45,'#333d31');g.addColorStop(1,'#111b17');c.fillStyle=g;c.fillRect(0,0,s,s);
  c.fillStyle='#1a2420';c.beginPath();c.ellipse(130,185,60,76,-.06,0,Math.PI*2);c.fill();c.fillStyle='#827d60';c.beginPath();c.ellipse(130,97,33,43,-.05,0,Math.PI*2);c.fill();c.fillStyle='#262f25';c.beginPath();c.ellipse(130,77,37,29,0,Math.PI,Math.PI*2);c.fill();c.beginPath();c.ellipse(99,105,12,34,-.15,0,Math.PI*2);c.ellipse(160,105,12,34,.15,0,Math.PI*2);c.fill();c.fillStyle='#151d18';c.fillRect(111,98,9,4);c.fillRect(140,98,9,4);c.fillStyle='#4b3b2c';c.fillRect(125,117,10,3);c.strokeStyle='#9b8050';c.lineWidth=2;c.beginPath();c.moveTo(100,150);c.lineTo(128,172);c.lineTo(158,150);c.stroke();
  for(let i=0;i<2600;i++){c.fillStyle=`rgba(${i%2?'14,21,16':'155,139,91'},${rand()*.16})`;c.fillRect(rand()*s,rand()*s,rand()*3+1,rand()*3+1);}
  c.strokeStyle='rgba(12,18,14,.55)';c.lineWidth=3;c.beginPath();c.moveTo(175,0);c.lineTo(154,36);c.lineTo(171,59);c.lineTo(151,85);c.stroke();
}); }
export function mirrorSurface() { return canvasTexture('estate-mirror',256,(c,s)=>{
  const g=c.createLinearGradient(0,0,s,s);g.addColorStop(0,'#263b34');g.addColorStop(.38,'#566d60');g.addColorStop(.68,'#344e43');g.addColorStop(1,'#182c25');c.fillStyle=g;c.fillRect(0,0,s,s);
  for(let i=0;i<1800;i++){c.fillStyle=`rgba(${i%2?'10,22,17':'151,169,138'},${rand()*.12})`;c.fillRect(rand()*s,rand()*s,rand()*3+1,rand()*5+1);}
  c.strokeStyle='rgba(12,23,18,.65)';c.lineWidth=2;c.beginPath();c.moveTo(192,0);c.lineTo(160,52);c.lineTo(174,72);c.lineTo(139,126);c.lineTo(158,149);c.stroke();c.strokeStyle='rgba(185,195,151,.18)';c.lineWidth=1;c.beginPath();c.moveTo(190,0);c.lineTo(159,52);c.lineTo(173,72);c.stroke();
}); }
export function mirrorPatina() { return canvasTexture('estate-mirror-patina',256,(c,s)=>{
  c.clearRect(0,0,s,s);for(let i=0;i<1800;i++){c.fillStyle=`rgba(${i%2?'13,24,18':'165,174,134'},${rand()*.18})`;c.fillRect(rand()*s,rand()*s,rand()*3+1,rand()*4+1);}
  c.strokeStyle='rgba(9,18,14,.8)';c.lineWidth=2;c.beginPath();c.moveTo(190,0);c.lineTo(160,52);c.lineTo(174,72);c.lineTo(139,126);c.lineTo(158,149);c.stroke();c.strokeStyle='rgba(190,196,153,.3)';c.lineWidth=1;c.beginPath();c.moveTo(190,0);c.lineTo(159,52);c.lineTo(173,72);c.stroke();
}); }
export function spotlight() { return canvasTexture('flashlight-beam',128,(c,s)=>{
  c.clearRect(0,0,s,s);const g=c.createRadialGradient(s/2,s/2,3,s/2,s/2,s/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.48,'rgba(255,255,255,.95)');g.addColorStop(.72,'rgba(255,255,255,.68)');g.addColorStop(.93,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,s,s);
  for(let i=0;i<95;i++){const x=rand()*s,y=rand()*s,r=rand()*3+.5;c.fillStyle='rgba(0,0,0,.14)';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
}); }
const materialCache=new Map();
export function isSharedMaterial(value) { return [...materialCache.values()].includes(value); }
export function material(color, extra={}) { const values=Object.fromEntries(Object.entries(extra).map(([key,value])=>[key,value?.isTexture?value.uuid:value]));const key=color+'|'+JSON.stringify(values);if(materialCache.has(key))return materialCache.get(key);const m=new THREE.MeshStandardMaterial({ color, roughness: .88, ...extra });materialCache.set(key,m);return m; }

// Moisissure : fond transparent, taches sombres verdâtres qui coulent.
export function moldTexture(variant=1) { return canvasTexture('mold-'+variant,256,(c,s)=>{
  for(let i=0;i<26;i++){const x=s*.15+rand()*s*.7,y=s*.2+rand()*s*.65,r=14+rand()*44;
    for(let j=0;j<9;j++){const xx=x+(rand()-.5)*r*1.4,yy=y+(rand()-.5)*r;
      c.fillStyle=`rgba(${rand()>.3?'22,32,20':'38,48,30'},${.18+rand()*.3})`;
      c.beginPath();c.ellipse(xx,yy,r*(.3+rand()*.5),r*(.22+rand()*.4),rand()*3,0,Math.PI*2);c.fill();}}
  for(let i=0;i<900;i++){const x=rand()*s,y=rand()*s;c.fillStyle=`rgba(10,16,10,${.3+rand()*.45})`;c.beginPath();c.arc(x,y,.5+rand()*1.8,0,Math.PI*2);c.fill();}
  for(let i=0;i<40;i++){const x=rand()*s,y=rand()*s;c.fillStyle=`rgba(96,110,66,${.15+rand()*.25})`;c.beginPath();c.arc(x,y,1+rand()*3,0,Math.PI*2);c.fill();}
  for(let i=0;i<12;i++){const x=rand()*s;c.strokeStyle=`rgba(18,24,16,${.2+rand()*.25})`;c.lineWidth=2+rand()*5;c.beginPath();c.moveTo(x,rand()*s*.4);c.lineTo(x+(rand()-.5)*14,s);c.stroke();}
}); }

// Toile d'araignée de coin : fils radiaux depuis le coin (0,0) et arcs concentriques creusés.
export function webTexture() { return canvasTexture('corner-web',256,(c,s)=>{
  c.lineWidth=1.3;c.strokeStyle='rgba(208,214,198,.5)';
  const spokes=[];for(let a=0;a<=90;a+=11){const t=a*Math.PI/180,x=Math.cos(t)*s,y=Math.sin(t)*s;spokes.push([x,y]);c.beginPath();c.moveTo(0,0);c.lineTo(x,y);c.stroke();}
  for(let r=34;r<s;r+=27){c.beginPath();for(let i=0;i<spokes.length;i++){const [x,y]=spokes[i],d=Math.hypot(x,y)||1,px=x/d*r,py=y/d*r;if(i===0)c.moveTo(px,py);else{const [qx,qy]=spokes[i-1],qd=Math.hypot(qx,qy)||1,mx=(qx/qd+px/r)*r*.5*.84,my=(qy/qd+py/r)*r*.5*.84;c.quadraticCurveTo(mx,my,px,py);}}c.stroke();}
  for(let i=0;i<260;i++){const a=rand()*Math.PI/2,r=rand()*s;c.fillStyle=`rgba(220,225,210,${rand()*.35})`;c.fillRect(Math.cos(a)*r,Math.sin(a)*r,1.5,1.5);}
}); }

// Halo doux (poussière, buée du souffle).
export function softDotTexture() { return canvasTexture('soft-dot',64,(c,s)=>{
  const g=c.createRadialGradient(s/2,s/2,1,s/2,s/2,s/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,s,s);
}); }
