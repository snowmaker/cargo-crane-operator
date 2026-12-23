// A day is defined in UTC. Drawing the manifest uses no wall clock,
// mutable game state, storage or platform randomness beyond that key.
import {COVER_T,LAYDOWN,BW,LANES,TZ,inbound,outbound,openCover,closeCover} from './rounds.js';
import {simulation} from './simulation.js';

const millis=86400000,epoch=Date.UTC(2026,0,1);
export const utcDate=(at=Date.now())=>new Date(at).toISOString().slice(0,10);
export const utcLabel=date=>new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{
  timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
const imports=['Coffee','Ceramics','Textiles','Rice','Cocoa','Tea','Bikes','Tools','Ginger'];
const exports=['Wine','Almonds','Citrus','Walnuts','Apples','Prunes','Cotton','Hay','Pears'];
const names={
  import:['Pacific inbound','Across the Bay','West channel','Outer harbor'],
  export:['Valley harvest','Outbound cargo','California coast','Bay to sea'],
  relay:['Quick exchange','Two-way trade','Turnaround','Port exchange'],
  hatch:['Below the deck','Under the hatch','Into the hold','Lower tiers'],
  yacht:['Special delivery','The Blue Heron','Precious cargo','Wide load']
};
const skyNames={dawn:'Dawn',day:'Afternoon',gold:'Golden hour',night:'Midnight'};
export function weatherText(D){
  return [skyNames[D.sky],D.fog>.67?'Fog':D.fog?'Mist':null,
    D.wind>.7?'Strong gusts':D.wind>.45?'Steady west wind':D.wind?'Light wind':'Calm'].filter(Boolean).join(' · ');
}
export function seedFor(date){
  const day=Date.parse(date+'T00:00:00Z');
  if(!Number.isFinite(day)||utcDate(day)!==date)throw RangeError('Expected a UTC day in YYYY-MM-DD format');
  const n=(day-epoch)/millis+1;
  // Scramble adjacent dates so the job type does not run in streaks.
  let seed=(n+314159)>>>0;
  seed=Math.imul(seed^(seed>>>16),0x7feb352d);
  seed=Math.imul(seed^(seed>>>15),0x846ca68b);
  seed=(seed^(seed>>>16))>>>0;
  return {seed:seed%2147483646+1,serial:n};
}
export function dailyShip(date=utcDate()){
  const {seed,serial}=seedFor(date);
  let state=seed;
  const u=()=>((state=state*16807%2147483647)/2147483647);
  const rand=n=>Math.floor(n*u());
  const pick=a=>a[rand(a.length)];
  function shuffled(a){
    const b=[...a];
    for(let i=b.length-1;i>0;i--){const k=rand(i+1);[b[i],b[k]]=[b[k],b[i]]}
    return b;
  }
  const draw=rand(100);
  const kind=draw<9?'yacht':draw<23?'hatch':draw<51?'export':draw<65?'relay':'import';
  const number={import:1,export:2,hatch:3,yacht:4,relay:2}[kind];
  const name=pick(names[kind]);
  const sky=pick(['dawn','day','gold','night','day','dawn','gold']);
  const fog=sky==='night'?pick([.54,.72,.91,1]):u()<.19?pick([.19,.36,.52]):0;
  const special=kind==='yacht'||kind==='hatch';
  const swell=pick(special?[.21,.26,.31,.34]:[.19,.25,.32,.38,.47,.56]);
  const wind=pick(special?[.16,.26,.34,.43,.51]:[0,.12,.24,.38,.53,.67,.82,.95,1]);
  const lanes=shuffled([0,1,2]),rows=shuffled([-4,-3,-2,-1,0,1,2,3,4]);
  const heights=Array.from({length:9},(_,i)=>special&&i>=3&&i<=5?0:2+rand(3));
  const loads=[],tasks=[],cargo=[];
  const incoming=shuffled(imports),outgoing=shuffled(exports);
  let later=null,brief,task;
  const crate=out=>[13+rand(14),(out?outgoing:incoming).pop()];
  function discharge(row,lane,source='deck'){
    tasks.push(inbound(row,lane,source));cargo.push(crate(false));
  }
  function load(lane,row,delay=false){
    const unit=crate(true);
    if(delay)later=unit;else loads[lane]=unit;
    tasks.push(outbound(lane,row,delay));cargo.push(unit);
    heights[row+4]=1+rand(3);
  }
  if(kind==='yacht'){
    const lane=lanes[0];
    task='Special lift';
    brief='Move the yacht from lane '+(lane+1)+' to the center hatch. Lower it below 0.4 m/s.';
    loads[lane]='rack';tasks.push(outbound(lane,0));cargo.push([18,'Motor yacht']);
  }else if(kind==='hatch'){
    const cells=shuffled([-1,0,1]);
    task='Below deck';
    const count=1+rand(2);
    brief='Park the cover behind the legs. Lift '+(count===1?'one import':'two imports')+' from the hold and refit the cover.';
    tasks.push(openCover());cargo.push([COVER_T,'Hatch cover']);
    for(let i=0;i<count;i++)discharge(cells[i],lanes[i],'hold');
    tasks.push(closeCover());cargo.push([COVER_T,'Hatch cover']);
  }else if(kind==='relay'){
    task='Exchange';
    brief='Load two exports from the trucks, then bring an import back for the remaining driver.';
    load(lanes[0],rows[0]);load(lanes[1],rows[1]);discharge(rows[2],lanes[2]);
  }else{
    const count=2+rand(3);
    const out=kind==='export';
    task=out?'Export':'Discharge';
    brief=out?'Take the California exports from the trucks and land on the deck cones.':
      'Lift the marked deck imports onto the waiting chassis in order.';
    if(count===4)brief+=out?' A fourth truck is on its way.':' A fresh truck will return to lane '+(lanes[0]+1)+'.';
    for(let i=0;i<count;i++){
      if(out)load(lanes[i%3],rows[i],i===3);
      else discharge(rows[i],lanes[i%3]);
    }
  }
  // A reachable top face can still be an unreasonable daily pick when
  // boxed in on both sides. Schedule the working rows like the career
  // ship. Leave at most one tier of shoulder at the instant of service.
  // A strong westerly or two high neighbours need an open lifting side.
  if(!special)fitProfiles(heights,tasks,wind);
  const D={
    daily:true,date,serial,seed,number,kind,name,sky,wind,swell,fog,task,brief,
    moves:tasks,cargo,heights,
    setup(r,{deck,trucks,box,yacht}){
      deck(heights);
      trucks(loads.map(unit=>unit==='rack'?yacht():unit&&box(...unit)),!!loads.length&&kind!=='yacht');
      if(later)r.later.push(box(...later));
      for(const [i,m] of tasks.entries()){
        if(m.source==='deck'||m.source==='hold'){
          const obj=r[m.source][m.row].at(-1);
          [obj.wt,obj.cargo]=cargo[i];
        }
      }
    }
  };
  D.par=dailyPar(D);
  validateDaily(D);
  return D;
}

function fitProfiles(heights,moves,wind){
  for(let pass=0;pass<=moves.length;pass++){
    const current=heights.slice();
    for(const m of moves){
      const i=m.row+4,load=m.source==='truck';
      const a=current[i-1]||0,b=current[i+1]||0;
      const shoulder=Math.max(a,b)-1;
      const floor=load?Math.min(3,Math.max(shoulder,Math.min(a,b))):
        Math.max(shoulder,wind>.7?Math.max(a,b):Math.min(a,b));
      heights[i]=Math.max(heights[i],floor);
      current[i]=heights[i]+(load?1:-1);
    }
  }
}

// Estimate service time from reach, empty return and weather. Round up to
// the same five-second increments as the calibrated career cards.
export function dailyPar(D){
  let total=0,at=24.5;
  for(const m of D.moves){
    const from=m.source==='truck'?LANES[m.lane]:m.source==='quay'?LAYDOWN:m.row*BW;
    const to=m.goal.k==='truck'?LANES[m.goal.lane]:m.goal.k==='quay'?LAYDOWN:m.goal.k==='cover'?0:m.goal.c*BW;
    const range=Math.abs(from-at)+Math.abs(to-from);
    total+=21.1+.206*range+(m.source==='hold'?13:m.source==='cover'||m.source==='quay'?16:0);
    if(m.pickLater!=null)total+=3.75;
    at=to;
  }
  const margin=1.31+.126*D.wind+.08*D.fog+.154*(D.swell-.2);
  // The reach model omits the last correction, which takes longest
  // when steering between stacks. Give mixed cards the same time as a
  // discharge. A rack gets room to settle before the soft touch.
  const adjustment={import:1.25,relay:1.25,export:1.31,hatch:1.11,yacht:1}[D.kind];
  const extra=D.kind==='yacht'?58:0;
  // Hold the five-minute daily ceiling even when both hold cells
  // are outboard and poor visibility adds time to every crossing.
  return Math.min(300,Math.ceil((total*margin*adjustment+extra)/5)*5);
}


// Validate every card before offering it. A separate, disposable manifest
// uses the real rest, goal and collision queries at level trim. This checks
// stack access and a clear vertical corridor, not player swing or timing.
export function validateDaily(D){
  const check=(ok,why)=>{if(!ok)throw Error('Daily '+D.date+' · '+why)};
  check(D.moves.length>0&&D.moves.length<=4,'move count');
  check(D.par>=50&&D.par<=300&&D.par%5===0&&Number.isFinite(D.par),'par');
  const game=simulation();
  game.restart(D);
  const r=game.state;
  r.th=0;
  // A new chassis takes 0.75 s to release, 40/6 s to exit, and 40/8 s
  // to drive in. Reuse only after two intervening calls in other lanes.
  const used=new Map(),released=new Set();
  let cover;
  for(const [i,m] of r.moves.entries()){
    r.mi=i;
    const o=m.pick,g=m.goal;
    check(!released.has(o)||o===cover,'already delivered');
    const lane=g.k==='truck'?g.lane:m.source==='truck'?m.lane:null;
    if(lane!=null){
      const truck=r.trucks[lane];
      check(!!truck,'lane');
      if(used.has(lane)){
        const prev=used.get(lane);
        check(i-prev>=3,'truck turnover');
        const first=r.moves[prev];
        if(g.k==='truck'){
          check(first.goal.k==='truck','unplanned inbound truck');
          truck.obj=null;
        }else{
          check(m.pickLater!=null&&first.source==='truck','missing delayed truck');
          check(!truck.obj&&r.later[m.pickLater]===o,'delayed truck assignment');
          truck.obj=o;
        }
      }else check(m.pickLater==null,'early replacement');
      used.set(lane,i);
      truck.present=true;truck.leaving=truck.arriving=false;truck.off=0;
      check(g.k==='truck'?!truck.obj:truck.obj===o,'truck cargo');
    }
    if(m.source==='hold')check(cover&&Math.abs(m.row)<=1,'closed hatch');
    if(m.source==='cover'||m.source==='quay'||o.type==='yacht'){
      check([-1,0,1].every(k=>r.deck[k].length===0),'blocked wide lift');
    }
    if(m.source==='quay')check(o===cover&&r.quay.length===1,'wrong cover');
    if(o.type==='box'&&m.source!=='hold'){
      const shoulder=Math.max(r.deck[m.row-1]?.length||0,r.deck[m.row+1]?.length||0);
      check(r.deck[m.row].length>=shoulder-1,'deep stack pocket');
    }
    const p=game.objRest(o);
    check(p&&!p.arriving,'blocked pick');
    const pick=game.surfaceUnder(p.x-1.225,p.x+1.225,null);
    check(Math.abs(pick.z-p.z-o.h)<.01,'unreachable load');
    p.rm();r.carry=o;
    const q=game.goalPos(g),edge=o.w/2;
    const surface=game.surfaceUnder(q.x-edge,q.x+edge,o);
    check(Math.abs(surface.z-q.z)<.01,'blocked goal');
    const clearance=game.surfaceUnder(Math.min(p.x,q.x)-edge,Math.max(p.x,q.x)+edge,o);
    check(clearance.z+o.h+.3+.36<TZ-2.5,'insufficient hoist clearance');
    if(g.k==='truck'){
      r.trucks[g.lane].obj=o;
    }else if(g.k==='deck'){
      check(r.deck[g.c].length<5,'too many tiers');
      r.deck[g.c].push(o);
    }else if(g.k==='quay'){
      check(!cover&&o.type==='cover'&&q.x>34,'laydown');
      cover=o;r.quay.push({o,x:g.x});
    }else{
      check(cover===o&&g.k==='cover'&&r.covers[g.p]===o,'coaming');
      cover=null;o.where='on';
    }
    released.add(o);r.carry=null;
  }
  check(!cover&&!r.quay.length&&r.covers.every(x=>x.where!=='off'),'unsecured hatch');
  return true;
}

