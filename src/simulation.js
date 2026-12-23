import {tutorial} from './readout.js';
import {newSpotter,spotterTick} from './spotter.js';
import {newSwing,watch,swingReport} from './swing.js';
import {breeze,shadow,forecast} from './weather.js';
export {breeze} from './weather.js';
import {faces,constrain,RIM} from './contact.js';
import {precision,landing,shiftPrecision,gradeText,centimetres} from './precision.js';
import {rounds,manifest,TZ,BW,TH,DR,LANES,PANEL} from './rounds.js';

export const DT=1/240, RATE=1.5, JR=90;
const G=9.81, clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const panelOf=c=>c<=-2?0:c>=2?2:1;
export const throwAxis=v=>{
  v=clamp(v/JR,-1,1);
  return Math.abs(v)<.06?0:Math.sign(v)*((Math.abs(v)-.06)/.94)**1.6;
};

export function simulation({emit=()=>{},drive=null}={}) {
  let R, keys={}, joy=null, assist=false, easy=false, mouseMode=false, residue=0;
  const metres=()=>easy||tutorial(R.D);
  function assists(){
    R.swayUsed||=assist;R.easyUsed||=easy;
    R.usedAssist||=assist||easy;
  }
  const cur=()=>R.moves[R.mi];
  const toW=(xs,zs)=>({x:xs+(zs-DR)*Math.sin(R.th),z:(zs-DR)*Math.cos(R.th)-xs*Math.sin(R.th)});
  const shipZ=(xs,zs)=>toW(xs,zs).z;
  const deckTop=c=>10.2+R.deck[c].length*TH;
  const holdTop=c=>1+R.hold[c].length*TH;
  const hook=()=>({x:R.xt+R.L*Math.sin(R.phi),z:TZ-R.L*Math.cos(R.phi)});
  const vx=()=>R.v+R.L*R.phiv*Math.cos(R.phi);
  const wind=()=>breeze(R.D,R.t);
  function moment(){
    let M=0;
    for(let c=-4;c<=4;c++)for(const o of R.deck[c])M+=o.wt*c*BW;
    for(let c=-3;c<=3;c++)for(const o of R.hold[c])M+=o.wt*c*BW;
    R.covers.forEach((o,p)=>{if(o)M+=o.wt*PANEL[p]});
    return M;
  }
  function restart(D=rounds[0]){
    keys={}; joy=null; residue=0;
    R={...manifest(D),mi:0,xt:24.5,v:0,L:TZ-4.6-.3-2,Lv:0,phi:0,phiv:0,carry:null,
      landed:false,touchdown:null,firstImpact:null,t:0,started:false,bumps:0,hard:0,msg:'',msgT:0,done:false,th:0,M0:0,heel:0,fromHeel:0,toHeel:0,heelAt:-10,
      alarms:0,alarmSeconds:0,swing:newSwing(),spot:newSpotter(D),shelter:0,_bumpCD:0,lastContact:-1,scrape:false,guide:null,binding:false,lastBind:-10,contact:null,usedAssist:false,easyUsed:false,swayUsed:false,flash:0,stops:[]};
    if(R.trucks[1].obj&&!R.trucks[1].arriving)R.L=TZ-4.6-.3-R.trucks[1].obj.h;
    R.M0=moment();
    roll();
    emit('reset',R);
  }
  // Hold the live manifest (including object identity), the sub-tick
  // residue and continuous contact while the dawn menu is on screen.
  function park(){
    const cargo=R,phase=residue;
    restart();
    return ()=>{R=cargo;residue=phase;keys={};joy=null};
  }
  function roll(){
    const next=(moment()-R.M0)/22000,s=R.D.swell;
    // A change in displacement takes a few seconds to settle. Applying
    // the equilibrium heel in one tick can drive an adjacent face through
    // the newly-locked box, particularly between tall outboard stacks.
    if(next!==R.toHeel){R.fromHeel=R.heel;R.toHeel=next;R.heelAt=R.t}
    const u=Math.min(1,(R.t-R.heelAt)/2.85);
    R.heel=R.fromHeel+(R.toHeel-R.fromHeel)*u*u*(3-2*u);
    R.th=R.heel+(s*Math.PI/180)*Math.sin(R.t*2*Math.PI/9+.5)+(s*.4*Math.PI/180)*Math.sin(R.t*2*Math.PI/3.7);
  }
  function say(message,seconds=3,kind='info'){
    R.msg=message;R.msgT=seconds;R.msgKind=kind;
  }
  function surfaceUnder(x0,x1,obj){
    let best=-2,what='water';
    const ov=(a0,a1)=>Math.min(x1,a1)-Math.max(x0,a0);
    const xm=(x0+x1)/2, wide=obj&&obj.type!=='box';
    for(let c=-4;c<=4;c++){
      const cx=c*BW;
      if(ov(cx-BW/2,cx+BW/2)<=.12)continue;
      let zs;
      if(R.deck[c].length||Math.abs(c)===4)zs=deckTop(c);
      else{
        const p=panelOf(c);
        if(R.covers[p]&&R.covers[p].where!=='off')zs=10.2;
        else if(wide)zs=9.4;
        else zs=Math.round(xm/BW)===c&&Math.abs(xm-c*BW)<.5?holdTop(c):RIM;
      }
      const z=shipZ(cx,zs);
      if(z>best){best=z;what={k:'ship',c,zs}}
    }
    for(const d of [-1,1])if(ov(d*11.725-.475,d*11.725+.475)>0){
      const z=shipZ(d*11.7,10.6);
      if(z>best){best=z;what='rail'}
    }
    if(ov(12.7,70)>0&&3>best){best=3;what='quay'}
    R.trucks.forEach((t,i)=>{
      if(!t.present||t.leaving)return;
      if(ov(t.x-1.4,t.x+1.4)>.1){
        const z=4.6+(t.obj&&t.obj!==R.carry?t.obj.h:0);
        if(z>best){best=z;what={k:'truck',lane:i}}
      }
    });
    for(const q of R.quay)if(ov(q.x-q.o.w/2,q.x+q.o.w/2)>.1&&3+q.o.h>best){
      best=3+q.o.h;what={k:'quayobj'};
    }
    return {z:best,what};
  }
  function goalPos(g=cur()?.goal){
    if(!g)return null;
    switch(g.k){
      case 'truck':return {x:LANES[g.lane],z:4.6};
      case 'quay':return {x:g.x,z:3};
      case 'deck':return toW(g.c*BW,deckTop(g.c));
      case 'cover':return toW(PANEL[g.p],9.4);
    }
  }
  function objRest(o=cur()?.pick){
    if(!o)return null;
    for(const [kind,n,base] of [['deck',4,10.2],['hold',3,1]]){
      for(let c=-n;c<=n;c++){
        const stack=R[kind][c];
        if(stack.at(-1)===o)return {...toW(c*BW,base+TH*(stack.length-1)),rm:()=>stack.pop()};
      }
    }
    const p=R.covers.indexOf(o);
    if(p>=0&&o.where!=='off')return {...toW(PANEL[p],9.4),rm:()=>{o.where='off'}};
    for(const t of R.trucks)if(t.obj===o&&!t.leaving)return {x:t.x,z:4.6,arriving:t.arriving,rm:()=>{t.obj=null;t.leaving=true}};
    for(const q of R.quay)if(q.o===o)return {x:q.x,z:3,rm:()=>R.quay.splice(R.quay.indexOf(q),1)};
    return null;
  }
  function telemetry(){
    const m=cur(), h=hook(), o=R.carry, p=o?null:objRest(), g=goalPos();
    const target=o?g:p?{x:p.x,z:p.z+m.pick.h}:null;
    const bottom=h.z-.3-(o?o.h:0);
    const dx=target?h.x-target.x:0,dz=target?bottom-target.z:0;
    const limit=o?tolerance(m.goal):.35;
    const aligned=Math.abs(dx)<limit;
    // One interlock drives Space, right-click, the prompt, and the lamps.
    // Check the actual head velocity as well as the two drive speeds.
    const vertical=R.Lv*Math.cos(R.phi)-R.L*Math.sin(R.phi)*R.phiv;
    const slow=Math.abs(R.v)<=.4&&Math.abs(vx())<=.4&&Math.abs(R.Lv)<=.15&&Math.abs(vertical)<=.15;
    const seated=Math.abs(dz)<=.04+1e-9;
    const ready=o?R.landed:!!p&&!p.arriving&&aligned&&seated&&slow;
    return {m,h,o,target,g,bottom,dx,dz,metres:metres(),wide:!!R.touchdown?.wide,ready,seated,slow,vertical,aligned,limit,guide:R.guide,binding:R.binding,wall:R.contact?.wall,arriving:!!p?.arriving,speed:vx(),wind:wind(),shelter:R.shelter,forecast:forecast(R.D,R.t)};
  }
  function place(o,g){
    if(g.k==='truck'){
      const t=R.trucks[g.lane];t.obj=o;
      // 500 ms real time at 1.5x. Use the simulation clock so pauses and
      // deterministic replays cannot strand a chassis under the spreader.
      t.depart=R.t+.5*RATE;
    }else if(g.k==='quay')R.quay.push({o,x:g.x});
    else if(g.k==='deck')R.deck[g.c].push(o);
    else if(g.k==='cover')o.where='on';
  }
  function space(){
    if(R.done)return;
    const {h,o,ready,dx,aligned,slow}=telemetry();
    if(!o){
      const pick=cur().pick,rest=objRest(pick);
      if(!rest)return say('That box is blocked.');
      if(rest.arriving)return say('Wait for the chassis to stop.',2,'warn');
      const top=rest.z+pick.h;
      if(!ready){
        if(!aligned)return say('Move '+(metres()?Math.abs(dx).toFixed(2)+' m ':'')+(dx>0?'left.':'right.'),2,'warn');
        if(Math.abs(R.v)>.4)return say('Stop the trolley before locking.',2,'warn');
        if(!slow)return say('Let the spreader settle first.',2,'warn');
        return say('Lower the spreader onto the '+(pick.type==='yacht'?'rack':pick.type)+'.',2,'warn');
      }
      rest.rm();
      R.carry=pick; R.landed=false;R.touchdown=null;R.firstImpact=null;R.scrape=false;R._bumpCD=0;
      // The box is at rest, even if the trolley is still coasting at the
      // lock interlock. Setting angular velocity to zero here would give
      // the seated box that trolley speed, producing a phantom side hit.
      constrain(R,rest.x,rest.z,0,0);
      R.started=true;assists();
      say('Locked. Lift above the stacks.',2.5,'good');
      emit('lock',R);
    }else{
      if(!R.landed)return say('Seat the load before unlocking.',2,'warn');
      assists();
      place(o,cur().goal);
      const mark=R.touchdown||precision(dx,tolerance(cur().goal));
      const control=swingReport(R.swing.alarms,R.swing.seconds);
      R.stops.push({id:o.id,lane:cur().goal.lane,...mark,...control,t:R.t});
      R.swing=newSwing();
      R.touchdown=null;R.firstImpact=null;
      R.carry=null;R.shelter=0; R.landed=false;R.scrape=false; R.L-=.3; R.flash=1; R.mi++;
      emit('unlock',R);
      if(R.mi>=R.moves.length){
        R.done=true;
        const swing=swingReport(R.alarms,R.alarmSeconds);
        const wide=R.stops.filter(s=>s.wide).length,clean=!swing.unsafe&&!wide&&R.bumps<=1&&R.hard===0, under=R.t<=R.D.par;
        R.res={...shiftPrecision(R.stops),...swing,assisted:R.usedAssist,wide,t:R.t,mph:R.moves.length/(R.t/3600),stars:1+Number(clean)+Number(under),clean,under};
        R.res.points=Math.max(0,R.res.points-swing.penalty);
        emit('done',R);
      }else{
        const next=cur();
        if(next.pickLater!=null){
          // The export returns on a new truck in the first vacated lane.
          const truck=R.trucks[next.lane];
          Object.assign(truck,{obj:next.pick,off:-30,arriving:true,present:false,leaving:false,depart:null});
          emit('arrival',R);
        }
        say((mark.wide?'Wide · Clean star lost':gradeText[mark.grade])+' · '+centimetres(mark.offset)+(mark.bonus?' · +10 pts':''),2.1,mark.grade?'good':'info');
      }
    }
  }
  function trucks(dt){
    R.trucks.forEach((t,i)=>{
      if(t.depart!=null&&R.t>=t.depart){t.leaving=true;t.depart=null}
      if(t.leaving){
        const stop=R.D.truckStop;
        if(stop!=null){
          // Ease away as the hook clears. Brake at 2.5 m/s² for the
          // dispatch line and wait there while other lanes are served.
          const braking=Math.sqrt(5*Math.max(0,stop-t.off));
          t.exitSpeed=Math.min(4.5,(t.exitSpeed||0)+2.4*dt,braking);
          t.off=Math.min(stop,t.off+dt*t.exitSpeed);
          return;
        }
        t.off+=dt*6;
        if(t.off>40){
          t.present=false;t.leaving=false;t.obj=null;
          // Lane 3 is on the card twice. Bring a new empty chassis in from astern.
          if(R.moves.slice(R.mi).some(m=>m.goal.k==='truck'&&m.goal.lane===i)){
            t.arriving=true;t.off=-40;
          }
        }
      }
      if(t.arriving){t.off=Math.min(0,t.off+dt*8);if(t.off===0){t.arriving=false;t.present=true}}
    });
  }
  const tolerance=g=>g.k==='quay'?1.2:g.k==='cover'?.45:.3;
  function contact(previous){
    const h=hook(),o=R.carry;
    const f=faces(R,h,previous);
    const binding=!!(f.guide?.side&&Math.abs(R.xt-f.x)>.44);
    R.guide=f.guide;
    if(binding&&!R.binding&&R.t-R.lastBind>5){
      R.lastBind=R.t;
      say('Guides binding · Hoist clear before travelling.',2.6,'warn');
      R.guideMessage=R.msg;emit('bind',R);
    }
    if(!f.guide&&R.guideMessage&&R.msg===R.guideMessage)R.msgT=0;
    R.binding=binding;
    R.contact=f.supported||f.wall||f.guide?f:null;
    if(!o){
      if(f.supported){
        R.L-=(f.top-f.z)/Math.max(.1,Math.cos(R.phi));
        R.phiv*=.6;
        if(R.Lv>0)R.Lv=0;
      }
      return;
    }
    const gp=goalPos(),off=Math.abs(f.x-gp.x),speed=Math.abs(vx());
    if(R.landed){
      if(f.z>gp.z+.05||R.Lv<0){
        R.landed=false;R.touchdown=null;
      }else{
        // A seated box is supported by the pins until it is lifted.
        constrain(R,gp.x+R.seatX,gp.z,0,0);
        return;
      }
    }
    const down=R.Lv,overSeat=off<tolerance(cur().goal)&&Math.abs(f.top-gp.z)<.35;
    const onGoal=down>=0&&f.supported&&overSeat&&speed<.5;
    // A lateral skid can settle onto the same pins a few ticks after
    // first impact. The support impulse must not erase the drop speed.
    if(down<0||!overSeat||f.z>gp.z+.025)R.firstImpact=null;
    if(f.supported){
      if(overSeat&&down>=0)R.firstImpact??=down;
      if(onGoal){
        const impact=R.firstImpact;
        const hard=impact>(o.type==='yacht'?.4:1);
        R.touchdown={...landing(o.type,off,speed,impact,R.phi),hard,speed:impact,at:R.t};
        if(hard){R.hard++;say('Hard landing · '+impact.toFixed(1)+' m/s',3,'warn')}
        else say(gradeText[R.touchdown.grade]+(mouseMode?'. Right-click to unlock.':'. Space to unlock.'),3,'good');
        R.seatX=f.x-gp.x;R.landed=true;
        constrain(R,f.x,gp.z,0,0);
        emit(hard?'hard':'land',R);
      }else{
        // Support cancels descent. Leave the tangential motion available
        // for easing off a missed seat or moving over the end of a stack.
        R.L-=(f.top-f.z)/Math.max(.1,Math.cos(R.phi));
        R.Lv=Math.min(0,R.Lv);
        R.phiv*=.988;
      }
    }
    const striking=(f.wall&&(f.hit>=.3||down>.05&&!f.corner))||
      (f.supported&&!onGoal&&(down>.05||speed>=.3));
    if(f.wall||f.supported||R.scrape&&f.near){
      if(striking&&!R.scrape&&!onGoal&&R._bumpCD<=0){
        R.bumps++;R._bumpCD=2;R.scrape=true;
        say(f.wall?'CLANG · Stack side. Ease away.':f.what==='water'?'CLANG · Lift clear of the Bay.':
          Math.abs(f.top-gp.z)<.35&&off<2?'CLANG · '+(speed>=.5?'Still moving.':metres()?'Missed by '+off.toFixed(2)+' m.':'Off the pins.'):
          'CLANG · Lift clear before travelling.',3,'warn');
        emit('clang',R);
      }
      R.lastContact=R.t;
    }else if(R.t-R.lastContact>.18)R.scrape=false;
  }
  function axes(){
    if(drive)return drive;
    if(mouseMode&&joy)return {u:throwAxis(joy.x-joy.x0),h:throwAxis(joy.y-joy.y0),fine:false};
    return {u:+!!keys.ArrowRight-!!keys.ArrowLeft,h:+!!keys.ArrowDown-!!keys.ArrowUp,fine:!!keys.Shift};
  }
  function tick(){
    const dt=DT;
    if(R.done)return;
    if(R.msgT>0)R.msgT-=dt;
    R.flash=Math.max(0,R.flash-dt);
    const previous=hook();previous.th=R.th;previous.dt=dt;
    const {u,h,fine}=axes();
    if(u||h)R.started=true;
    if(R.started){R.t+=dt;assists()}
    const A=fine?.8:1;
    const dv=clamp(u*(fine?.5:4)-R.v,-A*dt,A*dt),a=dv/dt;
    R.v+=dv;R.xt+=R.v*dt;
    if(R.xt<-19){R.xt=-19;R.v=0}
    if(R.xt>48){R.xt=48;R.v=0}
    const lmax=R.carry?(fine?.3:1.6):(fine?.4:2.5);
    R.Lv+=clamp(h*lmax-R.Lv,-3*dt,3*dt);
    if(R.landed&&R.Lv>0)R.Lv=0;
    R.L+=R.Lv*dt;
    if(R.L<2.5){R.L=2.5;R.Lv=0}
    roll();
    let aw=0;
    if(!R.landed){
      const o=R.carry,ambient=wind();
      R.shelter=o?shadow(R,previous.x,previous.z-.3-o.h,ambient):0;
      aw=o?ambient*o.windK*(1+(o.type!=='box'?.6:0))*(1-R.shelter):ambient*.05;
      const c=assist?1.6:.035;
      // Semi-implicit Euler in the trolley plane, identical to the prototype.
      const acc=(-G*Math.sin(R.phi)-a*Math.cos(R.phi)+aw*Math.cos(R.phi)-2*R.Lv*R.phiv)/R.L-c*R.phiv;
      R.phiv+=acc*dt;R.phi+=R.phiv*dt;
    }
    contact(previous);
    watch(R,dt,a,aw,emit);
    if(R._bumpCD>0)R._bumpCD-=dt;
    trucks(dt);
    if(R.spot)spotterTick(R,telemetry,emit,RATE);
  }
  function step(seconds=DT){
    if(!Number.isFinite(seconds)||seconds<0)throw new RangeError('Step takes simulated seconds');
    residue+=seconds/DT;
    const n=Math.floor(residue+1e-9);residue-=n;
    for(let i=0;i<n&&!R.done;i++)tick();
  }
  function setKeys(next={}){
    if(Array.isArray(next))next=Object.fromEntries(next.map(k=>[k,true]));
    const press=!!(next.Space||next[' '])&&!(keys.Space||keys[' ']);
    keys={...next};
    if(press)space();
  }
  restart();
  return {
    get state(){return R},get keys(){return keys},get assist(){return assist},set assist(a){assist=!!a;if(R.started&&!R.done)assists()},
    get easy(){return easy},set easy(a){easy=!!a;if(R.started&&!R.done)assists()},
    get mouseMode(){return mouseMode},set mouseMode(m){mouseMode=!!m;joy=null},
    get joy(){return joy},set joy(j){joy=j},
    step,tick,setKeys,space,park,restart,hook,goalPos,objRest,telemetry,surfaceUnder,axes,toW,
    frame(elapsed){step(Math.max(1,Math.round(Math.min(.05,elapsed)*RATE*240))*DT)}
  };
}
