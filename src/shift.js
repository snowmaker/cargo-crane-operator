import {swingReport} from './swing.js';
import {missText} from './precision.js';
import {rounds} from './rounds.js';

const STORE='oakland.shift.v1';
function valid(record,index){
  return !!record && [1,2,3].includes(record.stars) &&
    record.moves===rounds[index].moves.length && record.t>0 &&
    Number.isFinite(record.points)&&record.precision>=0&&record.precision<=100;
}
export const beats=(a,b)=>!b||a.stars>b.stars||a.stars===b.stars&&(
  a.points>b.points||a.points===b.points&&a.t<b.t);
export const gradeMark=s=>s.wide||s.alarms?3:s.grade;
export function record(r){
  return {...r.res,moves:r.mi,grades:r.stops.map(gradeMark),assist:r.usedAssist,
    byMove:r.stops.map(s=>[s.alarms||0,s.alarmSeconds||0]),easy:r.easyUsed,antiSway:r.swayUsed,
    bumps:r.bumps,hard:r.hard,number:r.D.number};
}
// Keep one coherent personal best per round. Never combine stars from a
// fast, rough job with precision or time from a different attempt.
export function shiftBook(){
  let list=[],saved=true;
  try{
    const raw=JSON.parse(localStorage.getItem(STORE)||'[]');
    for(let i=0;i<rounds.length&&valid(raw?.[i],i);i++)list.push(raw[i]);
  }catch{saved=false}
  function finish(r){
    if(!r.done||r.D.free||r.D.daily||r.D!==rounds[r.D.number-1])return;
    const i=r.D.number-1,row=record(r);
    if(i>list.length||!beats(row,list[i]))return;
    list[i]=row;
    try{localStorage.setItem(STORE,JSON.stringify(list));saved=true}catch{saved=false}
  }
  return {finish,get best(){return list.slice()},get saved(){return saved},
    get complete(){return list.length===rounds.length},
    get next(){return Math.min(list.length,rounds.length-1)},
    get stars(){return list.reduce((n,r)=>n+r.stars,0)},
    summary(){
      let stars=0,moves=0,t=0,precision=0,best;
      let alarms=0,seconds=0,offset=0,assisted=false;
      for(const row of list){
        stars+=row.stars;moves+=row.moves;t+=row.t;precision+=row.precision*row.moves;
        alarms+=row.alarms||0;seconds+=row.alarmSeconds||0;
        offset+=row.moves*(row.meanOffset??NaN);assisted||=!!row.assist;
        if(!best||row.stars>best.stars||row.stars===best.stars&&row.precision>best.precision)best=row;
      }
      return {stars,moves,t,precision:precision/(moves||1),best,assisted,
        meanOffset:Number.isFinite(offset)&&moves?offset/moves:null,...swingReport(alarms,seconds)};
    }
  };
}

export const clockText=t=>Math.floor((t+1e-8)/60)+':'+String(Math.floor(t+1e-8)%60).padStart(2,'0');
const skies={dawn:'Dawn',day:'Afternoon',gold:'Golden hour',night:'Midnight'};
const byId=id=>document.getElementById(id);
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
export function shiftMap(book,enter,restore){
  const modal=byId('map'),content=byId('rounds'),free=byId('free');
  let chosen=0,practice=false;
  function highlight(i){
    chosen=i;
    const D=rounds[i],best=book.best[i];
    Array.from(content.children).forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
    byId('brief').textContent=D.brief;
    byId('best').textContent=best?'Best  ·  '+clockText(best.t)+'   /   '+missText(best.meanOffset)+' avg.'+(best.assist?' · Assisted':''):
      D.moves.length+(D.moves.length===1?' move':' moves')+'   /   Par '+clockText(D.par);
    byId('jobTitle').textContent=D.task;
    byId('begin').textContent=(practice?'Practice':'Start')+' round '+D.number;
    byId('practice').hidden=!practice;
    byId('period').value=D.sky;byId('wind').value=String(D.wind);
    preview();
  }
  function preview(){
    const sky=byId('period').value,wind=+byId('wind').value;
    const strength=wind>=.7?'West gusts':wind>=.6?'Steady wind':wind>0?'Light wind':'Calm';
    byId('mapFacts').textContent=skies[sky]+(sky==='night'?' fog':'')+'   /   '+strength;
    byId('jobPreview').dataset.sky=sky;
  }
  byId('period').onchange=byId('wind').onchange=preview;
  function open(index=book.next,play=false){
    practice=play&&book.complete;
    byId('mapHeading').textContent=practice?'Free play':'Shift map';
    byId('tally').textContent=book.stars+' / 15 ★';
    byId('storage').textContent=book.saved?'Saved on this device':'Progress lasts for this session';
    free.disabled=!book.complete;free.textContent=practice?'Shift map':book.complete?'Free play':'Free play after round 5';
    const buttons=rounds.map((D,i)=>{
      const b=document.createElement('button'),best=book.best[i];
      b.disabled=i>book.next;
      b.title=b.disabled?'Complete round '+i+' to unlock':D.name;
      b.innerHTML=`<span class="roundNo">0${D.number}</span><span>${D.name}<small>${D.task} · ${D.moves.length} ${D.moves.length===1?'move':'moves'}</small></span><span class="mapStars">${best?stars(best.stars):b.disabled?'Locked':'Start'}</span>`;
      b.onclick=()=>highlight(i);
      return b;
    });
    content.replaceChildren(...buttons);
    highlight(Math.min(book.next,index));
    if(!modal.open)modal.showModal();
    buttons[chosen].focus({preventScroll:true});
  }
  free.onclick=()=>open(chosen,!practice);
  byId('begin').onclick=()=>{
    const D=rounds[chosen];
    if(chosen>book.next)return;
    const sky=byId('period').value;
    enter(practice?{...D,free:true,sky,wind:+byId('wind').value,fog:sky==='night'?1:0}:D);
  };
  byId('closeMap').onclick=restore;
  modal.oncancel=e=>{e.preventDefault();restore()};
  return {open};
}
