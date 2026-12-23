import {trailer} from './trailer.js';
import {filmLength} from './voyage.js';
import {endCredits} from './film.js';
import {bankAt} from './mist.js';
import {titleView,berthCamera} from './title.js';
import {titleImage} from './hero.js';
import {dailyShip} from './daily.js';
import {dailyLog,dailyBoard} from './daily-log.js';
import {rounds} from './rounds.js';
import {shiftBook,shiftMap} from './shift.js';
import {graphics} from './quality.js';
import {portAudio} from './audio.js';
import {simulation,RATE} from './simulation.js';
import {controls} from './input.js';
import {hud,$} from './hud.js';
import {makeView} from './view.js';

import {touchApp} from './touch.js';

const phone=()=>document.documentElement.classList.contains('touch');
function launch(){
  const audio=portAudio();
  if(phone())return touchApp(audio);
  const retire=desktop(audio);
  addEventListener('crane-touch',()=>{retire();touchApp(audio)},{once:true});
}
// Phone operators can start while the rest of the single file streams.
// The full-size desktop negative is in a template near the end of the file.
if(!phone()&&document.readyState==='loading')addEventListener('DOMContentLoaded',launch,{once:true});
else launch();

function desktop(audio){
const plate=$('desktopPlate');
$('game').insertBefore(plate.content,$('title'));plate.remove();
const canvas=$('view'), book=shiftBook(), log=dailyLog();
let retired=false;
const sim=simulation({emit(type,r){
  audio.event(type,r);
  if(type==='done'){book.finish(r);log.finish(r)}
}});
const params=new URLSearchParams(location.search);
let screen=params.has('play')?'game':'title',held=null;
let filmPaused=false,take=null;
let manual=params.has('manual'), last=0, dirty=true;
let view='cab', time=0, manualDelta=0, sample=0, count=0;
const stage=makeView(canvas,sim,()=>{dirty=true});
const quality=graphics(stage,manual,()=>dirty=true);
window.__quality=quality;
function activate(){canvas.focus({preventScroll:true});last=performance.now();dirty=true}
function paused(){return !!take||screen==='film'&&filmPaused||$('credits').open||$('settings').open||$('map').open||$('dailyBoard').open||document.hidden}
const map=shiftMap(book,start,restore);
const daily=dailyBoard(log,start,closeDaily);
function closeDaily(){
  $('dailyBoard').close();
  audio.pause(paused());
  if(screen==='game'&&!paused()&&!sim.state.done)activate();
}
function openDaily(){release();daily.open();audio.pause(true);dirty=true}
$('dailyButton').onclick=openDaily;
function restore(){
  $('map').close();audio.pause(paused());
  if(screen==='game'&&!sim.state.done)activate();
}
function openMap(index,practice){
  release();
  if(screen==='title')map.open(index,practice);
  else map.open(sim.state.D.daily?book.next:sim.state.D.number-1,sim.state.D.free);
  audio.pause(true);dirty=true;
}
function settings(){
  if(take)return stopTake();
  if(screen==='film')return skipFilm();
  if($('credits').open){$('credits').close();return}
  if($('dailyBoard').open)return closeDaily();
  if($('map').open)return restore();
  if(sim.state.done)return;
  release();
  if($('settings').open){$('settings').close();if(screen==='game')activate()}
  else $('settings').showModal();
  audio.pause(paused());dirty=true;
}
function dismiss(){
  credits.hide();filmPaused=false;
  for(const name of ['dailyBoard','map','results','settings','credits'])$(name).close();
  release();audio.silence();
}
function home(){
  dismiss();
  if(screen==='game'&&!sim.state.done&&(sim.state.started||sim.state.D!==rounds[0])){
    held={D:sim.state.D,time,view,restore:sim.park()};
  }else {
    if(screen!=='film')held=null;
    sim.restart();
  }
  time=manualDelta=0;
  screen='title';view='berth-wide';$('hud').hidden=true;
  title.show(held?.D);panel.config();
  audio.pause(paused());dirty=true;last=performance.now();
  $('playShift').focus({preventScroll:true});
}
function enter(){
  dismiss();title.hide();screen='game';held=null;manualDelta=0;
  audio.pause(paused());
}
function resumeHeld(){
  const pending=held;
  enter();pending.restore();time=pending.time;
  select(pending.view);panel.config();draw();
}
function start(D){
  enter();time=0;
  sim.restart(D);select('cab');panel.config();draw();
}
function replay(){start(sim.state.D)}
function advance(){
  const {D}=sim.state;
  if(D.free||D.daily)return openMap();
  if(D.number===rounds.length)return book.complete?playFilm():openMap();
  start(rounds[D.number]);
}
function select(name){
  view=name;stage.setCamera(view);activate();
}
const ui={settings,replay,paused:()=>screen!=='game'||paused(),openMap,advance,floor:()=>select(view==='floor'?'cab':'floor'),camera:()=>select(view==='planning'?'cab':'planning'),changed(){dirty=true},gesture:audio.gesture};
const release=controls(canvas,sim,ui), panel=hud(sim,ui);
const credits=endCredits(book,audio,sim,{toggle:toggleFilm,skip:skipFilm});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const hero=titleImage(berthCamera,stage.loaded,()=>manual||reduced.matches);
const title=titleView(book,{sail:()=>playFilm(true),start:()=>start(rounds[0]),resume:resumeHeld,map:openMap,daily:openDaily,home,settings},hero);
if(screen==='title'){title.show();view='berth-wide'}
document.addEventListener('visibilitychange',()=>{if(retired)return;release();audio.pause(paused());last=performance.now();dirty=true});
addEventListener('resize',()=>{if(retired)return;stage.resize();hero.resize();dirty=true});
function launchFilm(seconds=0,overlay=true){
  dismiss();title.hide();screen='film';view='passage';
  $('hud').hidden=true;
  time=seconds;manualDelta=0;filmPaused=false;
  credits.begin(overlay);audio.pause(paused());
  const p=draw();
  last=performance.now();
  return p;
}
function playFilm(explicit=false){
  audio.gesture();
  launchFilm(reduced.matches&&!explicit?filmLength:0);
}
function skipFilm(){
  if(time>=filmLength)return home();
  filmPaused=false;time=filmLength;
  audio.silence();audio.pause(paused());draw();
  $('filmNext').focus({preventScroll:true});
}
function toggleFilm(){
  if(time>=filmLength)return playFilm(true);
  filmPaused=!filmPaused;
  audio.pause(paused());last=performance.now();dirty=true;
}
window.__film=Object.freeze({
  get duration(){return filmLength},
  get time(){return screen==='film'?time:null},get paused(){return filmPaused},
  get report(){return credits.summary},
  seek(t,overlay=true){
    if(!manual||!Number.isFinite(t))return;
    t=Math.max(0,Math.min(t,filmLength));
    if(screen!=='film'||$('film').hidden===overlay)return launchFilm(t,overlay);
    time=t;return draw();
  }
});
// Only manual sessions can run the director. Leave the ordinary camera,
// controls, sound events, shift report and route clock untouched on exit.
function stopTake(){
  if(!take)return;
  take=null;$('game').classList.remove('recording');
  audio.pause(paused());last=performance.now();draw();
}
const ready=Promise.all([stage.loaded,document.fonts.ready]).then(()=>true);
window.__trailer=trailer(next=>{
  if(!manual||document.querySelector('dialog[open]'))throw Error('Use ?manual=1 with dialogs closed');
  if(!take){$('game').classList.add('recording');audio.pause(true)}
  take=next;draw();
  return next.info;
},stopTake,ready);
function draw(dt=0){
  if(take){stage.take(take);presentedFrame();return}
  if(screen==='film'){
    const pose=stage.departure(time);credits.update(pose,filmPaused);
    presentedFrame();return pose;
  }
  if(manual){dt=manualDelta;manualDelta=0}
  const t=sim.telemetry();
  t.bank=bankAt(sim.state.D,sim.state.t);
  if(screen==='title')stage.setCamera('title',berthCamera(time,innerWidth/innerHeight),false);
  const inset=screen==='game'?panel.update(view,t):null;
  stage.draw(t,time,dt,inset);
  presentedFrame();
}
function presentedFrame(){
  // Include direct harness draws. Report sub-1 FPS software captures
  // as measured, without counting idle requestAnimationFrame callbacks.
  const presented=performance.now();
  if(!sample)sample=presented;
  else count++;
  if(presented-sample>=650){
    window.__fps=Math.round(count*100000/(presented-sample))/100;
    sample=presented;count=0;
  }
  dirty=false;
}
let dateCheck=0,menuFrame=0;
function frame(now){
  if(retired)return;
  if(now>=dateCheck){daily.updateDate();if(screen==='title')title.date();dateCheck=now+1000}
  const el=last?Math.max(0,(now-last)/1000):0;last=now;
  if(quality.frame(now,paused()||manual))dirty=true;
  if(!paused()&&!manual&&screen==='title'){
    // Pace idle software drawing separately from input. A slow host can
    // still open settings without queuing behind a continuous scene draw.
    if(!reduced.matches&&hero.live(el)){
      time+=Math.min(stage.software?1:.14,el);
      if(!stage.software||now>=menuFrame){dirty=true;menuFrame=now+1700}
    }
  }else if(!paused()&&!manual&&screen==='film'&&time<filmLength){
    time=Math.min(filmLength,time+Math.min(stage.software?1.16:.25,el));
    dirty=true;
  }else if(!paused()&&!manual&&screen==='game'&&!sim.state.done){
    const messageWasVisible=sim.state.msgT>0;
    sim.frame(el);
    // Software WebGL should not consume every CPU core animating an idle berth.
    if(!stage.software||sim.state.started||messageWasVisible||sim.state.msgT>0){time+=Math.min(.08,el);dirty=true}
  }
  if(screen==='film'){
    if(!paused())audio.sail(time);
  }else if(!take)audio.tick(sim.state);
  if(dirty)draw(el);
  requestAnimationFrame(frame);
}
function playForTools(){
  stopTake();
  if(screen!=='game'){enter();time=0;view='cab';stage.setCamera(view);panel.config()}
}
window.__game={
  get screen(){return screen},
  get state(){return sim.state},get keys(){return sim.keys},get camera(){return view},
  get assist(){return sim.assist},get easy(){return sim.easy},get mouseMode(){return sim.mouseMode},
  get detailedCab(){return stage.detailed},get manual(){return manual},get joystick(){return sim.joy},
  telemetry:sim.telemetry,
  daily(date){
    if(!manual)return false;
    start(dailyShip(date));return true;
  },
  startRound(number){
    if(!manual||!Number.isInteger(number)||!rounds[number-1])return false;
    start(rounds[number-1]);return true;
  },
  setKeys(k){playForTools();sim.setKeys(k);dirty=true},
  step(seconds=1/240){
    playForTools();manual=true;sim.step(seconds);
    manualDelta+=seconds/RATE;time+=seconds/RATE;dirty=true;
  },
  resume(){stopTake();manual=false;manualDelta=0;activate()},render(){draw()},restart:replay
};
window.__fps=0;window.__cams=stage.presets;
window.__setCam=c=>{
  playForTools();
  if(typeof c==='string')select(c);
  else if(c?.name&&stage.presets.some(p=>p.name===c.name))select(c.name);
  else {view='custom';stage.setCamera(view,c);dirty=true}
  draw();
};
draw();$('loading').remove();requestAnimationFrame(frame);

// A convertible laptop may report a fine pointer until the first finger
// lands. Retire the old graphics context and leave desktop scores alone.
return ()=>{
  retired=true;dismiss();title.hide();stage.retire();
  $('hero').remove();
};
}
