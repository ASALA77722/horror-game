export const BUS_ARRIVAL_DELAY = 7;
export const BUS_ARRIVAL_DURATION = 4;
export const BOARDING_DURATION = 3.6;
export const BOARDING_DISTANCE = 1.35;
export const BUS_DOOR = { x: 1.75, z: -2.65 };

const clamp = (value,min=0,max=1) => Math.max(min,Math.min(max,value));
const wrap = value => Math.atan2(Math.sin(value),Math.cos(value));

function slopes(frames,key) {
  const values=frames.map(frame=>frame[key]),times=frames.map(frame=>frame.t),result=new Array(frames.length).fill(0);
  for(let i=1;i<frames.length-1;i++){
    const before=times[i]-times[i-1],after=times[i+1]-times[i],a=(values[i]-values[i-1])/before,b=(values[i+1]-values[i])/after;
    result[i]=a*b<=0?0:(after*a+before*b)/(before+after);
    const limit=3*Math.min(Math.abs(a),Math.abs(b));if(Math.abs(result[i])>limit)result[i]=Math.sign(result[i])*limit;
  }
  for(const [i,j] of [[0,1],[frames.length-1,frames.length-2]]){
    if(key==='x'||key==='z'){
      const velocity=key==='x'?frames[0].vx:frames[0].vz,delta=values[j]-values[i],secant=delta/(times[j]-times[i]);
      if(i===0&&Number.isFinite(velocity)&&velocity*secant>0)result[i]=Math.sign(secant)*Math.min(Math.abs(velocity)*BOARDING_DURATION,Math.abs(secant)*2);
      else if(i===0)result[i]=secant;
    }
  }
  return result;
}

function interpolate(frames,key,slopes,progress) {
  let index=0;while(index<frames.length-2&&progress>frames[index+1].t)index++;
  const a=frames[index],b=frames[index+1],h=b.t-a.t,t=clamp((progress-a.t)/h),t2=t*t,t3=t2*t;
  return (2*t3-3*t2+1)*a[key]+(t3-2*t2+t)*h*slopes[index]+(-2*t3+3*t2)*b[key]+(t3-t2)*h*slopes[index+1];
}

export function distanceToBusDoor(player,door=BUS_DOOR) {
  if(!player)return Infinity;
  return Math.hypot(player.x-door.x,player.z-door.z);
}

export function nearBusDoor(player,door=BUS_DOOR) {
  return !!player&&player.x>=door.x-.45&&Math.abs(player.z-door.z)<=1.1&&distanceToBusDoor(player,door)<=BOARDING_DISTANCE;
}

export function boardingFrame(elapsed,start,seat,motion=true,door=BUS_DOOR) {
  const progress=clamp(elapsed/BOARDING_DURATION),right=seat.x>=0,startYaw=start.yaw??0;
  const offset=Math.round((startYaw-Math.PI/2)/(Math.PI*2))*Math.PI*2;
  const frames=[
    {t:0,x:start.x,y:start.y??1.65,z:start.z,yaw:startYaw,pitch:start.pitch??0,vx:start.vx,vz:start.vz},
    ...(Math.hypot(start.x-door.x,start.z-door.z)>.30?[{t:.22,x:door.x,y:1.65,z:door.z,yaw:Math.PI/2+offset,pitch:-.04}]:[]),
    {t:.42,x:1.10,y:1.92,z:door.z,yaw:Math.PI/2+offset,pitch:-.10},
    {t:.60,x:.28,y:2.07,z:door.z+.65,yaw:2.10+offset,pitch:-.06},
    {t:.76,x:0,y:2.07,z:seat.z-.45,yaw:(right?3.75:2.24)+offset,pitch:0},
    {t:.90,x:seat.x*.65,y:1.75,z:seat.z-.10,yaw:(right?5.40:.95)+offset,pitch:0},
    {t:1,x:seat.x,y:seat.y,z:seat.z,yaw:(right?Math.PI*2:0)+offset,pitch:0},
  ];
  const keys=['x','y','z','yaw','pitch'],derivatives=Object.fromEntries(keys.map(key=>[key,slopes(frames,key)]));
  const value=key=>interpolate(frames,key,derivatives[key],progress);
  const bob=motion&&progress<1?Math.sin(elapsed*10)*.014*Math.sin(Math.PI*progress):0;
  const yaw=progress===0?startYaw:progress===1?0:wrap(value('yaw'));
  return {x:value('x'),y:value('y')+bob,z:value('z'),yaw,pitch:value('pitch'),roll:motion&&progress<1?Math.sin(elapsed*7)*.009*Math.sin(Math.PI*progress):0,progress,complete:progress>=1};
}
