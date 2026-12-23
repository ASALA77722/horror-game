import * as THREE from 'three';

const cache=new Map();
const random=initial=>{let state=initial;return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};};
function texture(key,width,height,draw,data=false,repeat=false) {
  if(cache.has(key))return cache.get(key);
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const context=canvas.getContext('2d');draw(context,width,height);
  const result=new THREE.CanvasTexture(canvas);result.name=key;result.colorSpace=data?THREE.NoColorSpace:THREE.SRGBColorSpace;result.anisotropy=8;
  if(repeat){result.wrapS=result.wrapT=THREE.RepeatWrapping;}cache.set(key,result);return result;
}
function speckle(c,w,h,r,count,colors) { for(let i=0;i<count;i++){const x=r()*w,y=r()*h,size=.35+r()*2.4;c.fillStyle=colors[i%colors.length];c.fillRect(x,y,size,size*(.4+r()*.8));} }

export function busBump(kind='paint') {
  const key=`bus-bump-${kind}`;return texture(key,kind==='fabric'?256:512,kind==='fabric'?256:512,(c,w,h)=>{
    const r=random(kind==='fabric'?724:kind==='metal'?923:312);c.fillStyle='#7d7d7d';c.fillRect(0,0,w,h);
    if(kind==='fabric'){
      for(let y=0;y<h;y+=3){c.fillStyle=y%6?'#727272':'#929292';c.fillRect(0,y,w,1);}for(let x=0;x<w;x+=3){c.fillStyle=x%6?'#6d6d6d':'#8b8b8b';c.fillRect(x,0,1,h);}
      for(let y=0;y<h;y+=12)for(let x=0;x<w;x+=12){c.fillStyle=(x+y)%24?'#858585':'#747474';c.fillRect(x,y,5,2);}
    }else if(kind==='metal'){
      for(let i=0;i<2200;i++){const x=r()*w,y=r()*h;c.strokeStyle=i%3?'#8d8d8d':'#666666';c.lineWidth=.3+r()*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+3+r()*19,y+(r()-.5)*3);c.stroke();}
    }else{
      speckle(c,w,h,r,12500,['#818181','#777777','#858585','#747474']);for(let i=0;i<120;i++){const x=r()*w,y=r()*h,len=3+r()*28;c.strokeStyle=i%4?'#686868':'#8e8e8e';c.lineWidth=.4+r()*.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+len,y+(r()-.5)*4);c.stroke();}
    }
  },true,true);
}
export function busRoughness(kind='paint') {
  return texture(`bus-roughness-${kind}`,256,256,(c,w,h)=>{
    const r=random(kind==='fabric'?157:586);c.fillStyle=kind==='fabric'?'#bdbdbd':'#939393';c.fillRect(0,0,w,h);speckle(c,w,h,r,4500,kind==='fabric'?['#b1b1b1','#c4c4c4','#a8a8a8']:['#8a8a8a','#a4a4a4','#747474']);
    if(kind==='paint')for(let i=0;i<18;i++){const x=r()*w,y=r()*h,rr=6+r()*24,g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'#b8b8b8');g.addColorStop(1,'#939393');c.fillStyle=g;c.fillRect(x-rr,y-rr,rr*2,rr*2);}
  },true,true);
}
export function busLens() {
  return texture('bus-headlight-lens',256,128,(c,w,h)=>{
    const r=random(93),g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#827e69');g.addColorStop(.25,'#e4ddae');g.addColorStop(.55,'#9f9b7a');g.addColorStop(.8,'#f3e7ae');g.addColorStop(1,'#777b65');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let x=3;x<w;x+=8){const band=c.createLinearGradient(x,0,x+6,0);band.addColorStop(0,'rgba(24,29,23,.7)');band.addColorStop(.25,'rgba(236,232,180,.6)');band.addColorStop(.65,'rgba(255,247,196,.1)');band.addColorStop(1,'rgba(30,36,27,.55)');c.fillStyle=band;c.fillRect(x,0,6,h);}
    for(let y=9;y<h;y+=17){c.strokeStyle='rgba(28,34,26,.38)';c.lineWidth=1;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
    for(let i=0;i<250;i++){c.fillStyle=i%2?'rgba(245,230,165,.25)':'rgba(19,27,22,.18)';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}
  });
}
export function busLivery() {
  return texture('bus-side-livery',1024,256,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.textAlign='left';c.textBaseline='middle';c.fillStyle='#e0d4a5';c.font='700 92px Arial';c.fillText('VAL-BRUME',24,102,760);c.fillStyle='#aeb69a';c.font='600 29px Arial';c.fillText('TRANSPORTS  /  LIGNE 05',29,173,725);c.strokeStyle='#c8ab62';c.lineWidth=3;c.beginPath();c.moveTo(28,210);c.lineTo(710,210);c.stroke();c.fillStyle='#c8ab62';c.font='700 52px Arial';c.fillText('05',820,133,145);
    const r=random(112);for(let i=0;i<180;i++){c.fillStyle='rgba(18,29,23,.25)';c.fillRect(r()*w,r()*h,1+r()*4,1+r()*2);}
  });
}
export function busPlate(front=true) {
  return texture(`bus-license-${front?'front':'rear'}`,512,128,(c,w,h)=>{
    c.fillStyle=front?'#d3d0ac':'#d3b86d';c.fillRect(0,0,w,h);c.strokeStyle='#343d31';c.lineWidth=7;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#243a35';c.fillRect(13,13,42,h-26);c.fillStyle='#e6dfb2';c.font='700 24px Arial';c.textAlign='center';c.fillText('F',34,75);c.fillStyle='#14231d';c.font='700 68px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('VB 05 31',290,67);c.fillStyle='#74725a';for(const x of [75,447]){c.beginPath();c.arc(x,64,4,0,Math.PI*2);c.fill();}
  });
}
export function busReflection() {
  return texture('bus-window-reflection',256,256,(c,w,h)=>{
    c.clearRect(0,0,w,h);const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(208,222,202,0)');g.addColorStop(.22,'rgba(208,222,202,.12)');g.addColorStop(.29,'rgba(233,235,209,.34)');g.addColorStop(.36,'rgba(208,222,202,.08)');g.addColorStop(.55,'rgba(208,222,202,0)');g.addColorStop(.72,'rgba(171,198,187,.05)');g.addColorStop(.82,'rgba(212,224,202,.19)');g.addColorStop(.89,'rgba(212,224,202,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
    const bottom=c.createLinearGradient(0,h*.65,0,h);bottom.addColorStop(0,'rgba(41,66,58,0)');bottom.addColorStop(1,'rgba(41,66,58,.19)');c.fillStyle=bottom;c.fillRect(0,h*.65,w,h*.35);
  });
}
export function busShadow() {
  return texture('bus-contact-shadow',256,256,(c,w,h)=>{
    c.clearRect(0,0,w,h);const g=c.createRadialGradient(w/2,h/2,8,w/2,h/2,w/2);g.addColorStop(0,'rgba(4,10,8,.84)');g.addColorStop(.48,'rgba(4,10,8,.64)');g.addColorStop(.72,'rgba(4,10,8,.28)');g.addColorStop(1,'rgba(4,10,8,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
  });
}
export function busDashboard() {
  return texture('bus-dashboard-instruments',1024,512,(c,w,h)=>{
    const r=random(618),back=c.createLinearGradient(0,0,0,h);back.addColorStop(0,'#303d34');back.addColorStop(.28,'#151f19');back.addColorStop(1,'#0b130f');c.fillStyle=back;c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=4){c.strokeStyle='rgba(157,169,136,.045)';c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
    const dial=(x,y,radius,title,values,needle)=>{
      const ring=c.createRadialGradient(x,y,radius*.62,x,y,radius);ring.addColorStop(0,'#0d1712');ring.addColorStop(.72,'#111e17');ring.addColorStop(.82,'#4d5e4a');ring.addColorStop(.88,'#a0a57d');ring.addColorStop(.94,'#323f32');ring.addColorStop(1,'#111a14');c.fillStyle=ring;c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fill();
      c.strokeStyle='#aeb58d';c.lineWidth=2;for(let i=0;i<=28;i++){const a=Math.PI*.77+i*Math.PI*1.46/28,major=i%4===0,inner=radius*(major?.69:.76),outer=radius*.83;c.beginPath();c.moveTo(x+Math.cos(a)*inner,y+Math.sin(a)*inner);c.lineTo(x+Math.cos(a)*outer,y+Math.sin(a)*outer);c.stroke();}
      c.fillStyle='#d7d4ab';c.font='600 17px Arial';c.textAlign='center';c.textBaseline='middle';for(let i=0;i<values.length;i++){const a=Math.PI*.82+i*Math.PI*1.36/(values.length-1);c.fillText(values[i],x+Math.cos(a)*radius*.55,y+Math.sin(a)*radius*.55);}
      c.fillStyle='#c7c69a';c.font='600 15px Arial';c.fillText(title,x,y+radius*.48);c.strokeStyle='#ce8f47';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(needle)*radius*.62,y+Math.sin(needle)*radius*.62);c.stroke();c.fillStyle='#c6a567';c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill();
    };
    dial(175,213,146,'KM/H',['0','20','40','60','80','100','120'],-2.25);dial(512,213,146,'TR/MIN',['0','1','2','3','4','5','6'],-1.55);dial(849,213,146,'TEMP.',['40','60','80','100','120'],-1.8);
    c.fillStyle='#5f6d53';c.fillRect(75,386,w-150,5);for(let i=0;i<9;i++){const x=112+i*100;c.fillStyle=i===2?'#b79345':i===5?'#7c9a6a':'#3b4e3c';c.beginPath();c.arc(x,435,13,0,Math.PI*2);c.fill();c.strokeStyle='#809075';c.lineWidth=2;c.stroke();}
    for(let i=0;i<500;i++){c.fillStyle=i%2?'rgba(203,204,150,.06)':'rgba(4,10,7,.25)';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2);}
  });
}
