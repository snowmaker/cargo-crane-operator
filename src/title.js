import {utcDate,seedFor} from './daily.js';

// A two-line shipyard sign. All the letters use the same 100-unit cap
// height, corner radii, chamfers and counters. Shared by the title and cards.
const type={
  C:[60,'M0 17Q0 0 17 0H43Q60 0 60 17V38H39V21Q39 17 35 17H25Q21 17 21 21V79Q21 83 25 83H35Q39 83 39 79V61H60V83Q60 100 43 100H17Q0 100 0 83Z'],
  A:[68,'M0 100L18 0H50L68 100H46L43 80H24L21 100ZM26.6 63H40L33.4 17Z'],
  R:[63,'M0 100V0H43Q60 0 60 17V44Q60 55 50 59L63 100H41L30 63H21V100ZM21 46H34Q39 46 39 41V22Q39 17 34 17H21Z'],
  G:[61,'M0 17Q0 0 17 0H44Q61 0 61 17V32H40V21Q40 17 36 17H25Q21 17 21 21V79Q21 83 25 83H36Q40 83 40 79V60H29V44H61V83Q61 100 44 100H17Q0 100 0 83Z'],
  O:[62,'M0 17Q0 0 17 0H45Q62 0 62 17V83Q62 100 45 100H17Q0 100 0 83ZM21 21V79Q21 83 25 83H37Q41 83 41 79V21Q41 17 37 17H25Q21 17 21 21Z'],
  S:[59,'M0 17Q0 0 17 0H42Q59 0 59 17V32H38V21Q38 17 34 17H25Q21 17 21 21V30Q21 34 26 37L49 50Q59 56 59 68V83Q59 100 42 100H17Q0 100 0 83V66H21V79Q21 83 25 83H34Q38 83 38 79V70Q38 66 33 63L10 50Q0 44 0 32Z'],
  H:[61,'M0 0H21V40H40V0H61V100H40V58H21V100H0Z'],
  I:[21,'M0 0H21V100H0Z'],
  P:[59,'M0 0H42Q59 0 59 17V47Q59 64 42 64H21V100H0ZM21 17V47H33Q38 47 38 42V22Q38 17 33 17Z'],
  N:[64,'M0 100V0H22L45 58L44 0H64V100H42L19 42L20 100Z'],
  E:[51,'M0 0H51V18H21V40H46V58H21V82H51V100H0Z'],
  T:[58,'M0 0H58V18H39.5V100H18.5V18H0Z']
};
export function lettering(line){
  let x=0,prev='';
  return '<svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 '+width(line)+' 100" fill="currentColor" fill-rule="evenodd">'+
    [...line].map(c=>{
      if(c===' '){x+=28;prev='';return ''}
      const [w,d]=type[c];x+=kern(prev+c);
      const glyph=`<path transform="translate(${x})" d="${d}"/>`;
      x+=w+9;prev=c;return glyph;
    }).join('')+'</svg>';
}
function kern(pair){return ({CA:-3,RA:-4,AT:-9,TO:-3,NE:1,HI:1})[pair]||0}
function width(line){
  return [...line].reduce((n,c,i)=>n+(c===' '?28:type[c][0]+9+kern((line[i-1]||'')+c)),-9);
}
export function titleView(book,actions,hero){
  const $=id=>document.getElementById(id);
  $('wordmark').innerHTML=lettering('CARGO SHIP')+lettering('CRANE OPERATOR');
  const menu=$('title'),go=$('playShift'),free=$('playFree'),credits=$('credits');
  $('playDaily').onclick=actions.daily;
  $('playSettings').onclick=actions.settings;
  $('playCredits').onclick=()=>credits.showModal();
  $('closeCredits').onclick=()=>credits.close();
  $('titleButton').onclick=$('resultHome').onclick=actions.home;
  $('openFilm').onclick=actions.sail;
  free.onclick=()=>actions.map(0,true);
  function date(){ $('menuDay').textContent='#'+seedFor(utcDate()).serial }
  function show(held){
    const open=book.best.length;
    menu.hidden=false;hero.show();
    $('playLabel').textContent=held||open?'Continue':'Start shift';
    $('playInfo').textContent=held?(held.daily?'Daily #'+held.serial:'Round '+held.number):
      open?book.stars+' / 15 ★':'';
    go.onclick=open&&!held?()=>actions.map(book.next,false):()=>hero.start(held?actions.resume:actions.start);
    $('openFilm').hidden=!book.complete;
    free.disabled=!book.complete;
    free.title=book.complete?'Choose your job, light and wind':'Finish all five rounds to unlock';
    $('freeLock').hidden=book.complete;
    $('resume').textContent='Done';
    $('pauseLabel').textContent='Port of Oakland';
    $('titleButton').hidden=$('restart').hidden=true;
    $('view').tabIndex=-1;
    date();
  }
  function hide(){
    menu.hidden=true;hero.hide();
    $('resume').textContent='Resume';
    $('pauseLabel').textContent='Berth 58   /   Paused';
    $('titleButton').hidden=$('restart').hidden=false;
    $('view').tabIndex=0;
  }
  return {show,hide,date};
}

// An unbroken, slowly arcing move. Keep the prow and raised booms in
// unobstructed space on the right, even on a 4:3 display.
export function berthCamera(time,aspect=16/9){
  const theta=.066*time,orbit=Math.sin(theta),depth=1-Math.cos(theta);
  const a=Math.max(0,Math.min(1,(1.72-aspect)*2.5));
  return {pos:[-107+orbit*13-depth*6,49-4*orbit,207+orbit*7-depth*9],
    look:[3,14.8+depth*.38,46],fov:42.4+10.8*a,offset:-.181-.040*a};
}
