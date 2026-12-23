// Clocked takes for the offline camera. The press and release times here are
// identical to the pilot recordings. No camera has write access to a load.
import {simulation,DT,RATE} from './simulation.js';
import {rounds} from './rounds.js';
import {cues} from './cues.js';
import {sailPose} from './voyage.js';
import {bankAt} from './mist.js';

export const skies=Object.freeze(['dawn','day','gold','night']);
const lerp=(a,b,s)=>a+(b-a)*s;
const lerp3=(a,b,s)=>a.map((v,i)=>lerp(v,b[i],s));
const blend=t=>t*t*(3-2*t);
const slide=(a,b,c,d,t,f,g=f)=>({
  pos:lerp3(a,b,t),look:lerp3(c,d,t),fov:lerp(f,g,t)
});
const takes=[
  // id, duration, shift job, simulated start, lens.
  // Job 0 follows the voyage clock in presentation seconds.
  ['berth',4,1,0,u=>slide([-121,51.6,189],[-101,43.2,191],[-1,16,31],[5,16.58,35],u,43.4,43.1)],
  ['lift',5,1,8.46,'cab'],
  ['floor',4,3,61.06,'floor'],
  ['gust',4,2,85.4,'cab'],
  ['cover',4,3,29.91,(u,t)=>{
    const x=t.h.x;
    return slide([x+14.82,22.5,8.26],[x+13.97,19.53,6.48],[x-.6,13.33,0],[x+.4,14.11,.21],u,40.45,46.22);
  }],
  ['yacht',3,4,8.6,(u,t)=>{
    const x=t.h.x;
    return slide([x+10.1,21.18,10.36],[x+12.36,22.22,7.93],[x-.8,18.29,0],[x+.4,18.45,.22],u,44,38);
  }],
  ['touchdown',4,4,19.35,(u,t)=>{
    const x=t.h.x*.62,y=t.bottom+2.16;
    if(u>=.66){
      const s=(u-.66)/.34;
      return slide([3.264,6.66,5.824],[3.257,6.453,5.782],
        [1.051,6.758,4.46],[1.108,6.562,4.395],s,65,62);
    }
    u/=.66;
    return slide([2.99,12.45,6.03],[3.18,10.74,6.031],[x,y-.51,1.63],[x,y-.36,1.734],blend(u),69,64);
  }],
  ['clang',3,1,22.05,(u,t)=>{
    const y=t.bottom;
    return slide([31.418,7.57,9.7],[30.91,4.77,9.07],[28.36,y+.91,3.69],[28.22,y+.61-.735*blend(Math.max(0,(u-.72)/.28)),4.21],u,66,58);
  }],
  ['fog',5,5,19.46,(u,t)=>slide([27.43,25.75,12.85],[24.77,20.83,10.23],
    [-7.36,17.65,-.58],[t.h.x*.85,16.93,.36],u,53,50)],
  ['tow',6,0,5.94],
  ['island',3,0,13.47],
  ['gate',11,0,19.67]
];
let duration=0;
export const shots=Object.freeze(takes.map(([id,length,job,from,lens])=>{
  const start=duration;duration+=length;
  return Object.freeze({id,start,length,job,from,sky:job?rounds[job-1].sky:'dawn',
    camera:job?typeof lens==='string'?lens:'custom':'passage'});
}));
export const trailerLength=duration;
const buttons={L:'ArrowLeft',R:'ArrowRight',U:'ArrowUp',D:'ArrowDown',F:'Shift'};
const presses=s=>Object.keys(buttons).filter(letter=>s.includes(letter)).map(letter=>buttons[letter]);

function track(job,miss){
  const legs=cues[job-1].slice();
  // A second take on the lane-three approach omits the fine trim, hits
  // the chassis lock and immediately picks the load back up.
  if(miss)legs[1]=[[9,'U'],[172,'RU'],[183,'R'],[35,'RD'],[493,'D'],[140,'U']];
  let tick=0;
  const actions=[];
  for(const [i,leg] of legs.entries()){
    for(const [n,word] of leg){
      actions.push([tick,presses(word)]);
      tick+=n*4;
    }
    actions.push([tick,[]]);
    // Hold the final touchdown on camera. Never commit a synthetic score.
    if(i+1<legs.length)actions.push([tick,['Space']],[tick,[]]);
  }
  return actions;
}

