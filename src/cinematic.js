export const WAKE_DURATION = 7.5;
export const SCREAM_DURATION = .92;

export const clamp = (value,min=0,max=1) => Math.min(max,Math.max(min,value));
const lerp = (a,b,t) => a+(b-a)*t;
const smooth = (a,b,value) => { const t=clamp((value-a)/(b-a));return t*t*(3-2*t); };

export function wakeFrame(elapsed,bed,stand,motion=true,endYaw=-.28) {
  const t=clamp(elapsed/WAKE_DURATION),sit=smooth(.24,.64,t),rise=smooth(.64,1,t);
  let dark=.98,blur=12,lid=48,caption='';
  if(t>.08&&t<.29){const p=smooth(.08,.29,t);dark=lerp(.98,.52,p);blur=lerp(12,6,p);lid=lerp(48,17,p);caption='Vos paupières sont lourdes…';}
  if(t>=.29&&t<.36){const p=smooth(.29,.36,t);dark=lerp(.52,.92,p);blur=lerp(6,10,p);lid=lerp(17,43,p);caption='Vos paupières sont lourdes…';}
  if(t>=.36&&t<.63){const p=smooth(.36,.63,t);dark=lerp(.92,.24,p);blur=lerp(10,2.8,p);lid=lerp(43,4,p);caption='Où… suis-je ?';}
  if(t>=.63&&t<.88){const p=smooth(.63,.88,t);dark=lerp(.24,.06,p);blur=lerp(2.8,.7,p);lid=lerp(4,0,p);caption='Élise… je dois me lever.';}
  if(t>=.88){const p=smooth(.88,1,t);dark=lerp(.06,0,p);blur=lerp(.7,0,p);lid=0;caption=t<.98?'Élise… je dois me lever.':'';}
  const fatigue=1-t,roll=motion?(Math.sin(elapsed*1.7)*.045+Math.sin(elapsed*4.2)*.012)*fatigue:0;
  const glance=smooth(.38,.53,t)*(1-smooth(.60,.72,t)),basePitch=lerp(lerp(1.28,.38,sit),0,rise);
  return {x:lerp(bed.x,stand.x,rise),y:lerp(lerp(bed.y,1.12,sit),1.65,rise),z:lerp(bed.z,stand.z,rise),pitch:lerp(basePitch,-.25,glance),yaw:lerp(.25,endYaw,rise),roll,dark,blur,lid,caption,progress:t};
}

export function screamerFrame(elapsed,motion=true) {
  const t=clamp(elapsed/SCREAM_DURATION),zoom=motion?1-smooth(0,.28,t):1,shake=motion&&t<.75?Math.sin(elapsed*83)*.025*(1-t):0;
  return {z:lerp(.74,1.08,zoom),x:shake,y:.10+shake*.6,roll:shake*.6,progress:t};
}
