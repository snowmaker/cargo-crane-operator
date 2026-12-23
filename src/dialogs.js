import {resultCopy,dailyStrip} from './daily-log.js';
import {rounds} from './rounds.js';
import {gradeText,gradeColor,centimetres} from './precision.js';
const el=name=>document.getElementById(name);
export function setUp(sim,ui,config){
  el('settingsButton').onclick=ui.settings;
  el('mapButton').onclick=el('resultMap').onclick=ui.openMap;
  el('advance').onclick=ui.advance;
  el('settings').oncancel=e=>{e.preventDefault();ui.settings()};
  el('results').oncancel=e=>e.preventDefault();
  el('resume').onclick=el('closeSettings').onclick=ui.settings;
  el('replay').onclick=el('restart').onclick=ui.replay;
  el('control').onclick=()=>{sim.mouseMode=true;config()};
  el('arrows').onclick=()=>{sim.mouseMode=false;config()};
  el('easy').onclick=()=>{sim.easy=!sim.easy;config()};
  el('assist').onclick=()=>{sim.assist=!sim.assist;config()};
}
export function renderSettings(sim){
  const r=sim.state,cover=r.moves.some(m=>m.pick.type==='cover'),yacht=r.moves.some(m=>m.pick.type==='yacht');
  el('roundTip').textContent=r.D.number===1&&!r.D.daily?'Clear the stacks. Brake early and hold Shift for the final approach.':r.D.brief;
  el('limits').textContent=cover?'Cover seats within 1.2 m on the pad or 45 cm on the coaming. Keep every landing within 30 cm for Clean.':
    yacht?'Set the yacht down below 0.4 m/s. Sway and softness earn 35 points each, position earns 30.':
    'Land within 30 cm, below 0.5 m/s sideways and at most 1 m/s down.';
  el('control').setAttribute('aria-pressed',sim.mouseMode);
  el('arrows').setAttribute('aria-pressed',!sim.mouseMode);
  el('easy').innerText=sim.easy?'On':'Off';
  el('easy').setAttribute('aria-pressed',sim.easy);
  el('assist').innerText=sim.assist?'On':'Off';
  el('assist').setAttribute('aria-pressed',sim.assist);
  el('inputMode').innerText=sim.mouseMode?'Hold and drag':'Keyboard';
  el('instructions').innerHTML=sim.mouseMode?
    'Hold the left mouse button and drag. A 90 px drag gives full speed. Release to brake. Right-click or press <kbd>Space</kbd> for the twistlocks.':
    '<kbd>←</kbd> <kbd>→</kbd> Trolley &nbsp; <kbd>↑</kbd> <kbd>↓</kbd> Hoist &nbsp; <kbd>Shift</kbd> Fine &nbsp; <kbd>Space</kbd> Lock or unlock';
}
const star='<svg viewBox="0 0 32 31" aria-hidden="true"><path d="M16 2l4.1 8.5 9.7 1.5-7 6.8 1.7 9.8-8.5-4.65-8.5 4.65 1.7-9.8-7-6.8 9.7-1.5Z" stroke-width="1.75" stroke-linejoin="round"/></svg>';
export function showResult(r,fmt){
  const {clean,under,stars,wide}=r.res;
  el('completion').innerText='Berth 58   /   Round '+r.D.number+' complete';
  const next=rounds[r.D.number],practice=r.D.free;
  el('finishTitle').innerText=['Four boxes ashore','Exports aboard','Hatch secured','Yacht aboard','Last box ashore'][r.D.number-1];
  const teaser=el('results').querySelector('.next');
  const westerly=r.D.number===1&&!practice;
  teaser.classList.toggle('agenda',!westerly);
  teaser.querySelector('.nextlabel').innerHTML=westerly?'Coming next: <b>the 2 pm westerly</b>':
    practice?'Free play<b>Practice runs leave your shift records unchanged.</b>':
    next?'Next shift job · '+next.name+'<b>'+next.brief+'</b>':
    'Shift complete<b>Free play unlocked. Choose your own wind and light on the shift map.</b>';
  el('advance').hidden=!!practice;
  el('advance').textContent=next?'Next round':'Sail away';
  el('resultMap').textContent=practice?'Free play':'Shift map';
  el('stars').setAttribute('aria-label',stars+' of 3 stars');
  el('stars').innerHTML=[[true,'Finished'],[clean,'Clean'],[under,'Under par']].map(([pass,name])=>
    '<div class="'+(pass?'earned':'missed')+'">'+star+'<span>'+name+'</span></div>').join('');
  const grades=r.stops.map((s,i)=>'<div style="--grade:'+gradeColor[s.grade]+'"><span>Move '+(i+1)+'</span><b>'+
    (s.wide?'Wide · No Clean star':gradeText[s.grade])+'</b><span>'+centimetres(s.offset)+(s.bonus?' · +10 pts':'')+'</span>'+
    (s.alarms?'<em>'+s.alarms+(s.alarms===1?' alarm':' alarms')+' · '+s.alarmSeconds.toFixed(1)+' s</em>':'')+'</div>').join('');
  const elapsed=under?Math.floor(r.t+1e-8):Math.ceil(r.t);
  const metrics=[[fmt(elapsed),'Time · par '+fmt(r.D.par)],[fmt(Math.abs(r.D.par-elapsed)),under?'Under par':'Over par'],[r.bumps,'Bumps'],[r.hard,'Hard landings']];
  const boat=r.stops.find(s=>s.handling!=null);
  const handling=boat?'<div class="finesse"><span>Position <b>'+Math.round(30*boat.accuracy)+'/30</b></span><span>Sway <b>'+Math.round(35*boat.sway)+'/35</b></span><span>Touchdown <b>'+Math.round(35*boat.soft)+'/35</b></span></div>':'';
  const signal=r.res,control=signal.alarms?signal.alarms+(signal.alarms===1?' alarm':' alarms')+
    ' · '+signal.alarmSeconds.toFixed(1)+' s <em>−'+signal.penalty+' pts</em>':'No alarms';
  const help=[r.easyUsed?'Easy':'',r.swayUsed?'anti-sway':''].filter(Boolean).join(' + ');
  el('report').innerHTML='<div class="metrics">'+metrics.map(([n,l])=>'<div><b>'+n+'</b><label>'+l+'</label></div>').join('')+'</div>'+
    '<div class="precision-line"><b>Mean landing offset</b><span>'+centimetres(signal.meanOffset)+'</span><strong>'+signal.points+' pts</strong></div>'+
    '<div class="control-line"><b>Swing control</b><strong class="'+(signal.unsafe?'warn':signal.alarms?'gold':'mint')+'">'+signal.swingGrade+'</strong><span>'+control+'</span></div>'+
    '<section class="grades">'+grades+'</section>'+handling+'<p class="reason">'+
    (signal.unsafe?'Clean star lost. Keep to one swing alarm lasting at most 3 s.':wide?'Clean star lost. A landing was over 30 cm off center.':
      clean?'Clean job.':'For a clean job, finish with at most one bump and no hard landings.')+
    ' <span class="'+(r.usedAssist?'gold':'')+'">'+(r.usedAssist?'Assisted · '+help:'Assist off.')+'</span></p>';
  if(r.D.daily){
    el('completion').textContent='Port of Oakland   /   Daily #'+r.D.serial;
    el('finishTitle').textContent=r.D.name+' complete';
    teaser.classList.add('agenda');
    teaser.querySelector('.nextlabel').innerHTML=dailyStrip(r);
    el('advance').hidden=true;
  }
  resultCopy(r);
  el('copy').autofocus=!!r.D.daily;el('advance').autofocus=!r.D.daily;
  el('results').showModal();
  if(r.D.daily)el('copy').focus({preventScroll:true});
}
