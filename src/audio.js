import {bankAt} from './mist.js';
import {breeze,forecast} from './weather.js';
import {soundstage} from './synth.js';
import {resources} from './resources.js';
const {takes}=resources;

// The compressed takes are bundled. Decode at most once per take and only
// after an operator gesture. No network or speech engine is used in play.
function library(ctx){
  const decoded=new Map();
  return async(id,i=0)=>{
    const token=id+'_'+i;
    if(!decoded.has(token)){
      const bytes=Uint8Array.from(atob(takes[id][i][1]),c=>c.charCodeAt(0));
      decoded.set(token,ctx.decodeAudioData(bytes.buffer));
    }
    return decoded.get(token);
  };
}
// Advance variants where interchangeable. Calls naming a cargo or a lane
// must agree with the actual job, including shuffled daily manifests.
export function takeIndex(id,r,count){
  const set=takes[id];
  let i=count%set.length;
  if(id==='alarm'&&r.carry?.type!=='box')i=count%2?2:0;
  if(id==='pins')i=1+(count%2);
  if(id==='daily'&&r.D.sky!=='dawn')i=1;
  if(id==='fog'&&r.D.touch)i=0; // No cab monitor in the handheld watch.
  if(id==='arrive')i=r.moves[r.mi].lane;
  if(id==='export'&&r.carry?.cargo!=='Almonds')i=1;
  return i;
}
export function portAudio(){
  const lines=Object.freeze(Object.fromEntries(Object.entries(takes).map(([id,set])=>[id,set[0][0]])));
  const el=id=>document.getElementById(id);
  const volume=el('volume'),mute=el('mute'),cc=el('captions'),subtitle=el('radio');
  const clips=new Map(),counts=Object.create(null);
  let serial=0,active=null,decode,intro=false,nextWind=0,nextBank=28;
  let ctx,mixer,previous=75,captions=true,paused=false,muted=false;
  let expiry=-1,lastStop=-100,speaker,failed=false;
  const level=()=>muted||paused?0:volume.valueAsNumber/100;
  function refresh(){
    el('unmute').hidden=!muted;
    mute.setAttribute('aria-pressed',muted);
    mute.title=muted?'Unmute sound (M)':'Mute sound (M)';
    cc.setAttribute('aria-pressed',captions);
    cc.innerText=captions?'On':'Off';
    if(!captions)subtitle.hidden=true;
    mixer?.volume(level());
  }
  function gesture(){
    if(failed)return;
    try{
      if(!ctx){
        ctx=new AudioContext({latencyHint:'interactive'});
        mixer=soundstage(ctx);decode=library(ctx);
        refresh();
      }
      if((ctx.state==='suspended'||ctx.state==='interrupted')&&!document.hidden)ctx.resume().catch(()=>{});
    }catch{
      // Captions and gameplay remain available on browsers without Web Audio.
      failed=true;mute.disabled=volume.disabled=true;mute.title='No audio device';
    }
  }
  function toggle(){
    gesture();
    if(!muted)previous=volume.valueAsNumber;
    muted=!muted;
    volume.value=muted?0:previous;
    refresh();
  }
  volume.oninput=()=>{
    gesture();muted=volume.valueAsNumber===0;
    if(!muted)previous=volume.valueAsNumber;
    refresh();
  };
  mute.onclick=toggle;
  el('unmute').onclick=()=>{toggle();el('view').focus({preventScroll:true})};
  cc.onclick=()=>{captions=!captions;refresh()};
  addEventListener('keydown',e=>{
    if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.toLowerCase()==='m')toggle();
  });
  refresh();
  function pause(hold){
    if(hold!==paused){paused=hold;refresh()}
    if(!ctx)return;
    if(paused&&ctx.state==='running')ctx.suspend().catch(()=>{});
    else if(!paused&&ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function silence(){
    serial++;
    speaker?.stop();speaker=undefined;
    expiry=-1;subtitle.hidden=true;active=null;
  }
  function radio(id,r,from='Dock crew'){
    const override=clips.get(id),set=takes[id];
    if(!set)return;
    const count=counts[id]??0;
    let i=takeIndex(id,r,count);
    if(override)i=0;
    counts[id]=count+1;
    const text=set[i][0];
    silence();
    const playing=serial;
    active={id,text,from,t:r.t,move:Math.min(r.mi+1,r.moves.length),take:i};
    expiry=r.t+4.5;
    subtitle.querySelector('b').textContent=from;
    el('words').textContent=text;
    subtitle.hidden=!captions;
    window.dispatchEvent(new CustomEvent('dock-radio',{detail:{...active}}));
    if(!mixer)return;
    function start(clip){
      if(serial!==playing)return;
      speaker=mixer.squelch(ctx.currentTime,clip);
      expiry=r.t+Math.max(3.5,(clip?.duration||0)*1.5+.61);
      if(clip)window.dispatchEvent(new CustomEvent('dock-play',{detail:{...active,duration:clip.duration}}));
    }
    if(override)start(override);
    else decode(id,i).then(start,()=>start(null));
  }
  function event(type,r){
    if(type==='reset'){
      silence();lastStop=-100;nextWind=0;nextBank=28;intro=false;
      return;
    }
    if(type==='signal'){
      const id=r.spot.heard.id;
      // A stale bearing must never cut off a danger call or the short
      // orientation message. Send an urgent stop straight through.
      if(id!=='stopNow'&&active&&(['alarm','hard','heavy','stop','scrape','side','bind'].includes(active.id))&&
          r.t-active.t<(active.id==='side'?4.1:2.6))return;
      return radio(id,r,'Signalman');
    }
    mixer?.hit(type);
    if(type==='watch'||type==='alarm')return radio(type,r,'Foreman');
    const m=r.moves[r.mi],cargo=r.carry;
    if(type==='lock'){
      if(active?.from==='Signalman')silence();
      if(cargo.type==='cover')radio(m.goal.k==='quay'?'cover':'replace',r);
      else if(cargo.type==='yacht')radio('yacht',r);
      else if(m.source==='hold'&&r.mi===1)radio('hold',r);
      else if(r.mi===r.moves.length-1)radio('final',r);
      else if(r.mi===0)radio(m.goal.k==='deck'?'export':'clear',r);
    }
    if(type==='land'&&r.touchdown.wide)return radio('stop',r);
    if(type==='land'){
      const pins=r.touchdown.grade===2;
      radio(cargo.type==='yacht'?'yachtDown':cargo.type==='cover'?(m.goal.k==='quay'?'quay':'closed'):
        pins?'pins':m.goal.k==='deck'?'cones':'seated',r);
    }
    if(type==='hard')radio(m.goal.k==='truck'?'hard':'heavy',r);
    if(type==='bind')radio('bind',r);
    if(type==='clang'&&r.t-lastStop>4.25){lastStop=r.t;radio(r.contact?.wall?'scrape':'stop',r)}
    if(type==='arrival'&&!r.swing.tier)radio('arrive',r);
    if(type==='done')subtitle.hidden=true;
  }
  function tick(r){
    if(expiry>=0&&r.t>expiry){expiry=-1;subtitle.hidden=true;active=null}
    if(paused)return;
    if(r.started&&!r.done&&!intro){
      intro=true;
      if(!active&&(!r.spot||r.t<4)){
        if(r.spot)radio('side',r,'Signalman');
        else if(r.D.daily)radio('daily',r);
        else if(r.D.fog)radio('fog',r);
      }
    }
    if(r.started&&!r.done&&!r.swing.tier&&r.D.wind>=.55&&!r.landed&&r.t>=nextWind&&!active&&r.t-lastStop>5){
      if(forecast(r.D,r.t)==='Gust soon'){radio('wind',r);nextWind=r.t+16}
    }
    // Let a later incoming bank prompt a short second reminder if the
    // radio is clear. Contact, safety and job calls have priority.
    if(!r.spot&&r.started&&!r.done&&!r.landed&&r.t>=nextBank&&bankAt(r.D,r.t)>.22&&!active){
      radio('fog',r);nextBank=r.t+58;
    }
    mixer?.update(r,breeze(r.D,r.t)*(1-.82*r.shelter));
  }
  window.__radio=Object.freeze({
    lines,get active(){return active&&{...active}},
    async checkTakes(){
      if(!ctx)throw new Error('Enable sound with a user gesture first');
      const out=[];
      for(const [id,group] of Object.entries(takes))for(let i=0;i<group.length;i++){
        const b=await decode(id,i);let power=0,peak=0;
        for(const v of b.getChannelData(0)){power+=v*v;peak=Math.max(peak,Math.abs(v))}
        out.push({id,i,seconds:b.duration,channels:b.numberOfChannels,peak,rms:Math.sqrt(power/b.length)});
      }
      return out;
    },
    get context(){return ctx},get muted(){return muted},
    setClip(id,buffer){
      if(!Object.hasOwn(lines,id))throw new RangeError('Unknown dock line '+id);
      if(buffer==null){clips.delete(id);return}
      if(!(buffer instanceof AudioBuffer))throw new TypeError('Expected a decoded AudioBuffer');
      clips.set(id,buffer);
    }
  });
  // Leave the machinery idle during departure. The wash, gusts, horn
  // and gulls still use the same mixer, device, volume and mute switch.
  const underway={v:0,Lv:0,phiv:0,done:false,D:{fog:0}};
  return {event,gesture,pause,tick,radio,silence,
    sail(t){mixer?.update(underway,.59+.185*Math.cos(t*.58))},
    get text(){return active?.text||''},get captions(){return captions}};

}
