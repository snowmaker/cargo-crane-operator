// Phone jobs share the ship, cargo identities, fixed-step motors, wind,
// rolling deck, side faces, landing speeds and twistlocks with the cab.
import {rounds,inbound,outbound,openCover,closeCover,TZ,TH,DR} from './rounds.js';
import {simulation,DT} from './simulation.js';
import {constrain} from './contact.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const jobs=[
  ['Slack water','Dawn', [inbound(1,0),inbound(-2,2)], .143],
  ['The westerly','Afternoon', [outbound(1,-3),outbound(0,2)], .119],
  ['Open the hatch','Below deck', [openCover(),inbound(0,1,'hold'),closeCover()], .108],
  ['Out of gauge','Golden hour', [outbound(1,0)], .094],
  ['Fog shift','Midnight', [inbound(-4,0),inbound(2,2)], .084]
];
export const touchJobs=jobs.map(([name,watch,moves,band],i)=>({
  ...rounds[i],name,watch,moves,band,touch:true,brief:'',
  // The near edge of the mobile cross-section runs just past the rear
  // axles. All phone manifests fit in three lanes, so bring every incoming
  // truck to its stop before the opening cue. Departures still run live.
  setup(r,kit){rounds[i].setup(r,{...kit,trucks:loads=>kit.trucks(loads)})},
  // Each lane is used once per short job. Pull far enough ahead for the
  // back of the box to clear the hook and wait at the dispatch line.
  truckStop:9,
  // Each track represents the actual reach of this job, plus a margin at
  // either end so the far stations are as easy to hit as the near ones.
  rail:i===2?[-6,46]:[-14,33]
}));
const brakeHeight=5.6;
const speed=(distance,accel,limit)=>Math.sign(distance)*
  Math.min(limit,Math.sqrt(Math.abs(distance)*1.91*accel),Math.abs(distance)*4);
export const brakeCenter=.735;

