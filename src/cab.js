import {enamel} from './enamel.js';
import {station} from './operator.js';
import {anemometer} from './wind.js';
import {floorPanel} from './floor.js';
import {instruments} from './instruments.js';
// The cab uses a conventional near lens. It shares the operator's eye with
// the exterior lens but keeps depth precision for millimetre-scale fittings.
import {windows} from './glass.js';
import {T,group} from './kit.js';
import {Fabric} from './fabric.js';
import {coating,rounded,turn,fastener,button,joystick,coffee,surfaceFinish,packFittings} from './fittings.js';

const yellow=0xb27b2c,edge=0xebad48,matte=0x242627,gasket=0x161c1f,iron=0x50565a,
      wear=0x6e6152,brass=0xc99c57;
const signs=[-1,1];
function enclosure(){
  const f=new Fabric('cab-window');
  for(const side of signs){
    const pt=(u,v,w)=>[u*side,v,w];
    const hi=[1.094,.37,-1.566],lo=[.908,-1.39,-1.081];
    const along=(p,x=0,z=0)=>[(p[0]+x)*side,p[1],p[2]+z];
    f.beam(yellow,along(hi),along(lo),.102,.121);
    f.beam(edge,along(hi,-.046,.002),along(lo,-.046,.002),.018,.115);
    f.beam(0x865826,along(hi,.01,.062),along(lo,.01,.062),.081,.025);
    f.beam(gasket,along(hi,-.061,-.014),along(lo,-.061,-.014),.024,.062);
    f.beam(iron,along(hi,-.066,.006),along(lo,-.066,.006),.006,.024);
    f.beam(0x323334,along(hi,.067,.006),along(lo,.067,.006),.046,.128);
    f.beam(gasket,along(hi,.087,.013),along(lo,.087,.013),.018,.149);
    f.beam(0x434345,along(hi,.1,-.043),along(lo,.1,-.043),.008,.072);
    // Side window latches and gas-assisted stays.
    f.beam(yellow,pt(.994,-.805,-1.18),pt(1.09,-.823,-.21),.091,.081);
    f.beam(gasket,pt(.994,-.748,-1.18),pt(1.09,-.765,-.21),.048,.045);
    f.beam(iron,pt(.994,-.722,-1.18),pt(1.09,-.739,-.21),.01,.014);
    f.box(wear,...pt(.949,-.903,-1.154),.141,.182,.099);
    f.box(0x544638,...pt(.901,-.89,-1.095),.083,.146,.054);
    f.rod(iron,pt(1.022,-.796,-1.082),pt(1.012,-.936,-.671),.016,9);
    f.rod(0x282b2d,pt(1.012,-.936,-.671),pt(1.016,-1.179,-.32),.023,9);
    f.rod(gasket,pt(.956,-.784,-1.098),pt(1.04,-.784,-1.098),.043,10);
    f.rod(wear,pt(.947,-.784,-1.098),pt(.964,-.784,-1.098),.029,6);
    for(let k of [-.045,.042]){
      f.rod(iron,pt(.893,-.89+k,-1.082),pt(.893,-.89+k,-1.05),.016,6);
      f.rod(0x907e65,pt(.893,-.89+k,-1.05),pt(.893,-.89+k,-1.047),.0118,6);
      f.beam(0x272325,pt(.888,-.89+k-.006,-1.045),pt(.898,-.89+k+.006,-1.045),.0029,.0027);
    }
    // Recessed pivot, notch, and two screws on the window stay.
    f.rod(0x483a2e,pt(.945,-.784,-1.098),pt(.95,-.784,-1.098),.019,9);
    f.rod(brass,pt(.942,-.784,-1.098),pt(.945,-.784,-1.098),.015,6);
    f.beam(gasket,pt(.94,-.794,-1.094),pt(.94,-.774,-1.102),.0029);
    for(let a of [.013,.092]){
      f.rod(iron,pt(.936+a*.091,-.791,-1.091+a),pt(.928+a*.091,-.791,-1.091+a),.009,7);
    }
    // Fore sill, safety bar, glass floor and skirt.
    f.beam(matte,pt(.94,-1.212,-1.11),pt(.629,-1.21,-.326),.071,.081);
    f.beam(0x494949,pt(.711,-1.208,-1.12),pt(.531,-1.233,-.372),.022,.019);
    f.box(0x393635,...pt(.692,-1.12,-1.136),.056,.449,.053);

  }
  f.box(0x24221e,0,-.883,-1.192,1.826,.035,.032);
  f.box(0x53402f,0,-.864,-1.179,1.825,.003,.016);
  f.box(0x292827,0,-.902,-1.192,1.854,.012,.025);
  f.box(matte,0,-1.229,-1.131,1.897,.052,.113);
  return f;
}
function worktop(){
  const f=new Fabric('cab-desk');
  f.box(matte,0,-.756,-.625,.935,.122,.336);
  f.box(0x4e473a,0,-.691,-.626,.914,.015,.334);
  f.box(0x272929,0,-.692,-.796,.946,.026,.027);
  f.box(iron,0,-.716,-.484,.939,.023,.055);
  for(let s of signs){
    const x=s*.435;
    f.box(gasket,x,-.76,-.551,.188,.178,.471);
    f.box(iron,x,-.687,-.577,.192,.018,.457);
    f.box(wear,x,-.698,-.807,.201,.057,.025);
    for(let i=0;i<5;i++)f.box(matte,x,-.675,-.729+i*.039,.22,.034,.022);
    f.beam(matte,[s*.22,-.697,-.739],[s*.329,-1.191,-.691],.088,.067);
  }
  f.box(0x282e2d,0,-.72,-.693,.336,.041,.117);
  return f;
}
export function bakeParts(){enclosure().geometry();worktop().geometry()}

