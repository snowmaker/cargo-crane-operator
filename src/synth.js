// Procedural berth sound. Uses the Web Audio clock, independent of physics
// substeps and draw speed. An OfflineAudioContext can run the same mixer.
export function soundstage(ctx, random=Math.random){
  const clock=()=>ctx.currentTime;
  const wire=(node,out)=>{node.connect(out);return node};
  const fader=(out,level=1)=>{const n=wire(ctx.createGain(),out);n.gain.value=level;return n};
  const pan=(out,pos)=>{const n=wire(ctx.createStereoPanner(),out);n.pan.value=pos;return n};
  function filter(out,type,hz,q=.75){
    const n=wire(ctx.createBiquadFilter(),out);
    n.type=type;n.frequency.value=hz;n.Q.value=q;return n;
  }
  // Leave headroom for a steel-on-steel strike over the motor and sea.
  const master=fader(ctx.destination,0),limit=wire(ctx.createDynamicsCompressor(),master);
  limit.threshold.value=-10;limit.knee.value=8;limit.ratio.value=6;
  limit.attack.value=.002;limit.release.value=.154;
  const mix=filter(limit,'highpass',38,.64),motion=fader(mix),outside=fader(mix);
  const steel=fader(mix),communications=fader(mix);
  // Two short, dull returns from the edge of the quay and ship's side.
  for(const [at,level,position] of [[.057,.155,-.62],[.119,.092,.48]]){
    const delay=wire(ctx.createDelay(.2),filter(fader(pan(mix,position),level),'lowpass',1840));
    delay.delayTime.value=at;steel.connect(delay);
  }
  const noise=ctx.createBuffer(1,Math.ceil(3.31*ctx.sampleRate),ctx.sampleRate);
  const raw=noise.getChannelData(0);
  for(let i=0;i<raw.length;i++)raw[i]=2*random()-1;
  function air(out,at,seconds){
    const src=wire(ctx.createBufferSource(),out);
    src.buffer=noise;src.loop=true;src.start(at,random()*noise.duration);
    if(seconds)src.stop(at+seconds+.05);
  }
  function osc(out,hz,at=0,type='sine'){
    const o=wire(ctx.createOscillator(),out);
    o.type=type;o.frequency.value=hz;o.start(at);return o;
  }
  function lfo(param,hz,width){
    return osc(fader(param,width),hz);
  }
  function envelope(out,at,peak,seconds,rise=.004,hold=0){
    const node=fader(out,0),v=node.gain;
    v.setValueAtTime(0,at);
    v.linearRampToValueAtTime(peak,at+rise);
    if(hold)v.setValueAtTime(peak,at+rise+hold);
    v.exponentialRampToValueAtTime(.00001,at+seconds);
    v.setValueAtTime(0,at+seconds+.003);
    return node;
  }
  function note(out,at,hz,peak,duration,endHz=hz,rise=.004,hold=0,type){
    const o=osc(envelope(out,at,peak,duration,rise,hold),hz,at,type);
    if(endHz!==hz){
      o.frequency.setValueAtTime(hz,at);
      o.frequency.exponentialRampToValueAtTime(endHz,at+duration*.56);
    }
    o.stop(at+duration+.01);return o;
  }
  function shush(out,at,hz,peak,seconds,rise=.004,q=.8){
    const b=filter(envelope(out,at,peak,seconds,rise),'bandpass',hz,q);
    air(b,at,seconds);return b;
  }
  function bed(out,hz,level,q,rate){
    const gain=fader(out,level);
    lfo(gain.gain,rate,.17*level);lfo(gain.gain,rate*.5621,.125*level);
    air(filter(gain,'bandpass',hz,q),0);
  }
  // Transformer vibration and idling blowers just behind the operator.
  for(const [hz,level] of [[59.94,.022],[119.89,.017],[120.42,.007],[239.7,.0034]])
    osc(fader(motion,level),hz);
  bed(pan(motion,.38),168,.081,1.21,.19);
  // Water in the gap between the hull and fenders, with two uncorrelated
  // higher wash bands. No stationary white-noise track.
  bed(pan(outside,-.65),318,.087,.85,.113);
  bed(pan(outside,-.41),1251,.021,.72,.254);
  bed(pan(outside,.57),733,.031,1.3,.182);
  function drive(pos,ratios){
    const gain=fader(pan(motion,pos),0);
    const tones=ratios.map(([n,vol])=>({n,freq:osc(fader(gain,vol),60*n).frequency}));
    const gearbox=filter(fader(gain,.24),'bandpass',241,2.8);air(gearbox,0);
    return (at,speed,hz,load)=>{
      gain.gain.setTargetAtTime(Math.sqrt(speed)*load,at,.075);
      for(const {n,freq} of tones)freq.setTargetAtTime(hz*n,at,.06);
      gearbox.frequency.setTargetAtTime(240+speed*610,at,.08);
    };
  }
  const gust=fader(pan(outside,-.27),0);
  const windTone=filter(gust,'bandpass',376,.82);
  air(windTone,0);
  const wireHum=filter(fader(gust,.31),'bandpass',1190,4.6);
  air(wireHum,0);
  lfo(windTone.frequency,1.135,42);
  const trolley=drive(-.19,[[1,.043],[2.003,.021],[4.02,.0085],[6.98,.004]]);
  const hoist=drive(.22,[[1,.035],[1.49,.014],[2.99,.011],[5.01,.007]]);
  function motors(v,lv,loaded,at=clock()){
    const x=Math.min(1,Math.abs(v)*.25),y=Math.min(1,Math.abs(lv)/(loaded?1.6:2.5));
    trolley(at,x,82+x*158,loaded?1.1:1);
    hoist(at,y,73+Math.abs(lv)*53,loaded?1.12:.88);
  }
  function lap(at=clock()){
    const out=pan(outside,-.7+.31*random());
    const pitch=415+255*random();
    const hiss=shush(out,at,pitch,.13,1.69,.28,1.3);
    hiss.frequency.exponentialRampToValueAtTime(1310,at+1.08);
    shush(out,at+.14,pitch*3.34,.038,1.23,.18,.58);
    for(let i=0;i<6;i++){
      const hz=pitch*(.39+random()*.72);
      note(out,at+.23+random()*.72,hz,.004+random()*.005,.063+random()*.13,hz*1.43);
    }
  }
  function horn(at=clock()){
    const out=pan(outside,-.48+random()*.21);
    const hz=86+7*random();
    for(const [n,weight] of [[1,1],[1.505,.44],[2.007,.68],[2.991,.28],[4.01,.123],[5.05,.059]]){
      const f=hz*n;
      const o=note(out,at+.045*random(),f*.982,.039*weight,3.83,f,.54,1.15);
      o.frequency.linearRampToValueAtTime(f*.977,at+3.46);
    }
    shush(out,at,365,.061,3.6,.75,1.27);
  }
  function gull(at=clock()){
    const pos=random()*.85-.74;
    const pitch=815+random()*274;
    for(let j=0;j<(random()>.62?3:2);j++){
      const dur=.478-j*.061,time=at+j*.511;
      const out=pan(outside,pos+j*.094),hz=pitch*(1-j*.092);
      for(const [n,level] of [[1,.019],[2.04,.0076],[3,.003]]){
        const o=note(out,time,hz*n*.61,level/(1+j*.39),dur,hz*n*.61,.062,.113);
        for(const [t,k] of [[0,.61],[.13,1.093],[.23,1.08],[.36,1.13],[.64,.77],[.96,.64]])
          o.frequency.linearRampToValueAtTime(hz*n*k,time+t*dur);
      }
      const breath=shush(out,time,hz,.061,dur,.073,6);
      breath.frequency.exponentialRampToValueAtTime(hz*.64,time+dur*.76);
    }
  }
  function creak(tension=1,at=clock()){
    const out=pan(steel,.28-random()*.59),hz=112+random()*47;
    const b=shush(out,at,hz*3.4,.315*tension,.48,.049,5.5);
    b.frequency.exponentialRampToValueAtTime(hz*2.1,at+.38);
    const rasp=note(out,at+.026,hz*4.17,.023*tension,.367,hz*3.12,.036,.094,'triangle');
    for(let j=0;j<12;j++){
      rasp.detune.linearRampToValueAtTime(random()*121-60,at+.026+j*.026);
    }
    // Slightly irregular stick-slip pulses across the sheave.
    for(let i=0;i<9;i++){
      const k=.48+.52*Math.sin(i*.39);
      note(out,at+i*(.019+.00145*i)+random()*.005,hz*(.98+.49*k),.065*k*tension,.077,hz*.83,.003,0,'triangle');
    }
  }
  // Resonances of a full box and the higher, longer modes of the spreader.
  function strike(out,at,base,level,tail,bright){
    note(out,at,base*1.31,level*.87,.239,base*.52,.002);
    shush(out,at,bright?2850:993,level*(bright?2:1.4),.126,.002,1);
    for(const [k,g,d] of [[1,.68,.49],[1.78,.52,.63],[3.03,.32,.73],[4.47,.31,.89],[6.94,.21,.79],[10.03,.177,1],[14.44,.127,.5]]){
      const levelN=level*g*(k>3&&!bright?.31:1);
      note(out,at+.003*random(),base*k,levelN,d*tail);
    }
  }
  function hit(type,at=clock()){
    const out=pan(steel,.07);
    switch(type){
      case 'watch':case 'alarm':{
        // A sheave groans, then the glass and the steel trim answer
        // on opposite sides of the cab. Leave space for the foreman.
        const red=type==='alarm';
        creak(red?2.35:2.1,at);
        for(const side of [-1,1]){
          const trim=pan(motion,side*.64);
          for(let j=0;j<6;j++){
            const t=at+.046+.064*j+.021*random();
            shush(trim,t,side<0?1470:3150,.19,.075,.0015,2.8);
            note(trim,t,side<0?267:482,.062,.081,205,.003);
          }
        }
        if(red)for(const delay of [0,.255,.51]){
          const t=at+delay;
          note(motion,t,693,.066,.19,693,.009,.128,'triangle');
          note(motion,t,836,.048,.19,836,.008,.126);
        }
        break;
      }
      // The assisted hoist has a detent, an over-target relay and a
      // two-note cue at the leading edge of the braking sector.
      case 'aim':
        note(out,at,410,.051,.064,286);
        shush(out,at,1580,.075,.06);break;
      case 'over':
        note(out,at,653,.039,.155,658);
        note(out,at+.034,981,.021,.18);break;
      case 'cushion':
        note(out,at,740,.072,.157,740,.006,.034);
        note(out,at+.056,986,.058,.239,986,.008,.04);break;
      case 'brake':
        shush(out,at,560,.21,.27,.015,1.2);
        note(out,at,182,.078,.27,76,.013);break;
      case 'lock':case 'unlock':{
        const closing=type==='lock',f=closing?94:126;
        shush(out,at,760,.26,.31,.018,1.05);
        note(out,at,251,.036,.21,closing?370:172,.028,.035,'triangle');
        strike(pan(steel,-.29),at+.094,f,.16,.427,true);
        strike(pan(steel,.32),at+.166,f*.86,.115,.484,false);
        shush(out,at+.182,1970,.102,.33,.009,1.32);
        break;
      }
      case 'land':
        strike(out,at,72,.18,.64,false);
        strike(out,at+.063,157,.082,.326,true);break;
      case 'hard':
        strike(out,at,69,.316,1.2,false);
        strike(out,at+.042,139,.193,.83,true);
        strike(out,at+.142,84,.082,.46,false);break;
      case 'clang':
        strike(out,at,174,.289,2.25,true);
        strike(out,at+.036,81,.233,.814,false);
        note(out,at+.024,953,.087,1.72,946);
        note(out,at+.027,959,.061,1.39,953);break;
      case 'done':
        // A second distant vessel answers the last release.
        horn(at+.72);break;
    }
  }
  function squelch(at=clock(),buffer){
    const channel=filter(filter(pan(communications,.124),'highpass',390),'lowpass',2940);
    shush(channel,at,1800,.207,.141,.008,1.12);
    note(channel,at+.018,1200,.032,.102,1200,.007,.034);
    if(buffer){
      const src=wire(ctx.createBufferSource(),fader(channel,.87));
      src.buffer=buffer;src.start(at+.085);
      shush(channel,at+buffer.duration+.09,1160,.22,.183,.005,1.1);
      return src;
    }
  }
  function volume(value,at=clock()){
    master.gain.setTargetAtTime(value,at,.024);
  }
  // Schedule only short sounds. Suspending the context freezes all tails.
  let bird=4.3,ship=12.7,tide=.52,rope=0,next=0;
  let current;
  function update(r,wind=0){
    const now=clock();
    if(next>now)return;
    next=now+.031;
    const w=Math.min(1,Math.abs(wind)/2.25);
    gust.gain.setTargetAtTime(.195*Math.pow(w,.89),now,.26);
    windTone.frequency.setTargetAtTime(198+364*w,now,.24);
    wireHum.frequency.setTargetAtTime(936+1090*w,now,.31);
    if(current!==r){current=r;ship=now+(r.D?.fog?1.92:12.7)}
    motors(r.done?0:r.v,r.done?0:r.Lv,!!r.carry,now);
    if(now>=tide){lap(now);tide=now+1.81+random()*2.31}
    if(now>=bird&&!r.D?.fog){gull(now);bird=now+12.14+random()*15.92}
    if(now>=ship&&!r.done){
      horn(now);
      if(r.D?.fog){horn(now+4.27);ship=now+17+random()*15}
      else ship=now+35+random()*39;
    }
    if(now>=rope&&!r.done&&(Math.abs(r.Lv)>.35||Math.abs(r.phiv)>.075)){
      creak(r.carry?1:.57,now);rope=now+1.19+random()*2.69;
    }
  }
  return {volume,motors,hit,lap,horn,gull,creak,squelch,update};
}
