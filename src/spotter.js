import {nightWatch,bankAt} from './visibility.js';

// The signalman is standing on the waterside lashing platform. World x
// increases toward the quay. All ranges are estimates at observation time.
export function newSpotter(D){
  return nightWatch(D)?{seed:D.seed>>>0,leg:-1,look:0,queue:null,last:null,next:0,
    heard:null,calls:0,loss:0,againAt:3+(D.seed%4)}:null;
}
const random=s=>(s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296;
export function instruction(t){
  const x=Math.abs(t.dx),z=t.dz;
  if(t.arriving||t.wide||t.binding)return;
  if(t.ready)return {id:'on'};
  const approach=t.dx*t.speed<0;
  if(x>9||Math.abs(t.speed)>2.5&&x>4)return;
  if(z<.98&&z>.04&&t.vertical>(t.o?.9:1.85)&&x<1.7||
     x<1.24&&Math.abs(t.speed)>1.04&&approach&&z<3)return {id:'stopNow'};
  if(x>.43&&!(x<.8&&approach&&Math.abs(t.speed)>.38)){
    const id=t.dx>0?'toward':'away';
    const metres=x>3.64?0:Math.max(1,Math.round(x));
    return {id:id+(metres||''),metres,dir:t.dx>0?-1:1};
  }
  if(Math.abs(t.speed)>.34||x>.29||z<.06)return {id:'holdIt'};
  if(z>3.55)return {id:'downSlow'};
  if(z<.75)return {id:'easyDown'};
  const metres=Math.round(Math.min(z,3));
  return {id:'down'+metres,metres};
}

// Positions are sampled only at radio cadence. A call may be slightly
// late. Cancel it if the cargo changed or the instruction reversed.
export function spotterTick(r,telemetry,emit,rate){
  const s=r.spot;
  if(!s||!r.started||r.done||r.t<s.look)return;
  const now=r.t,leg=2*r.mi+Number(!!r.carry);
  if(leg!==s.leg){
    s.queue=null;s.heard=null;s.last=null;s.leg=leg;s.next=now+(leg?1.65:0);
  }
  s.look=now+.09;
  if(s.queue){
    if(now<s.queue.send)return;
    const q=s.queue,t=telemetry();
    s.queue=null;
    if((q.dir&&t.dx*q.dir>.13)||(t.ready&&q.id!=='on')||
       (q.id==='on'&&!t.ready)||(q.id.startsWith('down')&&t.dz<.23))return;
    if(r.swing.tier===2||r.binding)return;
    if(q.id!=='on'&&q.id!=='stopNow'&&s.calls>=s.againAt&&
        (bankAt(r.D,now)>.47||Math.abs(t.wind)>.55)){
      q.id='again';delete q.dir;delete q.metres;
      s.loss++;s.againAt=s.calls+10+Math.floor(random(s)*7);
    }
    s.calls++;
    s.heard={...q,at:now};s.last=q.id;
    s.next=now+rate*(q.dir&&q.metres?1.53:q.id==='again'?.85:1.04);
    emit('signal',r);
    return;
  }
  const t=telemetry(),call=instruction(t);
  if(!call||r.landed||r.swing.tier===2)return;
  if(call.id===s.last&&now-s.heard.at<(call.id==='on'?60:5.25))return;
  if(now<s.next&&call.id!=='stopNow'&&call.id!=='on')return;
  s.queue={...call,observed:now,send:now+rate*(.60+random(s)*.337)};
}
