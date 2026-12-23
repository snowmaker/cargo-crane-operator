// Scene framing, simulation steps, contact envelopes and HUD pixel sizes
// are independent of the internal resolution and lighting update cadence.
export const profiles=Object.freeze({
  high:   {pixelRatio:1.6,maxPixels:5_200_000,shadow:2048,shadowHz:90,mirror:640,refresh:.34},
  medium: {pixelRatio:1.1,maxPixels:1_850_000,shadow:1536,shadowHz:35,mirror:512,refresh:.42},
  low:    {pixelRatio:.8,maxPixels:920_000,shadow:1024,shadowHz:22,mirror:384,refresh:.53}
});
const slot='oakland.quality.v1';
export function classify(samples){
  const sorted=samples.slice().sort((a,b)=>a-b);
  const median=sorted[Math.floor(sorted.length/2)];
  const upper=sorted[Math.floor(sorted.length*.75)];
  return median<=19.6&&upper<=23?'high':median<=30&&upper<=42?'medium':'low';
}
export function graphics(stage,manual,markDirty){
  const select=document.getElementById('quality'),status=document.getElementById('qualityStatus');
  const param=new URLSearchParams(location.search).get('quality');
  let choice=param;
  if(!choice)try{choice=localStorage.getItem(slot)}catch{}
  if(!Object.hasOwn(profiles,choice))choice='auto';
  let live='high',automatic=null,warm=0,last=0;
  const samples=[];
  const title=s=>s[0].toUpperCase()+s.slice(1);
  const probe=()=>choice==='auto'&&!automatic&&!manual;
  function render(){
    const target=choice==='auto'?(automatic||'high'):choice;
    select.value=choice;
    if(target!==live){live=target;stage.setQuality(profiles[live]);markDirty()}
    status.textContent=probe()?'Checking frame time…':title(live)+' detail'+(choice==='auto'?' · automatic':' · manual');
  }
  function set(name){
    if(name!=='auto'&&!Object.hasOwn(profiles,name))throw RangeError('Unknown quality');
    if(name==='auto'){automatic=null;warm=0;last=0;samples.length=0}
    choice=name;
    try{localStorage.setItem(slot,choice)}catch{}
    render();
  }
  // Give the first few scene draws to compilation and texture upload. The
  // probe reuses the normal RAF and never forces a synchronous GPU readback.
  function frame(now,paused){
    if(!probe())return false;
    if(paused){last=0;return false}
    if(last){
      const d=now-last;
      if(++warm>2&&d>0)samples.push(d);
      if(stage.software&&d>70)samples.push(d);
      if(samples.length>=12||(stage.software&&samples.length>=2)){
        automatic=classify(samples);render();
      }
    }
    last=now;return true;
  }
  select.onchange=()=>set(select.value);render();
  return Object.freeze({frame,set,get choice(){return choice},get tier(){return live},
    get measured(){return automatic},get samples(){return samples.slice()},get probing(){return probe()}});
}
