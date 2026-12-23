import {missText} from './precision.js';
import {filmLength,voyage} from './voyage.js';
import {rounds} from './rounds.js';
import {clockText} from './shift.js';

const $=id=>document.getElementById(id);
const set=(id,text)=>{const el=$(id);if(el.textContent!==text)el.textContent=text};
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>x*x*(3-2*x);


// Report the same best run for each job as the shift map. All fades, calls
// and cuts are controlled by the film clock and can be paused or scrubbed.
export function endCredits(book,audio,sim,{toggle,skip}){
  const root=$('film'),card=$('filmCard'),last=$('filmFinal'),cc=$('filmCC');
  const pause=$('filmPause'),next=$('filmNext'),meter=$('filmProgress');
  const route=$('filmRoute');
  pause.onclick=toggle;next.onclick=skip;
  addEventListener('keydown',e=>{
    if(root.hidden||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.code==='Space'&&e.target!==next){e.preventDefault();toggle()}
  });
  const markers=voyage.slice(1).map(c=>{
    const line=document.createElement('i');
    line.style.left=100*c.start/filmLength+'%';return line;
  });
  route.append(...markers);
  const calls=[{t:.42,until:3.59,id:'shift'},{t:23.98,until:27.72,id:'sail'}];
  let totals,best,cards,call=null,prev=-1;
  const hide=()=>{root.hidden=true;cc.hidden=true;call=null;prev=-1};
  function begin(overlay=true){
    totals=book.summary();
    const n=totals.best?.number;
    best=rounds[n-1]?.name||'—';
    cards=[
      ['Shift complete',totals.moves+' moves',clockText(totals.t)+' on the clock'],
      ['Mean landing offset',missText(totals.meanOffset),'Across '+totals.moves+' landings'],
      ['Shift stars',totals.stars+' / 15','Five jobs complete'],
      ['Best round',best,n?'Round '+n+'    /    '+missText(totals.best.meanOffset)+' avg.':'']
    ];
    set('filmMoves',totals.moves+'');set('filmTime',clockText(totals.t));set('filmAccuracy',missText(totals.meanOffset));
    set('filmSwing',totals.swingGrade);
    set('filmHandling','Swing control · '+totals.alarms+(totals.alarms===1?' alarm':' alarms')+' · '+totals.alarmSeconds.toFixed(1)+' s'+(totals.assisted?' · Assisted':''));

    set('filmStars',totals.stars+' / 15');set('filmBest',best);
    hide();root.hidden=!overlay;
    if(overlay)root.focus({preventScroll:true});
  }
  function update(p,paused){
    if(root.hidden)return;
    const {index,cut,local,t}=p,end=t>=filmLength;
    const final=clamp((t-filmLength+2.21)/1.14);
    const caption=calls.find(v=>t>=v.t&&t<v.until);
    if(caption!==call){
      if(caption)audio.radio(caption.id,sim.state);
      else if(call)audio.silence();
      call=caption;
    }
    cc.hidden=!caption||!audio.captions;
    if(!cc.hidden)set('filmWords',audio.text);
    if(prev!==index){
      prev=index;
      set('filmPlace',cut.place);
      card.hidden=!cards[index];
      if(!card.hidden){
        const [key,number,detail]=cards[index];
        set('filmTag',key);set('filmNumber',number);set('filmDetail',detail);
      }
    }
    if(cards[index]){
      const a=ease(clamp(Math.min(local/.59,(cut.duration-local)/.66)));
      card.style.opacity=a;
      card.style.transform='translateY('+((1-a)*.76)+'rem)';
    }
    last.hidden=!final;
    if(final){last.style.opacity=ease(final);last.style.transform='translateY('+((1-ease(final))*1.5)+'rem)'}
    root.classList.toggle('ocean',index===4);
    root.classList.toggle('end',end);
    set('filmPause',end?'Watch again':paused?'Play':'Pause');
    set('filmNext',end?'Main menu':'Shift report');
    next.classList.toggle('solid',end);
    meter.style.transform='scaleX('+t/filmLength+')';
    root.style.setProperty('--lit',1-ease(final));
    $('filmStamp').style.opacity=1-ease(final);
    route.hidden=end;
  }
  return {begin,hide,update,get summary(){return totals&&structuredClone(totals)}};
}