// A second input consumer prevents seeks from touching the live keys, best
// runs, audio requests or game clock. Sequential frames cost only the ticks
// since the previous frame. Reverse seeks rebuild from the nearest take.
export function director(){
  let engine,cut,sky,commands,at,index,events,motion;
  // Replay cosmetic inertia from the same input history at 90 Hz. Each
  // update lands on an absolute fourth tick even across arbitrary seeks.
  // A single frame requested in isolation therefore has the same liquid
  // surface, levers, pine charm, flippers and lock pins as a complete take.
  const h=4*DT/RATE,lever=1-Math.exp(-17*h),lock=1-Math.exp(-13*h);
  function advance(to){
    const m=motion;
    while(at<to){
      const next=Math.min(to,at+4-at%4);
      engine.step((next-at)*DT);at=next;
      if(at%4)continue;
      const v=engine.state.v,a=Math.max(-1.5,Math.min(1.5,(v-m.v)/h));
      m.v=v;
      const time=at*DT/RATE;
      m.yaw+=h*((.046+.008*Math.sin(time*1.13)-m.pine)*41-3.69*m.yaw-1.427*a);
      m.pine+=h*m.yaw;
      m.ripple+=h*(-249*m.tilt-5.25*m.ripple-10.3*a);
      m.tilt+=h*m.ripple;
      const axes=engine.axes(),t=engine.telemetry();
      m.lateral+=lever*(axes.u-m.lateral);m.hoist+=lever*(axes.h-m.hoist);
      m.fine+=lever*(Number(axes.fine)-m.fine);
      const near=t.aligned&&Math.abs(t.dz)<2.6;
      m.fold+=lock*((near&&!t.o?0:1)-m.fold);m.twist+=lock*(Number(!!t.o)-m.twist);
    }
  }
  function begin(shot,preset){
    at=index=0;cut=shot;sky=preset;
    motion={v:0,pine:.051,yaw:0,tilt:0,ripple:0,lateral:0,hoist:0,fine:0,fold:1,twist:0};
    events=[];
    commands=track(shot.job,shot.id==='clang');
    let seed=76091;
    engine=simulation({
      random:()=>((seed=seed*16807%2147483647)/2147483647),
      emit:(kind,r)=>{
        if(kind!=='reset')events.push({kind,tick:Math.round(r.t/DT)});
      }
    });
    const D=rounds[shot.job-1];
    engine.restart({...D,sky,fog:sky===D.sky?D.fog:sky==='night'?.69:0});
  }
  function pose(seconds,override){
    if(!Number.isFinite(seconds)||seconds<0||seconds>duration)throw RangeError('Outside trailer');
    const i=shots.findIndex(s=>seconds<s.start+s.length);
    const j=i<0?shots.length-1:i,shot=shots[j];
    const local=seconds-shot.start,u=local/shot.length;
    const preset=override??shot.sky;
    if(!skies.includes(preset))throw RangeError('Unknown sky');
    const info={id:shot.id,seconds,local,sky:preset,job:shot.job,mode:shot.camera};
    if(!shot.job){
      if(preset!=='dawn')throw RangeError('The departure has its own rising sun');
      const time=shot.from+local;
      const {cut,pos,look,fov}=sailPose(time);
      return {time,info:{...info,cut:cut.id,camera:{pos,look,fov}}};
    }
    const tick=Math.round((shot.from+local*RATE)/DT);
    if(cut!==shot||sky!==preset||tick<at)begin(shot,preset);
    for(;index<commands.length&&commands[index][0]<=tick;index++){
      const [to,keys]=commands[index];
      advance(to);
      if(keys[0]==='Space'&&!engine.telemetry().ready)throw Error('Pilot missed lock at '+at);
      engine.setKeys(keys);
    }
    advance(tick);
    const r=engine.state,t=engine.telemetry();
    t.animation={...motion};t.bank=bankAt(r.D,r.t);
    const lens=takes[j][4];
    const camera=typeof lens==='string'?null:lens(u,t);
    const time=shot.from/RATE+local;
    return {time,t,engine,info:{...info,camera,tick,events:events.slice(),carry:r.carry?.type||null,
      landed:r.landed,hard:r.hard,bumps:r.bumps,hook:[t.h.x,t.h.z],bottom:t.bottom,wind:t.wind,
      phi:r.phi,down:r.Lv,offset:t.dx,speed:r.touchdown?.speed}};
  }
  return {pose};
}

export function trailer(render,exit,ready){
  const reel=director();
  const at=(seconds,sky)=>render(reel.pose(seconds,sky));
  return Object.freeze({
    shots,skies,duration,ready,at,exit,
    seek(id,t=0,sky){
      const shot=shots.find(s=>s.id===id);
      if(!shot||!Number.isFinite(t)||t<0||t>=shot.length)throw RangeError('Outside requested take');
      return at(shot.start+t,sky);
    },
    frame(n,fps=24,sky){
      if(!Number.isInteger(n)||n<0||!Number.isInteger(fps)||fps<1||n>=fps*duration)
        throw RangeError('Invalid trailer frame');
      return at(n/fps,sky);
    }
  });
}
