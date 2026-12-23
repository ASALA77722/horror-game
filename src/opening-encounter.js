export const RUNNING_DURATION = 7;
export const BRAKE_DURATION = .85;
export const STAND_START = 1.02;
export const STAND_DURATION = 1.28;
export const GRANNY_RUN_START = 1.65;
export const GRANNY_RUN_END = 5.85;

const clamp = (value,min=0,max=1) => Math.max(min,Math.min(max,value));
const lerp = (a,b,t) => a+(b-a)*t;
const smooth = (start,end,t) => { const p=clamp((t-start)/(end-start));return p*p*(3-2*p); };
const ease = (start,end,t) => { const p=clamp((t-start)/(end-start));return p*p*p*(p*(p*6-15)+10); };
const angle = (a,b,t) => a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;

export function standingPosition(seat,index=0) {
  return {x:seat.x>=0?.13:-.13,y:2.07,z:-.58+Math.floor(index/2)*.52};
}

export function grannyFrame(elapsed,busZ=-10) {
  const t=Math.max(0,elapsed),run=smooth(GRANNY_RUN_START,GRANNY_RUN_END,t);
  const stride=t>GRANNY_RUN_START&&t<GRANNY_RUN_END?Math.min(1,(t-GRANNY_RUN_START)/.32,(GRANNY_RUN_END-t)/.40):0;
  const gait=Math.min(t,GRANNY_RUN_END)*13,baseX=1.60-.94*run;
  return {x:baseX+Math.sin(gait*.5)*.065*stride,y:.015+Math.abs(Math.sin(gait))*.065*stride,z:busZ-13.2+8.5*run,yaw:run===1?0:-.18*(1-run),run,stride,gait,lean:.17*stride,lookX:baseX};
}

export function runningFrame(elapsed,seat={x:-.88,y:1.48,z:.25},index=0,motion=true) {
  const t=clamp(elapsed,0,RUNNING_DURATION),brake=clamp(t/BRAKE_DURATION),busZ=-10-2.8*(1-(1-brake)**2.4);
  const stand=ease(STAND_START,STAND_START+STAND_DURATION,t),rise=ease(STAND_START,STAND_START+.64,t),aisle=ease(STAND_START+.08,STAND_START+.82,t),step=ease(STAND_START+.48,STAND_START+1.22,t),destination=standingPosition(seat,index);
  const x=lerp(seat.x,destination.x,aisle),z=seat.z+busZ+lerp(0,destination.z-seat.z,step),y=lerp(seat.y,destination.y,rise);
  const impact=motion&&t<1.65?Math.sin(t*17)*Math.exp(-t*4.8):0,stepBob=motion?Math.sin(step*Math.PI*2)*.022*Math.sin(Math.PI*step):0;
  const woman=grannyFrame(t,busZ),look=ease(1.35,2.65,t),distance=Math.hypot(woman.lookX-x,woman.z-z),targetYaw=Math.atan2(-(woman.lookX-x),-(woman.z-z)),targetPitch=Math.atan2(1.80-y,distance);
  const yaw=angle(0,targetYaw,look),pitch=lerp(0,targetPitch,look)-(motion?impact*.065:0),roll=motion?impact*.032+(step>0&&step<1?Math.sin(t*7)*.009*Math.sin(Math.PI*step):0):0;
  return {camera:{x,y:y-impact*.055+stepBob,z,yaw,pitch,roll},woman,busZ,stand,standing:stand>=.99,speed:28*(1-brake)**1.4,brake,phase:t<STAND_START?'brake':stand<.99?'stand':woman.run<.12?'look':woman.run<.99?'running':'hold'};
}
