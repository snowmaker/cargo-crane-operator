import {windReading} from './breeze.js';
import {clockText} from './shift.js';
import {namesFor,rowCode} from './rounds.js';
import {gradeText,centimetres} from './precision.js';
import {magnitude,offsetText,lampStrip} from './readout.js';
import {resolves,nightWatch} from './visibility.js';
import {scopeHeight} from './section.js';
import {setUp,renderSettings,showResult} from './dialogs.js';
import {lines,design} from './lines.js';
export const $=id=>document.getElementById(id);
export const fmt=clockText;
const html=(id,s)=>{const el=$(id);if(el._value!==s){el.innerHTML=s;el._value=s}};
const metric=(x,precision=1)=>Math.abs(x)<.5*10**-precision?(0).toFixed(precision):(x<0?'−':'+')+Math.abs(x).toFixed(precision);
const kbd=key=>'<kbd>'+key+'</kbd>';
const arrow=delta=>delta>0?'←':'→';
function job(r){
  const moves=r.moves.map((m,i)=>{
    const style=i===r.mi?'current':i<r.mi?'done':'';
    const [color,line]=m.pick.type==='box'?lines[design(m.pick.id)]:[m.pick.col,m.pick.cargo];
    const [row,to]=namesFor(m);
    const lane=m.goal.k==='deck'&&m.pick.type==='box'?'Row '+rowCode(m.row):to;
    return '<div class="move '+style+'"'+(i===r.mi?' aria-current="step"':'')+'><i title="'+line+'" style="--cargo:'+color+'"></i><b>'+row+'</b><span class="route">→</span><b>'+lane.replace('lane','Lane')+'</b></div>';
  });
  html('moves',moves.join(''));html('count',r.mi+' / '+r.moves.length);
  html('roundNumber',r.D.daily?'Daily #'+r.D.serial:r.D.free?'Free play':'Round '+r.D.number+' / 5');
  html('par','PAR '+fmt(r.D.par));html('round',r.D.name);
}
function order(sim,t,view){
  const r=sim.state;
  const command=(key,text)=>sim.mouseMode?'<span class="gold">'+key+'</span>'+text:kbd(key)+text;
  const [from,to]=namesFor(t.m),type=t.m.pick.type,what=type==='yacht'?'yacht rack':type;
  const goal={truck:'chassis',deck:type==='yacht'?'hatch':'deck cones',quay:'quay',cover:'coaming'}[t.m.goal.k];
  if(t.binding&&t.o)return command('↑','Guides binding · Hoist clear');
  if(t.guide&&t.o)return command('↑','Hoist above the yellow rail tips');
  if(t.arriving)return 'Truck approaching · Lane '+(t.m.lane+1);
  if(t.ready&&r.touchdown?.wide)return command('↑','Retry for Clean or '+(sim.mouseMode?'right-click':'press Space')+' to accept');
  if(t.ready)return command(sim.mouseMode?'Right-click':'Space',t.o?'Unlock on '+(t.m.goal.k==='truck'?to.toLowerCase():'the '+goal):'Lock onto '+t.m.pick.wt+' t '+what);
  if(!t.metres){
    const dest=(!t.o&&t.m.source==='truck'?'lane '+(t.m.lane+1):t.o?to:from).toLowerCase();
    // Do not feed the blind operator exact alignment via a switching
    // arrow. Outside the beam, give a coarse row bearing only.
    if(!resolves(r.D,r.t,t.dx,t.dz)){
      const coarse=r.xt-t.target.x;
      if(Math.abs(coarse)<1.25)return dest[0].toUpperCase()+dest.slice(1)+' · Listen to the signalman';
      return command(arrow(coarse),'to '+dest);
    }
    if(!t.aligned)return command(arrow(t.dx),'to '+dest);
    if(!t.o&&t.seated&&!t.slow)return 'Let the spreader settle';
    if(t.o&&t.wall&&t.dz>.25)return command('↓','to '+dest);
    if(t.o&&type==='yacht'&&t.dz<4)return command(sim.mouseMode?'↓':'Shift + ↓','Softly to '+dest);
    return command(t.dz<-.1?'↑':'↓','to '+dest);
  }
  const h=t.h.x;
  // A cue only. Releasing the key still brakes at the prototype rate, and
  // the player has to account for the pendulum and any counter-steer.
  const axes=sim.axes(), speed=Math.abs(r.v);
  const stopping=speed*speed/(axes.fine?1.6:2);
  const remaining=Math.sign(r.v)*(t.target.x-r.xt);
  const braking=speed>.65&&remaining>=-.6&&remaining<=stopping+Math.min(1.25,.38*speed);
  const settle=()=>Math.abs(t.speed)>=.5?'Let the swing settle · '+Math.abs(t.speed).toFixed(2)+' m/s sideways':
    'Stop the trolley · '+speed.toFixed(2)+' m/s';
  if(!t.aligned){
    const half=t.o?t.o.w/2:1.225;
    const clearance=sim.surfaceUnder(Math.min(h,t.target.x)-half,Math.max(h,t.target.x)+half,t.o).z;
    if(t.o&&t.dz<2.1&&r.Lv>1&&Math.abs(t.dx)<2.5)return 'Release to brake · Off centre';
    if(t.o&&t.dz<.16&&Math.abs(t.dx)<.85)return command('↑','Lift clear of the pins');
    if(t.o&&t.dz<1&&Math.abs(t.dx)<.56&&t.dx*t.speed<-.04&&Math.abs(t.speed)<.5)
      return 'Hold steady · Drifting into line';
    if(t.bottom<clearance+.08&&Math.abs(t.dx)>.84)
      return command('↑','Hoist '+(Math.ceil((clearance+.08-t.bottom)*10)/10).toFixed(1)+' m to clear stacks');
    if(braking)return axes.u*r.v>0?'Release to brake':'Braking · '+speed.toFixed(1)+' m/s';
    if(Math.abs(t.dx)<1&&Math.abs(t.speed)>.55)return settle();
    const fine=!sim.mouseMode&&Math.abs(t.dx)<1.6&&speed<.65;
    const dest=(t.o?to:from).toLowerCase();
    return command((fine?'Shift + ':'')+arrow(t.dx),Math.abs(t.dx).toFixed(1)+' m to '+dest);
  }
  if(!t.o&&t.seated&&!t.slow)return 'Let the spreader settle';
  if(!t.o&&t.dz<1&&r.Lv>.45)return 'Brake · Lower gently to lock';
  if(!t.o&&t.m.source==='hold'&&t.aligned&&t.dz<1.8&&Math.abs(t.dx)>.14)
    return command((sim.mouseMode?'':'Shift + ')+arrow(t.dx),'Center over the guides');
  if(Math.abs(r.v)>.4||Math.abs(t.speed)>=.5)return axes.u*r.v>0?'Release to brake':settle();
  if(t.o&&type==='yacht'&&t.dz<5)return sim.mouseMode?'Lower under 0.4 m/s':command('Shift + ↓','Stay under 0.4 m/s');
  if(t.o&&t.dz<2.1)return sim.mouseMode?'Lower gently onto the pins':command('Shift + ↓','Soft landing');
  if(!t.o&&t.seated&&!t.slow)return 'Let the spreader settle';
  if(!t.o&&t.dz<1&&r.Lv>.45)return 'Brake · Lower gently to lock';
  if(!t.o&&t.m.source==='hold')return command('↓',view==='floor'?'Lower into the hold':'Into the hold · F for floor');
  return command('↓','Lower onto the '+(t.o?goal:what));
}
export function hud(sim,ui){
  let showHelp=true,forced=false,manifestId,move=-1;
  const toggleHelp=()=>{
    showHelp=!showHelp;forced=true;
    $('hints').setAttribute('aria-pressed',showHelp);$('help').hidden=!showHelp;
  };
  const config=()=>{
    renderSettings(sim);
    $('help').classList.toggle('mouse',sim.mouseMode);
    html('help',sim.mouseMode?'<span>Drag to move</span><span>·</span><span>Right-click or '+kbd('Space')+' to lock</span>':
      '<span>'+kbd('←')+kbd('→')+'Trolley</span><span>'+kbd('↑')+kbd('↓')+'Hoist</span><span>'+kbd('Shift')+'Fine</span><span>'+kbd('Space')+'Locks</span>');
    $('pilot').hidden=!(sim.easy||sim.assist);
    html('pilot',[sim.easy?'Easy':null,sim.assist?'Anti-sway':null,'Assisted'].filter(Boolean).join(' · '));
  };
  setUp(sim,ui,config);
  $('camera').onclick=ui.camera;$('floor').onclick=ui.floor;
  $('hints').onclick=()=>{toggleHelp();$('view').focus({preventScroll:true})};
  addEventListener('keydown',e=>{if(e.key==='?'&&!ui.paused()&&!e.repeat)toggleHelp()});
  config();
  function update(view,t){
    const r=sim.state;
    $('hud').hidden=!['cab','floor','planning'].includes(view)||r.done;
    if(r.done&&!$('results').open)showResult(r,fmt);
    if($('hud').hidden)return;
    $('hud').classList.toggle('planning',view==='planning');
    $('hud').classList.toggle('watch',view!=='planning'&&r.D.sky==='night'&&r.D.fog>.45);
    html('camera',kbd('C')+(view==='planning'?'Cab view':'Planning'));
    html('floor',kbd('F')+(view==='floor'?'Front':'Floor'));
    $('floor').setAttribute('aria-pressed',view==='floor');
    if(manifestId!==r||move!==r.mi){
      job(r);move=r.mi;manifestId=r;
    }
    $('help').hidden=forced?!showHelp:r.started&&r.t>5;
    $('hints').setAttribute('aria-pressed',String(!$('help').hidden));
    if(!forced)showHelp=!$('help').hidden;
    html('time',fmt(r.t));$('time').classList.toggle('warn',r.t>r.D.par);
    const stat=(v,s)=>'<div><b class="'+(v?'warn':'')+'">'+v+'</b><small>'+s+'</small></div>';
    html('scores',stat(r.bumps,r.bumps===1?'Bump':'Bumps')+stat(r.hard,r.hard===1?'Hard landing':'Hard landings'));
    const wind=$('windMeter');
    wind.hidden=!r.D.wind;
    if(!wind.hidden){
      const {knots:kt,label}=windReading(t.wind);
      html('knots',label+' &nbsp; '+Math.abs(kt)+' kt');
      wind.style.setProperty('--gust',Math.min(100,Math.abs(kt)*4.55)+'%');
      html('front',t.forecast);
      wind.classList.toggle('gust',t.forecast.startsWith('Gust'));
    }
    const blind=!resolves(r.D,r.t,t.dx,t.dz);
    const night=nightWatch(r.D);
    $('lowVis').hidden=!(t.bank>.41);
    $('hud').classList.toggle('night',night);
    const {tier,started}=r.swing;
    $('pip').classList.toggle('caution',tier===1);
    $('pip').classList.toggle('alarm',tier===2);
    html('scopeName',['Spreader cam','Watch sway','Swing alarm'][tier]);
    const flash=tier===2?Math.max(0,1-(r.t-started)/.96):0;
    $('hud').classList.toggle('alarm',flash>0);
    if(flash)$('hud').style.setProperty('--impact',String(flash));
    $('pip').classList.toggle('blind',blind);
    $('pip').classList.toggle('fog',!$('lowVis').hidden);
    html('rate',(r.Lv<-.005?'↑ ':r.Lv>.005?'↓ ':'')+Math.abs(r.Lv).toFixed(2)+' m/s');
    $('rate').classList.toggle('danger',t.dz<(t.o?4:.6)&&r.Lv>(!t.o?.4:t.o.type==='yacht'?.4:1));
    // Near a seat or a pickup, show the actual lateral speed.
    // A stationary trolley can still have a fast-moving container.
    const near=!t.ready&&!blind&&Math.abs(t.dx)<4.1&&t.dz<6;
    const lateral=Math.abs(t.speed);
    html('drift',near?'↔ '+magnitude(lateral,t.o?.5:.4)+' m/s':'');
    $('drift').classList.toggle('warn',!!near&&lateral>=(t.o?.5:.4));
    html('clasp',t.ready?(t.o?(r.touchdown?.wide?'Wide':'Seated'):'Ready'):t.guide?(t.binding?'Binding':'In guides'):t.o?'Locked':'');
    $('clasp').classList.toggle('warn',t.wide||t.binding);
    $('lee').hidden=t.shelter<.42||!t.o||t.ready;
    const cell=(name,n,color)=>'<span class="'+color+'"><small>'+name+'</small> '+n+' m</span>';
    const guideLip=!t.o&&t.m.source==='hold'&&t.dz<1.8&&Math.abs(t.dx)>.14&&!t.ready;
    $('meters').classList.toggle('rail',!t.metres);
    html('meters',!t.metres?lampStrip(r.xt):cell('Δx',offsetText(t),t.wide?'warn':guideLip?'gold':t.aligned?'mint':near?'gold':'')+cell('Δh',metric(t.dz,Math.abs(t.dz)<1?2:1),t.ready?'mint':''));
    const g=r.landed&&r.touchdown;
    const feedback=g?.wide?'Wide · '+centimetres(g.offset)+' · No Clean star':g?(g.hard?'Hard landing · '+g.speed.toFixed(1)+' m/s · ':'')+
      gradeText[g.grade]+' · '+centimetres(g.offset)+(g.bonus?' · +10 pts':''):
      r.msgT>0&&!t.ready?r.msg:'';
    html('feedback',feedback);
    $('feedback').className=g?(g.hard||!g.grade?'warn':g.grade===2?'mint':'gold'):r.msgKind==='warn'?'warn':r.msgKind==='good'?'mint':'';
    html('prompt',order(sim,t,view));
    $('prompt').className=t.wide?'retry':t.ready?'ready':'';
    const j=sim.joy;
    $('stick').hidden=!j;
    if(j){
      const bound=x=>Math.max(-90,Math.min(90,x));
      $('stick').style.left=j.x0+'px';$('stick').style.top=j.y0+'px';
      const x=bound(j.x-j.x0),y=bound(j.y-j.y0);
      $('stick').firstChild.style.transform='translate('+x+'px,'+y+'px)';
      $('stick').lastChild.style.transform='rotate('+Math.atan2(y,x)+'rad) scaleX('+Math.hypot(x,y)+')';
    }
    // One layout read supplies both the WebGL viewport and the edge cue.
    const rect=$('inset').getBoundingClientRect();
    const half=scopeHeight(t)*.5*Math.round(rect.width)/Math.max(1,Math.round(rect.height));
    html('direction',!blind&&!t.guide&&Math.abs(t.dx)>half?arrow(t.dx):'');
    $('direction').className=(t.dx>0?'left':'right')+(t.o?' loaded':'');
    return rect;
  }
  return {update,config};
}