export function touchDrive(onEvent=()=>{}){
  const axes={u:0,h:0,fine:false};
  const sim=simulation({drive:axes,emit:onEvent});
  let phase,aim,latched,seconds,elapsed,balance,brake,receipts,exit,cruise,selected,notice;
  const event=name=>onEvent(name,sim.state);
  const setPhase=next=>{phase=next;elapsed=0};
  const frac=x=>clamp((x-selected.rail[0])/(selected.rail[1]-selected.rail[0]),0,1);
  const metres=f=>selected.rail[0]+clamp(f,0,1)*(selected.rail[1]-selected.rail[0]);
  const progress=t=>clamp(1-t.dz/brakeHeight,0,1);

  function reset(job=0){
    selected=touchJobs[job];
    sim.restart(selected);
    sim.assist=true;
    seconds=balance=0;receipts=[];brake=null;notice=null;
    axes.u=axes.h=0;
    const r=sim.state,p=sim.telemetry().target;
    // The previous operator has already put the head on the first load.
    // Subsequent pickups must be brought in by the player's thumb.
    // Desktop port/starboard calls assume a free-trolley cab. Here the
    // bearing marker and snap track give the approach direction.
    r.spot=null;
    r.xt=aim=p.x;r.L=TZ-p.z-.3;
    latched=true;exit=cruise=p.z;setPhase('lock');
  }
  function transit(){
    const r=sim.state,t=sim.telemetry();
    aim=r.xt;latched=false;exit=aim;brake=null;
    const tallest=10.2-DR+TH*Math.max(...Object.values(r.deck).map(a=>a.length));
    cruise=Math.max(tallest+1.32,t.target.z+(t.o?brakeHeight+.35:1.8));
    setPhase('move');
  }
  // Track coordinates are absolute. A finger can be lifted without losing a
  // command. A second drag can correct its position until descent is armed.
  function steer(x,snap=0){
    if(phase!=='move'&&phase!=='lower')return false;
    const goal=sim.telemetry().target.x;
    const before=latched;
    latched=Math.abs(goal-x)<=Math.max(.6,snap);
    aim=latched?goal:metres(frac(x));
    if(!latched&&before&&sim.telemetry().bottom<cruise-.19)exit=sim.state.xt;
    if(!latched&&phase==='lower')setPhase('move');
    if(!before&&latched)event('aim');
    return true;
  }
  function act(){
    if(phase==='lock'){
      if(!sim.telemetry().ready)return false;
      sim.space();notice=null;transit();
    }else if(phase==='lower'){
      setPhase('brake');event('lower');
    }else if(phase==='brake'){
      const t=sim.telemetry(),where=progress(t);
      const error=Math.abs(where-brakeCenter);
      const green=error<=selected.band;
      const timing=green?'green':where<brakeCenter?'early':'late';
      const points=green?Math.round(100-10*error/selected.band):
        Math.round(78-50*clamp((error-selected.band)/.49,0,1));
      const yacht=t.o.type==='yacht';
      // A real braking command. Dropping the lever in the band eases the
      // hoist to a crawl. A late application can still produce a hard hit.
      const down=green?(yacht?.276:.425)+error*.54:
        timing==='early'?(yacht?.355:.81):(yacht?.71:1.22);
      brake={timing,where,points,down};setPhase('settle');event('brake');
    }else return false;
    return true;
  }
  function land(){
    const r=sim.state;
    const hit=r.touchdown;
    const {timing='miss',points=0,where=1}=brake||{};
    const award=hit.hard?Math.min(20,points):points;
    const mark=hit.hard?'Hard landing':timing==='green'?'Soft landing':timing==='early'?'Early brake':'Late brake';
    notice={timing,where,points:award,mark,hard:hit.hard,speed:hit.speed,offset:hit.offset,
      object:r.carry.type,weight:r.carry.wt,at:seconds};
    receipts.push(notice);
    setPhase('land');axes.u=axes.h=0;
  }

  // A light horizontal alignment force in the last metre of travel keeps
  // the thumb target generous. Never change the altitude or the contact
  // state. Swing while travelling is the assisted pendulum from the cab.
  function guide(t,dt){
    const r=sim.state;
    if(r.landed||!latched||Math.abs(r.xt-t.target.x)>.84||Math.abs(r.v)>1.18)return;
    const eased=1-Math.exp(-dt*4.3);
    const tx=t.h.x-t.dx*eased;
    const v=clamp(-t.dx*3.1,-1.7,1.7);
    constrain(r,tx,t.bottom,v);
  }
  function drive(dt){
    const r=sim.state,t=sim.telemetry(),limit=t.o?1.6:2.5;
    const destination=latched?t.target.x:aim;
    const receive=latched&&Math.abs(r.xt-destination)<.1&&Math.abs(r.v)<.24&&Math.abs(t.dx)<.25;
    // Only the initial lift and a diverted approach require vertical
    // clearance. Keep the ropes straight in the guide rails.
    if(exit!=null&&t.bottom>=cruise-.17)exit=null;
    let height=cruise;
    if(phase==='move'&&exit===null&&receive)height=t.target.z+(t.o?brakeHeight:0);
    if(phase==='lower')height=t.target.z+brakeHeight;
    const rolling=phase==='brake'||phase==='settle';
    axes.u=speed((exit??destination)-r.xt,1,4)/4;
    axes.h=rolling?(brake?.down??1.6)/limit:speed(t.bottom-height,3,limit)/limit;
    // Set the head gently on a rocking box. Overshoot is absorbed by
    // contact, with the same low-speed interlock as the desktop game.
    if(!t.o&&receive&&exit===null&&t.dz<.12)axes.h=.058;
    sim.step(dt);
    const after=sim.telemetry();
    const bandStart=brakeCenter-selected.band;
    if(phase==='brake'&&progress(t)<bandStart&&progress(after)>=bandStart)event('cushion');
    guide(after,dt);
    if(rolling&&r.landed){land();return}
    if(phase==='move'&&exit===null&&receive){
      const seat=sim.telemetry();
      if(t.o&&Math.abs(seat.dz-brakeHeight)<.07&&Math.abs(r.Lv)<.16){
        setPhase('lower');event('over');
      }else if(!t.o&&seat.ready){
        axes.u=axes.h=r.Lv=r.v=0;setPhase('lock');event('over');
      }
    }
  }
  // Time dilation is local to this watch. In the final five metres the
  // lever moves in near real time. The green band lasts about one second
  // on the opening job. No frame-rate dependent integration.
  function advance(dt){
    if(phase==='result'||!Number.isFinite(dt)||dt<=0)return;
    balance+=dt;
    while(balance>=DT-1e-10&&phase!=='result'){
      const ticks=phase==='brake'?1:phase==='settle'?2:phase==='lower'?1:3;
      const step=DT;
      balance-=step;seconds+=step;elapsed+=step;
      if(phase==='land'){
        if(elapsed>1.16){
          sim.space();
          if(sim.state.done)setPhase('result');
          else transit();
        }
      }else if(phase!=='lock'){
        // Maintain a fixed wall-time clock even when the browser changes
        // refresh rate or the user rotates the phone between commands.
        drive(step*ticks);
      }
    }
  }
  function status(t=sim.telemetry()){
    const r=sim.state;
    const goal=t.target?.x??r.xt;
    const value=latched?goal:aim;
    const over=phase==='move'&&latched;
    const total=receipts.reduce((s,m)=>s+m.points,0);
    return {phase,seconds,elapsed,latched,aim:value,slider:frac(value),station:frac(r.xt),
      target:frac(goal),reel:brake?.where??progress(t),brake,receipts,notice,job:selected,
      active:phase==='move'||phase==='lower',queued:over,hoisting:exit!=null&&phase==='move',
      stars:receipts.length?1+Number(receipts.every(m=>!m.hard))+Number(receipts.every(m=>m.timing==='green')):0,total};
  }
  reset();
  return {sim,reset,steer,act,advance,status,metres,frac};
}
