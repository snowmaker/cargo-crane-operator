import {touchDrive,touchJobs,brakeCenter} from './touch-drive.js';
import {touchView,phoneTier} from './touch-view.js';
import {lettering} from './title.js';
import {windReading} from './breeze.js';

const icons={
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.4M3 12h.4M3 18h.4"/>',
  pause:'<path fill="currentColor" d="M6 5h3v14H6zM15 5h3v14h-3z"/>',
  play:'<path fill="currentColor" d="M6 4v16l13-8z"/>',
  star:'<path d="M12 1.7 15.2 8l7 1-5 4.95 1.2 7-6.4-3.3L5.6 21l1.21-7L1.7 9l7.1-1Z"/>',
  again:'<path d="M4 10a8.3 8.3 0 1 1 1.3 7M4 4v6h6"/>',
  home:'<path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8c2.5 2 2.5 6 0 8M19 5c4 4 4 10 0 14"/>',
  silent:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
  small:'<path d="M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  radio:'<path d="M3 10v4m4-8v12m5-16v20m5-15v10m4-7v4"/>',
  rise:'<path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M2 10l1.5 1.5m17 0L22 10M12 8V2m-3 3 3-3 3 3"/>',
  sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v2M1 12h2M12 21v2m9-11h2M4 4l1.6 1.6M20 4l-1.6 1.6M4 20l1.6-1.6m12.8 0L20 20"/>',
  cover:'<path d="M2 7h20v4H2zM5 14v7m14-7v7M8 17h8M9 4h6"/>',
  boat:'<path d="m2 12 10-3 10 3-4 7H6zM6 11V6h12v5M12 9v10M12 6V3"/>',
  fog:'<path d="M5 11h12a4 4 0 1 0 0-8 4 4 0 0 0-3 1.3M3 7h6M2 16h19M6 21h10"/>',
  weight:'<circle cx="12" cy="6.1" r="3.1"/><path d="M6 9h12l3 12H3z"/>',
  wind:'<path d="M2 8h12a3 3 0 1 0-3-3M4 12h15a2.5 2.5 0 1 0-2.5-2.5M2 16h10a2.5 2.5 0 1 1-2.5 2.5"/>',
  lift:'<path d="M12 2v6m-4-3 4-4 4 4M3 13v-3h18v3M4 14h16v7H4zm4 0v7m4-7v7m4-7v7"/>',
  lower:'<path d="M4 2h16v7H4zM8 2v7m4-7v7m4-7v7M12 12v8m-4-4 4 4 4-4M3 22h18"/>',
  brake:'<circle cx="12" cy="12" r="7"/><path d="M4 5c-4 4-4 10 0 14M20 5c4 4 4 10 0 14M12 9v3.8m0 2.45v.1"/>',
  check:'<path d="m3 13 6 6L21 5" stroke-width="3"/>',
  right:'<path d="M3 12h17m-7-7 7 7-7 7"/>'
};
const icon=(name,extra='')=>'<svg class="icon '+extra+'" aria-hidden="true" viewBox="0 0 24 24">'+icons[name]+'</svg>';
const watchArt=['rise','sun','cover','boat','fog'];
const word=(n,w)=>n+' '+w+(n!==1?'s':'');
const storage='oakland.touch.v3';
const $=id=>document.getElementById(id);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function text(id,value){
  const el=$(id);
  if(el.textContent!==value)el.textContent=value;
}
function targetName(t){
  const m=t.m;
  if(!m)return '';
  if(t.o){
    if(m.goal.k==='truck')return 'Lane '+(m.goal.lane+1);
    if(m.goal.k==='quay')return 'Pad';
    return m.row===0?'Hatch':'Row '+Math.abs(m.row);
  }
  if(m.source==='truck')return 'Lane '+(m.lane+1);
  if(m.pick.type==='cover')return 'Cover';
  if(m.source==='hold')return 'Below deck';
  return m.pick.type==='box'?'Box':'Yacht';
}
const busy=new Set(['land','settle']);
export function touchApp(audio){
  const root=$('phone'),bay=$('mobileBay'),canvas=$('mobileView');
  const page=new URLSearchParams(location.search);
  const manual=page.has('manual');
  let stage,screen='home',menu='',job=0,lost=false,startPending=false,ready=false,requested=null;
  let zoomStart,drag,lever,last=0,dirty=false,built,lossTimer,frames=0,sample=0,slow=[],elapsed=0,nowShown='',lastWind='',liftTag='';
  let records=[],painted=0,sincePaint=0,drawnAt=0;
  try{
    const stored=JSON.parse(localStorage.getItem(storage));
    if(Array.isArray(stored))records=stored.slice(0,touchJobs.length).map(r=>
      r&&Number.isInteger(r.stars)&&r.stars>0&&r.stars<=3&&Number.isFinite(r.total)?r:null);
  }catch{}
  const driver=touchDrive((type,r)=>{
    audio.event(type,r);
    if(!manual&&['lock','land','hard','clang','brake','aim','over','cushion'].includes(type)){
      const pulse={lock:18,land:16,hard:[23,42,38],clang:44,brake:12,aim:7,over:9,cushion:17};
      if(navigator.userActivation?.hasBeenActive)navigator.vibrate?.(pulse[type]);
    }
  });
  const {sim}=driver;
  const playing=()=>screen==='play'&&!menu&&!lost&&!document.hidden&&ready;
  const points=()=>records.reduce((n,r)=>n+(r?.stars||0),0);
  const playable=()=>{if(!document.hidden){audio.gesture();updateSound()}};
  function updateSound(){
    for(const b of root.querySelectorAll('.soundTouch')){
      const muted=window.__radio.muted;
      b.innerHTML=icon(muted?'silent':'sound');
      b.setAttribute('aria-pressed',muted);
      b.setAttribute('aria-label',muted?'Unmute sound':'Mute sound');
    }
  }
  function sound(){
    $('mute').click();updateSound();
  }
  function expandButtons(){
    const full=!!document.fullscreenElement;
    for(const b of root.querySelectorAll('.expandTouch')){
      b.hidden=!document.fullscreenEnabled||!document.documentElement.requestFullscreen;
      b.setAttribute('aria-label',full?'Exit fullscreen':'Fullscreen');
      b.innerHTML=icon(full?'small':'full');
    }
  }
  async function expand(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{
      for(const b of root.querySelectorAll('.expandTouch'))b.hidden=true;
    }
    resize();
  }
  function updateHome(){
    const next=touchJobs.findIndex((d,i)=>!records[i]);
    job=next===-1?0:next;
    const d=touchJobs[job];
    $('jobBrief').textContent=d.name+' · '+word(d.moves.length,'lift');
    $('jobBrief').previousElementSibling.innerHTML=icon(watchArt[job]);
    $('startTouch').querySelector('span').textContent=job===0?'Start shift':'Continue';
    $('homeStars').textContent=points()?points()+'/15 ★':'';
  }
  function show(sheet=''){
    menu=sheet;
    for(const id of ['touchMap','touchPause','touchReport'])$(id).hidden=sheet!==id;
    $('touchShade').hidden=!menu;
    $('phoneHome').hidden=screen!=='home';
    $('phoneHome').inert=!!menu||lost;
    $('phoneWatch').hidden=screen==='home'||!!menu;
    root.classList.toggle('resting',screen!=='home'&&!!menu);
    $('phoneWatch').inert=!!menu||lost;
    bay.inert=!!menu||lost||screen!=='play';clearFingers();
    audio.pause(document.hidden||!!menu&&menu!=='touchReport'||lost);
    last=performance.now();dirty=true;drawnAt=sincePaint=0;
  }
  function openJobs(){
    $('jobList').innerHTML=touchJobs.map((d,i)=>{
      const stars=records[i]?.stars||0;
      return `<button data-job="${i+1}"><i>${icon(watchArt[i])}</i><span><b>${d.name}</b><small>${d.watch} · ${word(d.moves.length,'lift')}</small></span><em>${'★'.repeat(stars)}<span>${'☆'.repeat(3-stars)}</span></em></button>`;
    }).join('');
    for(const b of $('jobList').children)b.onclick=()=>start(+b.dataset.job-1);
    show('touchMap');
  }
  function pause(){
    if(screen==='play'&&!menu)show('touchPause');
  }
  function home(){
    screen='home';audio.silence();updateHome();show();
    $('touchBeacon').hidden=true;
    if(window.__radio.context)audio.tick({...sim.state,started:false,v:0,Lv:0,phiv:0});
  }
  function report(s){
    if(screen==='report')return;
    screen='report';
    const before=records[job];
    const best=!before||before.stars<s.stars||before.stars===s.stars&&before.total<s.total;
    if(best){
      records[job]={stars:s.stars,total:s.total};
      try{localStorage.setItem(storage,JSON.stringify(records))}catch{}
    }
    text('reportTag',s.job.name+' · '+s.job.watch);
    $('reportStars').setAttribute('aria-label',s.stars+' out of 3 stars');
    $('reportStars').innerHTML=[1,2,3].map(i=>'<i>'+icon('star',i<=s.stars?'earned':'blank')+'</i>').join('');
    text('reportPoints',s.total+' / '+s.receipts.length*100+' pts'+(best&&before?' · New best':''));
    $('reportTip').hidden=s.stars===3;
    $('receipt').innerHTML=s.receipts.map((r,i)=>{
      const kind={yacht:'Yacht',box:'Box',cover:'Cover'}[r.object];
      return `<div class="${r.hard?'rough':r.timing==='green'?'precise':''}"><div>${r.mark}<small>${i+1} · ${kind}, ${r.weight} t &nbsp; / &nbsp; ${r.speed.toFixed(2)} m/s</small></div><strong>+${r.points}</strong></div>`;
    }).join('');
    const next=touchJobs[job+1];
    $('nextTouch').innerHTML=(next?'Next job':'All jobs')+icon('right');
    $('nextTouch').onclick=()=>next?start(job+1):goToJobs();
    show('touchReport');
  }
  function goToJobs(){home();openJobs()}
  function loading(on){
    const load=$('touchLoad');
    load.classList.add('warm');load.hidden=!on;
    $('phoneHome').inert=on||!!menu;
  }
  function error(){
    lost=true;clearFingers();pause();audio.pause(true);
    $('graphicsLost').hidden=false;
    $('reloadTouch').hidden=false;
    text('lostText','The 3D view needs WebGL 2. Reopen this page in your browser or reload to try again.');
    loading(false);
  }
  function create(){
    if(built)return built;
    built=(async()=>{
      // Let the home plate and its active buttons reach the display before
      // compiling the bay. The menu itself never runs a continuous draw.
      stage=touchView(canvas,sim,()=>{dirty=true});
      if(!stage){error();return false}
      await stage.loaded;
      if(lost)return false;
      stage.frame();draw(0);
      ready=true;return true;
    })();
    return built;
  }
  async function start(i){
    if(startPending||lost)return;
    startPending=true;
    if(!ready){
      loading(true);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      if(!await create()){startPending=false;return}
    }
    job=i;driver.reset(job);
    screen='play';elapsed=0;nowShown=lastWind=liftTag='';
    show();stage.frame();resize();draw(0);loading(false);startPending=false;
    last=performance.now();
  }
  function smartTip(t,s){
    const target=targetName(t);
    const kind={yacht:'yacht',box:'box',cover:'cover'}[t.m?.pick.type];
    const direction=s.target>s.station?'right':'left';
    const place={Hatch:'the hatch',Cover:'the cover',Pad:'the pad','Below deck':'the hold',Box:'the box'}[target]||target;
    switch(s.phase){
      case 'lock':
        if(t.m.source==='hold')return ['Lift from the hold','The guides keep the box straight.','Lock & lift','lift'];
        if(kind==='box'&&t.m.source==='truck')return ['Pick up the '+t.m.pick.cargo.toLowerCase(),'The crane will hoist it clear.','Lock & lift','lift'];
        return [kind==='box'?'Pick up the marked box':kind==='yacht'?'Lift the motor yacht':t.m.source==='quay'?'Replace the cover':'Lift the hatch cover',
          'The crane will hoist it clear.','Lock & lift','lift'];
      case 'move':
        if(!s.latched)return [
          'Move '+direction+' to '+place,
          'Slide the handle or tap the lit stop.'];
        return [s.hoisting?'Hoisting clear':Math.abs(t.dx)>1?'Travelling to '+place:'Lining up',
          s.hoisting?'The load must clear the stacks.':t.o?'Get ready to lower the '+kind+'.':'The spreader will settle on the '+kind+'.'];
      case 'lower':return ['Lower onto '+(t.m.goal.k==='truck'?target:t.m.goal.k==='quay'?'the pad':t.m.goal.k==='cover'?'the rim':kind==='yacht'?'the hatch':'the deck'),
        'Hold and release in green, or tap.','Lower '+kind,'lower'];
      case 'brake':{
        const green=Math.abs(s.reel-brakeCenter)<=s.job.band;
        if(lever!=null&&s.elapsed>=.45)return green?['Release now!','','Release','brake']:['Release in the green band','','Lowering…','lower'];
        return [green?'Brake now!':'Tap Brake in the green band','','Brake','brake'];
      }
      case 'settle':return [s.brake.timing==='green'?'Right on time':s.brake.timing==='early'?'A little early':'A little late','','Braking…','brake'];
      case 'land':return [s.notice.mark,'Touchdown · '+s.notice.speed.toFixed(2)+' m/s','+'+s.notice.points+' pts','check'];
      default:return ['','','',''];
    }
  }
  function drawHUD(s,t){
    const r=sim.state;
    if(r.done){$('touchBeacon').hidden=$('lineGuide').hidden=true;report(s);return}
    if(liftTag!==r.mi){
      liftTag=r.mi;
      text('watchTag','Lift '+(r.mi+1)+' / '+r.moves.length);
      text('watchName',s.job.name);
      $('watchWeight').innerHTML=icon('weight')+t.m.pick.wt+' t';
      $('brakeZone').style.left=(brakeCenter-s.job.band)*100+'%';
      $('brakeZone').style.width=(s.job.band*200)+'%';
    }
    text('watchPoints',String(s.total));
    const breeze=windReading(t.wind);
    const wind=r.D.wind?breeze.label+' '+breeze.speed+' kt':'';
    if(wind!==lastWind||!wind&&$('windTouch').innerHTML){
      lastWind=wind;$('windTouch').innerHTML=wind?icon('wind')+wind:'';
    }
    const [coach,tip,button,glyph]=smartTip(t,s);
    const key=[s.phase,coach].join('/');
    if(key!==nowShown){
      nowShown=key;const gauge=s.phase==='brake'||s.phase==='settle';
      const good=s.phase==='land'&&s.notice.timing==='green';
      const green=s.phase==='brake'&&Math.abs(s.reel-brakeCenter)<=s.job.band;
      $('touchConsole').className=[gauge?'gauge':'',green?'green':'',busy.has(s.phase)?'hold':'',
        good?'good':'',s.phase==='land'&&!good?'miss':'',s.latched?'latched':''].join(' ');
      text('coach',coach);text('nextTip',tip);
      $('touchAct').hidden=s.phase==='move';
      $('touchRail').hidden=s.phase!=='move';
      $('touchAct').setAttribute('aria-disabled',busy.has(s.phase));
      $('touchAct').innerHTML=glyph?icon(glyph)+button:'';
      $('brakeGauge').hidden=!gauge;
    }
    if(s.phase==='move'){
      for(const [id,value] of [['finger',s.slider],['stopMarker',s.target],['truckDot',s.station]]){
        $(id).style.left=(value*100).toFixed(2)+'%';
      }
      $('toGo').style.left=(Math.min(s.slider,s.station)*100)+'%';
      $('toGo').style.width=(Math.abs(s.slider-s.station)*100)+'%';
      $('touchRail').setAttribute('aria-valuenow',Math.round(s.slider*100));
      $('touchRail').setAttribute('aria-valuetext',s.latched?targetName(t):'Moving');
    }
    if(!$('brakeGauge').hidden)$('brakeNeedle').style.left=100*s.reel+'%';
    const cc=audio.text;
    $('touchRadio').hidden=!cc||!audio.captions||s.phase==='brake';
    if(cc&&$('touchRadio').lastElementChild.textContent!==cc)$('touchRadio').lastElementChild.textContent=cc;
    placeTarget(t,s);
  }
  let dims={};
  function placeTarget(t,s){
    const marker=$('touchBeacon'),guide=$('lineGuide');
    const [w,h]=stage.size,point=stage.project(t.target.x,t.target.z);
    const hook=stage.project(t.h.x,t.bottom);
    const outside=point.x<dims.left+38?-1:point.x>w-dims.right-38?1:0;
    marker.hidden=s.phase!=='move'||(s.latched&&Math.abs(t.dx)<3);
    if(!marker.hidden){
      const side=outside<0?'left':outside>0?'right':'center';
      marker.className=(t.o?'carry ':'')+(outside?'side ':'')+side;
      const line=(outside<0?'‹  ':'')+targetName(t)+(outside>0?'  ›':'');
      if(marker.firstElementChild.textContent!==line)marker.firstElementChild.textContent=line;
      const margin=t.m.source==='hold'&&!t.o?61:48;
      const x=clamp(point.x,dims.left+margin,w-dims.right-margin);
      const y=clamp(point.y-(t.o?t.o.h*stage.pixelsPerMetre:0)-36,dims.top+38,h-35);
      marker.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
    }
    guide.hidden=!t.o||Math.abs(t.dx)>1.2||s.phase==='land'||point.y-hook.y<10;
    if(!guide.hidden){
      guide.style.transform='translate('+hook.x+'px,'+hook.y+'px)';
      guide.style.height=point.y-hook.y+'px';
    }
  }
  function draw(dt=0){
    if(!stage||lost)return;
    const t=sim.telemetry(),s=driver.status(t);
    stage.draw(t,s,elapsed,dt);
    if(!manual)stage.finishPaint();
    painted++;
    if(screen==='play')drawHUD(s,t);
    dirty=false;
    const now=performance.now();
    if(!sample)sample=now;
    if(++frames>1&&now-sample>650){window.__fps=Math.round(frames*10000/(now-sample))/10;frames=0;sample=now}
  }
  function resize(){
    drawnAt=0;
    root.style.height=(window.visualViewport?.height||innerHeight)+'px';
    const header=getComputedStyle($('watchHeader'));
    dims={left:parseFloat(header.paddingLeft)||16,right:parseFloat(header.paddingRight)||16,
      top:parseFloat(header.height)||65};
    if(stage&&!lost)stage.resize();
    clearFingers();dirty=true;
  }
  const pointsDown=new Map();
  function clearFingers(){
    pointsDown.clear();zoomStart=null;drag=null;lever=null;
  }
  function moveRail(x){
    const rect=$('travelSlot').getBoundingClientRect();
    if(!rect.width)return;
    const f=clamp((x-rect.left)/rect.width,0,1);
    const centre=driver.status().target;
    driver.steer(driver.metres(Math.abs(centre-f)*rect.width<=25?centre:f));
    dirty=true;
  }
  const distance=()=>{
    const [a,b]=pointsDown.values();return Math.hypot(a.x-b.x,a.y-b.y);
  };
  function nudge(){
    if(!playing())return;
    if(driver.act()){dirty=true;drawHUD(driver.status(),sim.telemetry())}
  }
  function handle(e){
    if(!playing()||e.button>0)return;
    const node=e.currentTarget;
    if(node===$('touchRail')){
      if(drag||driver.status().phase!=='move')return;
      drag={id:e.pointerId,rail:true};moveRail(e.clientX);
    }else{
      pointsDown.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointsDown.size===2){
        zoomStart={z:stage.zoom,length:Math.max(5,distance())};
        drag=null;
      }else if(pointsDown.size===1){
        const t=sim.telemetry();
        // A visible stop maps to its projected position. A stop beyond
        // the edge maps to an easy thumb sweep towards that side.
        const to=t.target.x-t.h.x;
        const room=to>0?stage.size[0]-e.clientX:e.clientX;
        const reach=Math.max(28,Math.min(stage.size[0]*.34,room*.78));
        const scale=Math.min(stage.pixelsPerMetre,reach/Math.max(.5,Math.abs(to)));
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:t.h.x,to,scale,candidate:driver.status().phase};
      }
    }
    node.setPointerCapture(e.pointerId);
    e.preventDefault();
  }
  function moving(e){
    if(!playing())return;
    if(pointsDown.has(e.pointerId))pointsDown.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(zoomStart&&pointsDown.size===2){
      stage.zoom=distance()/zoomStart.length*zoomStart.z;dirty=true;return;
    }
    if(drag?.id!==e.pointerId)return;
    if(drag.rail)return moveRail(e.clientX);
    const dx=e.clientX-drag.x;
    if(!drag.moved&&Math.abs(dx)<6)return;
    drag.moved=true;
    if(drag.candidate==='move'){
      // Keep the commanded stop when a flick passes it. Reversing
      // deliberately still lets the operator divert the trolley.
      const toward=Math.sign(drag.to)*dx;
      const dist=Math.abs(drag.to)*drag.scale;
      if(toward>=Math.max(10,dist-17))driver.steer(drag.base+drag.to);
      else driver.steer(drag.base+dx/drag.scale);
    }
    dirty=true;
  }
  function release(e){
    const tapped=e.type==='pointerup'&&e.pointerId===drag?.id&&!drag.rail&&!drag.moved&&!zoomStart;
    if(tapped&&playing()){
      const t=sim.telemetry(),s=driver.status(t),xy=stage.project(t.h.x,t.bottom);
      if(s.phase===drag.candidate){
        if(s.phase==='move'){
          const p=stage.project(t.target.x,t.target.z);
          const aim=t.h.x+(e.clientX-xy.x)/stage.pixelsPerMetre;
          driver.steer(Math.abs(e.clientX-p.x)<32?t.target.x:aim,.95);
        }else if(s.phase==='brake'||Math.abs(xy.x-e.clientX)<=Math.max(35,stage.pixelsPerMetre*t.m.pick.w*.75))nudge();
      }
    }
    if(drag?.id===e.pointerId)drag=null;
    pointsDown.delete(e.pointerId);
    if(!pointsDown.size)zoomStart=null;
    dirty=true;
  }
  function update(dt){
    elapsed+=dt;driver.advance(dt);audio.tick(sim.state);
  }
  function frame(now){
    const dt=last?(now-last)/1000:0;last=now;
    const live=playing()&&!manual;
    if(live&&dt>0){
      const step=Math.min(dt,.12);
      sincePaint+=step;
      update(step);dirty=true;
    }
    if(screen==='play'&&!lost&&ready&&dirty){
      if(live&&!stage.canPaint()){
        // Keep controls live without waiting on a synchronous pixel read.
        const t=sim.telemetry();drawHUD(driver.status(t),t);
      }else{
        if(live&&drawnAt&&slow.length<24){
          slow.push(now-drawnAt);
          if(slow.length===6&&slow.slice(2).every(ms=>ms>80)||
             slow.length===24&&slow.slice(4).sort((a,b)=>a-b)[10]>36)stage.trim();
        }
        drawnAt=live?now:0;
        draw(clamp(live?sincePaint:dt,.001,.12));sincePaint=0;
      }
    }
    requestAnimationFrame(frame);
  }
  $('watchWordmark').innerHTML=lettering('CARGO SHIP')+lettering('CRANE OPERATOR');
  for(const el of root.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
  for(const el of root.querySelectorAll('.soundTouch'))el.onclick=sound;
  for(const el of root.querySelectorAll('.expandTouch'))el.onclick=expand;
  $('startTouch').onclick=()=>start(job);$('touchJobs').onclick=openJobs;
  $('closeJobs').onclick=home;$('leaveTouch').onclick=home;$('homeTouch').onclick=home;
  $('againTouch').onclick=$('resetTouch').onclick=()=>start(job);
  $('pauseTouch').onclick=pause;$('resumeTouch').onclick=()=>{show();audio.gesture()};
  const leverButton=$('touchAct');
  // Brake on contact so click synthesis, release time and canvas rate do
  // not use up the green interval. A short press on Lower arms tap mode.
  // Holding the same lever instead lets go to brake wherever the thumb is.
  leverButton.onpointerdown=e=>{
    if(!playing()||e.button>0||lever!=null)return;
    const s=driver.status();
    if(s.phase==='lower'){
      lever=e.pointerId;
      leverButton.setPointerCapture(lever);
      nudge();
    }else if(s.phase==='brake'&&s.elapsed>=.16)nudge();
  };
  const releaseLever=e=>{
    if(e.pointerId!==lever)return;
    lever=null;
    const s=driver.status();
    if(e.type==='pointerup'&&s.phase==='brake'&&s.elapsed>=.45)nudge();
    dirty=true;
  };
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])leverButton.addEventListener(ev,releaseLever);
  leverButton.onclick=e=>{
    // Retain ordinary activation for lock, browsers' accessibility actions
    // and switch control. A physical press already reached the brake.
    const s=driver.status();
    if(s.phase==='lock'||!e.detail&&(s.phase==='lower'||s.phase==='brake'&&s.elapsed>=.16))nudge();
  };
  $('touchBeacon').onclick=()=>{
    if(playing()&&driver.status().phase==='move')driver.steer(sim.telemetry().target.x);
    dirty=true;
  };
  for(const el of [$('touchRail'),canvas]){
    el.addEventListener('pointerdown',handle);
    el.addEventListener('pointermove',moving);
    for(const ev of ['pointercancel','pointerup','lostpointercapture'])el.addEventListener(ev,release);
  }
  root.addEventListener('contextmenu',e=>e.preventDefault());
  root.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  root.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
  root.addEventListener('click',playable,{capture:true,once:true});
  root.addEventListener('touchend',playable,{capture:true,once:true,passive:true});
  document.addEventListener('fullscreenchange',()=>{expandButtons();resize()});
  addEventListener('resize',resize);
  window.visualViewport?.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){clearFingers();pause();audio.pause(true)}
    else {last=performance.now();resize();audio.pause(!!menu||lost)}
  });
  addEventListener('pagehide',()=>{pause();audio.pause(true)});
  addEventListener('pageshow',()=>{resize();last=performance.now();audio.pause(!!menu||lost)});
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();lost=true;clearFingers();pause();audio.pause(true);
    $('graphicsLost').hidden=false;
    lossTimer=setTimeout(()=>{$('reloadTouch').hidden=false},6000);
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    clearTimeout(lossTimer);
    requestAnimationFrame(()=>{
      lost=false;ready=true;resize();stage.frame();draw();
      $('graphicsLost').hidden=true;$('reloadTouch').hidden=true;
      if(startPending){startPending=false;loading(false)}
      show(menu);
    });
  });
  $('reloadTouch').onclick=()=>location.reload();
  window.__fps=window.__tris=0;
  window.__quality=Object.freeze({tier:'mobile',get dpr(){return stage?.dpr},profile:phoneTier});
  window.__game={get state(){return sim.state},get screen(){return screen},get manual(){return manual},
    get camera(){return 'working-bay'},get assist(){return true},telemetry:sim.telemetry};
  window.__touch=Object.freeze({
    get ready(){return ready},get screen(){return screen},get modal(){return menu},
    get paused(){return !playing()},get lost(){return lost},
    get framing(){return stage?.framing()},get paintings(){return painted},
    get textures(){return stage?.textures},get zoom(){return stage?.zoom},
    get status(){return driver.status()},get clock(){return elapsed},
    step(seconds){if(manual&&playing()&&Number.isFinite(seconds)&&seconds>=0){update(seconds);draw(seconds)}}
  });
  window.__cams=touchJobs.map((d,i)=>({name:d.sky+'-'+(i+1),job:i}));
  window.__setCam=cam=>{if(manual&&touchJobs[cam?.job])return start(cam.job)};
  expandButtons();updateSound();resize();home();loading(false);
  if(page.has('play'))start(0);
  else requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!built)create()}));
  requestAnimationFrame(frame);
}