function binnacle(desk){
  const g=group(desk,0,-.607,-.706);g.rotation.x=-.594;
  rounded(g,0x222729,0,0,-.014,.185,.187,.048,.011,3);
  rounded(g,0x595750,0,0,.005,.177,.178,.013,.005);
  rounded(g,0x2e312f,0,0,.013,.172,.173,.015,.004);
  const bezel=turn(g,coating(0x322e28,.28,.6),0,0,.023,
    [[.069,-.007],[.082,-.006],[.083,.003],[.08,.01],[.074,.012],[.07,.011],[.068,.005]],56);
  bezel.rotation.x=Math.PI*.5;
  const face=button(g,0xf4d394,0,0,.025,.0692,.003,64);face.rotation.x=Math.PI*.5;
  for(let i of signs)for(let j of signs)fastener(g,i*.074,j*.074,.021,.0077);
  const pedestal=group(desk,.193,-.619,-.703);pedestal.rotation.x=-.571;
  rounded(pedestal,0x282d2d,0,0,-.009,.189,.135,.067,.009);
  rounded(pedestal,0x131f20,0,0,.022,.178,.12,.014,.005);
  return {g,pedestal};
}

export function cockpit(renderer,sim,lighting,outer){
  const shell=new T.Scene(),cam=new T.PerspectiveCamera(54,16/9,.023,4);
  cam.rotation.x=-.36;
  const sun=new T.DirectionalLight(0xffc071,5.97);
  sun.position.set(1.47,1.11,-1.686);sun.target.position.set(0,-.53,-.665);
  const hemi=new T.HemisphereLight(0xc6d2ee,0xba885b,1.38);
  const bay=new T.DirectionalLight(0x9abdd5,.82);bay.position.set(-2.4,1.46,-1.966);
  const fill=new T.DirectionalLight(0xffcb8d,.59);fill.position.set(.22,1.58,.352);
  shell.add(hemi,sun,sun.target,bay,fill);
  const frame=group(shell),deck=group(shell);
  surfaceFinish();
  enclosure().put(frame,enamel);worktop().put(deck);
  const sticks=signs.map(side=>joystick(deck,side));
  const {cup,settle}=coffee(deck);cup.position.set(-.23,-.684,-.713);cup.scale.setScalar(.919);
  const gauge=instruments(binnacle(deck));
  packFittings([deck,...sticks.flatMap(s=>[s.base,s.pivot,s.switchCap])]);
  const wind=anemometer(shell);
  const paneGroup=group(shell);
  const glass=windows(paneGroup,cam,sim);
  const floor=floorPanel(shell),down=new T.PerspectiveCamera(58,16/9,.026,4);
  down.position.set(0,0,.135);down.rotation.x=-Math.PI*.5;
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-1.35,right:1.35,top:1.11,bottom:-1.11,near:.31,far:5.9});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.0016;sun.shadow.bias=-.0001;sun.shadow.radius=2.84;
  let cast=true;
  function resize(aspect){
    cam.aspect=Math.max(1.2,aspect);cam.updateProjectionMatrix();
    if(stationView.near)return;
    const scale=cam.aspect/(16/9);
    down.aspect=cam.aspect;down.updateProjectionMatrix();
    wind.resize(scale);floor.scale.x=scale;glass.resize();frame.scale.x=scale*1.092;frame.position.x=-.044*scale;
    const deskScale=T.MathUtils.clamp(scale,.78,1.15);
    deck.scale.setScalar(deskScale);
    const translate=1-deskScale;
    // Keep the dials readable at 16:10 and keep the grips in view on ultrawide monitors.
    deck.position.set(0,-.612*translate-.019*T.MathUtils.smoothstep(aspect,1.92,2.32),-.68*translate);
    for(let i=0;i<2;i++){
      const stick=sticks[i];
      stick.base.position.set(signs[i]*.455*scale/deskScale,-.596,-.592);
      stick.base.scale.set(.865,.793,.837);
      stick.pivot.scale.set(.91,1,.88);
    }
    cast=true;
  }
  let lateral=0,hoist=0,fine=0,sky;
  const cockpitLight={
    dawn:[0xffc071,5.97,0xc6d2ee,0xba885b,1.38,0xffcb8d,.59],
    day:[0xfff4de,4.68,0xbbddff,0xcfc4ba,1.97,0xe9fbff,.47],
    gold:[0xffa350,5.89,0xb7c7e2,0xcd7455,1.48,0xffbd6b,.44],
    night:[0xbedcff,1.32,0x87a5c7,0x734a31,.74,0xff9641,1.07]
  };
  const stationView=station(outer,{deck,sticks,tree:glass.tree,restore(){
    shell.add(deck);paneGroup.add(glass.tree);resize(cam.aspect);
  }});
  function animate(t,time,dt){
    const {u,h,fine:trim}=sim.axes();
    const a=dt>0?1-Math.exp(-Math.min(dt,.17)*17):1;
    const err=Math.abs(lateral-u)+Math.abs(hoist-h)+Math.abs(fine-Number(trim));
    lateral+=a*(u-lateral);hoist+=a*(h-hoist);fine+=a*(Number(trim)-fine);
    if(t.animation)({lateral,hoist,fine}=t.animation);
    sticks[0].pivot.rotation.z=-lateral*(.205-.106*fine);
    sticks[1].pivot.rotation.x=hoist*(.203-.084*fine);
    for(let j=0;j<2;j++)sticks[j].switchCap.position.y=.308-.006*fine;
    gauge(sim,t);glass.draw(time,dt,t.animation);settle(sim.state.v,dt,t.animation);
    return err;
  }
  function outside(camera,t,time,dt){
    stationView.select(camera,sim.state.xt);
    if(stationView.near)animate(t,time,dt);
  }
  function draw(t,time,dt,lookingDown=false){
    if(sky!==sim.state.D.sky){
      sky=sim.state.D.sky;
      const [c,k,top,under,amb,bulb,power]=cockpitLight[sky];
      sun.color.setHex(c);sun.intensity=k;hemi.color.setHex(top);
      hemi.groundColor.setHex(under);hemi.intensity=amb;
      fill.color.setHex(bulb);fill.intensity=power;
      sun.position.set(sky==='gold'?-1.47:1.47,sky==='day'?3.2:1.11,-1.686);
      cast=true;
    }
    wind.update(t,time,!lookingDown&&sim.state.D.wind);
    if(floor.visible!==lookingDown)cast=true;
    floor.visible=lookingDown;frame.visible=paneGroup.visible=!lookingDown;
    const err=animate(t,time,dt);
    const previous=renderer.shadowMap.needsUpdate;
    renderer.shadowMap.needsUpdate=cast||err>.024||!!t.animation;
    renderer.clearDepth();renderer.render(shell,lookingDown?down:cam);
    renderer.shadowMap.needsUpdate=previous;cast=false;
  }
  return {draw,resize,outside,get detailed(){return stationView.near}};
}
