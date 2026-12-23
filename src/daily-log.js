import {missText} from './precision.js';
import {utcDate,utcLabel,dailyShip,weatherText} from './daily.js';
import {namesFor,manifest,rowName} from './rounds.js';
import {clockText,record,beats,gradeMark} from './shift.js';

const prefix='oakland.daily.v1.';
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const marks=grades=>grades.map(i=>['🟧','🟨','🟩','🟥'][i]).join('');
export function shareLine(row){
  return ['Cargo Ship Crane Operator','Port of Oakland','Daily #'+row.serial,stars(row.stars),clockText(row.t),
    marks(row.grades),row.bumps+(row.bumps===1?' bump':' bumps'),row.alarms?row.alarms+(row.alarms===1?' swing alarm':' swing alarms'):null,
    row.assist?'Assisted':null].filter(Boolean).join(' · ');
}
export function dailyRecord(r){
  return {...record(r),scoring:2,date:r.D.date,serial:r.D.serial,seed:r.D.seed};
}
function valid(row,D){
  return row?.date===D.date&&(!['hatch','yacht'].includes(D.kind)||row.scoring===2)&&row.serial===D.serial&&row.seed===D.seed&&row.moves===D.moves.length&&
    Array.isArray(row.grades)&&row.grades.length===row.moves&&row.grades.every(n=>[0,1,2,3].includes(n))&&
    row.t>0&&Number.isFinite(row.t)&&Number.isFinite(row.points)&&Number.isInteger(row.bumps)&&row.bumps>=0&&
    [1,2,3].includes(row.stars)&&row.precision>=0&&row.precision<=100;
}
export function dailyLog(){
  const cache=new Map();
  let saved=true;
  const read=D=>{
    let best=cache.get(D.date);
    try{
      const row=JSON.parse(localStorage.getItem(prefix+D.date)||'null');
      if(valid(row,D)&&beats(row,best))cache.set(D.date,best=row);
    }catch{saved=false}
    return best;
  };
  function finish(r){
    if(!r.D.daily||!r.done||r.D.free)return;
    const row=dailyRecord(r),old=read(r.D);
    if(!valid(row,r.D)||!beats(row,old))return;
    cache.set(row.date,row);
    try{localStorage.setItem(prefix+row.date,JSON.stringify(row));saved=true}catch{saved=false}
  }
  return {read,finish,get saved(){return saved}};
}

const el=id=>document.getElementById(id);
function copyAction(id,result){
  const button=el(id),fallback=el(id+'Text');
  const row=result&&shareLine(result);
  fallback.hidden=true;
  button.hidden=!row;
  button.textContent='Copy result';
  if(!row)return;
  button.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(row);
      button.textContent='Copied ✓';
    }catch{
      // A locally opened file can disallow async Clipboard access.
      fallback.value=row;fallback.hidden=false;fallback.focus();fallback.select();
      try{
        if(document.execCommand('copy')){
          fallback.hidden=true;button.textContent='Copied ✓';button.focus();return;
        }
      }catch{}
      button.textContent='Select & copy';
    }
  };
}
export function dailyStrip(r){
  const palette=['#ff9565','#ffdc61','#80e3a7','#fa4843'];
  return '<div class="dayShare"><div>Daily #'+r.D.serial+' · '+utcLabel(r.D.date)+' UTC<b>'+(r.stops.some(s=>gradeMark(s)===3)?'Red means wide or a swing alarm':'One square per move, in landing order')+'</b></div>'+
    '<div class="dayMarks" aria-label="'+marks(r.stops.map(gradeMark))+'">'+
    r.stops.map(s=>'<i style="background:'+palette[gradeMark(s)]+'"></i>').join('')+'</div></div>';
}
export function resultCopy(r){
  copyAction('copy',r.D.daily?dailyRecord(r):null);
}
export function dailyBoard(log,start,restore){
  const modal=el('dailyBoard');
  let today;
  function render(date=utcDate()){
    const D=today=dailyShip(date),best=log.read(D);
    const moves=manifest(D).moves;
    el('date').textContent=utcLabel(date)+' UTC';
    el('daySerial').textContent='Daily ship #'+D.serial;
    el('dayName').textContent=D.name;
    el('dayWeather').textContent=weatherText(D)+' · '+D.swell.toFixed(2)+'° swell';
    el('dayTask').textContent=D.brief;
    el('dayTarget').textContent='Par '+clockText(D.par);
    el('dayMoves').replaceChildren(...moves.map((m,i)=>{
      const row=document.createElement('li'),o=m.pick;
      const [from,to]=namesFor(m);
      const route=m.source==='cover'?'Coaming → Laydown':m.source==='quay'?'Laydown → Coaming':
        m.source==='hold'?('Hold · '+(m.row===0?'center':m.row<0?'waterside':'quay side')+' → '+to):
        m.source==='truck'?'Lane '+(m.lane+1)+' → '+(o.type==='yacht'?'Hatch':rowName(m.row)):from+' → '+to;
      row.innerHTML='<small>0'+(i+1)+'</small><b>'+o.cargo+'</b><span>'+route+'</span><strong>'+o.wt+' t</strong>';
      return row;
    }));
    el('dayBest').textContent=best?'Best  '+stars(best.stars)+'   ·   '+clockText(best.t)+'   ·   '+missText(best.meanOffset)+' avg.'+(best.assist?' · Assisted':''):
      'The manifest changes at 00:00 UTC.';
    el('daySave').textContent=log.saved?'Daily records stay on this device.':'Progress lasts for this session.';
    el('startDay').textContent=best?'Replay daily':'Start daily';
    copyAction('bestCopy',best);
  }
  function updateDate(){
    if(modal.open&&today.date!==utcDate())render();
  }
  el('closeDaily').onclick=restore;
  modal.oncancel=e=>{e.preventDefault();restore()};
  el('startDay').onclick=()=>{
    // If the date just rolled over, show the new job card before starting.
    if(today.date!==utcDate()){updateDate();return}
    start(today);
  };
  return {open(){render();modal.showModal();el('startDay').focus()},updateDate};
}

