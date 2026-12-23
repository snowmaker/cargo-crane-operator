import {T,group,mesh} from './kit.js';
import {Fabric,paint,label} from './fabric.js';
import {rounded,coating,packFittings,button} from './fittings.js';

const charcoal=0x1b2228,trim=0x1e303e,hide=0x335061,seam=0x7a969b,
  gold=0xd6983d,silver=0x99988c;
const sides=[-1,1];
// The slide rails, pedals, flexible seat boot and overhead breaker panel
// stay in place when changing from the distant to the walk-up camera.
export function stationBase(){
  const f=new Fabric('cab-seat');
  f.box(0x514b44,0,-1.661,.481,1.302,.124,.987);
  for(const s of sides){
    const X=s*.313;
    f.box(charcoal,X,-1.556,.414,.103,.114,.957);
    f.box(silver,X,-1.481,.439,.113,.052,.859);
    f.beam(0x594733,[X,-1.459,.297],[s*.619,-.877,-.753],.072);
    f.box(charcoal,s*.525,-1.603,-.671,.304,.13,.472);
    f.box(0x989688,s*.525,-1.526,-.686,.261,.054,.371);
    for(let j=0;j<7;j++)f.box(charcoal,s*.525,-1.489,-.539-j*.05,.235,.032,.031);
    f.box(0x49555b,s*1.126,.572,-.371,.344,.077,1.694);
    f.box(0xf4dbaf,s*1.126,.526,-.371,.263,.029,1.443);
  }
  f.box(charcoal,0,-1.399,.362,.643,.102,.634);
  for(let j=0;j<6;j++)f.box(j%2?0x414346:charcoal,0,-1.32+.051*j,.367,j%2?.499:.543,.052,j%2?.471:.512);
  f.box(0x455157,0,-1.015,.311,.947,.147,.737);
  f.box(0x29343a,0,.536,-1.384,2.729,.194,.253);
  for(let j=0;j<9;j++)f.box(0x958873,.265+.083*j,.505,-1.249,.056,.078,.027);
  f.box(0xc88130,0,.427,-1.278,2.741,.039,.069);
  for(const s of sides){
    f.beam(0x313335,[s*.397,-1.394,-.86],[s*.367,-1.692,-.909],.093);
    f.box(0x555456,s*.426,-1.688,-.829,.322,.075,.467);
    f.box(charcoal,s*.531,-1.693,-.148,.089,.071,1.456);
    f.box(0x2b333a,s*.641,-.887,-.358,.167,.082,.811);
    f.beam(charcoal,[s*.632,-.942,-.047],[s*.431,-1.031,.277],.104);
  }
  return f;
}
export function bakeParts(){stationBase().geometry()}

function upholstery(room){
  const chair=group(room);
  const back=group(chair,0,-.885,.653);back.rotation.x=.15;
  const side=coating(trim,.53,.03),leather=coating(hide,.74,.044);
  // Piped bolsters, individual pleats, headrest on twin chrome posts.
  rounded(chair,side,0,-.881,.274,.959,.195,.807,.091,3);
  rounded(chair,leather,0,-.808,.231,.654,.155,.697,.067);
  rounded(back,side,0,.508,0,.836,1.069,.208,.093,3);
  rounded(back,leather,0,.549,-.105,.633,.889,.091,.041);
  for(let j=0;j<6;j++){
    rounded(back,leather,0,.25+.123*j,-.151,.59,.119,.072,.032,2);
    rounded(chair,leather,0,-.738,-.088+j*.109,.581,.071,.113,.031);
  }
  for(const s of sides){
    const x=s*.358;
    rounded(back,leather,x,.519,-.106,.162,.921,.209,.077,3);
    rounded(back,seam,x,.502,-.211,.012,.752,.009,.003,1);
    rounded(chair,leather,s*.388,-.793,.223,.173,.164,.711,.077);
    button(back,silver,s*.164,1.047,0,.025,.217,12);
    rounded(chair,side,s*.573,-.792,.132,.173,.117,.476,.044);
    rounded(chair,0xb64725,s*.484,-.741,.391,.067,.073,.096,.014);
    rounded(back,0x444b4c,s*.336,.42,.113,.066,.718,.059,.024);
    const pod=group(chair,s*.92,-.739,-.731);
    pod.rotation.x=-.19;
    rounded(pod,0x25292b,0,0,0,.262,.217,.674,.037);
    rounded(pod,0x574f46,0,.1,0,.235,.028,.607,.012);
    for(let j=0;j<4;j++){
      button(pod,charcoal,-.039,.127,.174-.107*j,.036,.039,12);
      button(pod,[0xc53c26,0x58a782,0xffab4b,0xffebc6][j],-.039,.152,.174-.107*j,.031,.02,12);
      rounded(pod,0xe2cfaf,.055,.118,.174-.107*j,.054,.009,.019,.002,1);
    }
    rounded(pod,charcoal,0,-.261,.183,.11,.329,.115,.024);
    rounded(pod,0x323a3f,-s*.164,-.371,.191,.413,.082,.132,.031);
  }
  rounded(back,side,0,1.258,-.033,.692,.335,.243,.097,3);
  rounded(back,leather,0,1.265,-.117,.572,.286,.117,.056);
  for(const z of [-.178,.091]){
    const badge=paint(512,128,(c,w,h)=>{
      c.fillStyle='#f7e0a5';c.textAlign='center';c.font='900 50px sans-serif';
      c.fillText('PORT OF OAKLAND',w/2,74,w-36);c.fillRect(34,91,w-68,6);
    });
    label(back,badge,0,1.263,z,.427,.107,z<0?Math.PI:0);
  }
  const jacket=group(back,.307,.918,.126);
  jacket.rotation.z=-.238;
  const fabric=coating(0xcf5320,.68,.035),tape=coating(0xf4d899,.28,.043);
  rounded(jacket,fabric,0,-.173,.041,.298,.572,.091,.036);
  for(const sign of sides){
    const shoulder=rounded(jacket,fabric,sign*.13,.052,.059,.166,.14,.101,.043);
    shoulder.rotation.z=-sign*.374;
    const flap=rounded(jacket,fabric,.092*sign,-.18,.102,.116,.547,.077,.031);
    flap.rotation.z=-sign*.079;
    rounded(jacket,tape,sign*.093,-.021,.144,.034,.238,.01,.005);
  }
  for(const h of [-.236,-.312])rounded(jacket,tape,0,h,.121,.331,.048,.056,.02);
  rounded(jacket,charcoal,0,.126,.035,.167,.05,.114,.019);
  rounded(jacket,fabric,0,.138,.011,.197,.057,.13,.023);
  // The centre sill and the console carry the same amber accent.
  for(const s of sides)rounded(chair,gold,s*.612,-.86,-.59,.145,.036,.61,.017);
  packFittings([chair]);
  return chair;
}

function farSeat(parent){
  const f=new Fabric();
  f.box(trim,0,-.822,.254,.948,.231,.819);
  f.post(hide,[0,-.844,.604],[0,.124,.821],.897,.241,.796,.221);
  f.box(trim,0,.313,.81,.682,.317,.227);
  f.box(0x4c463c,0,-.889,-.754,1.547,.166,.557);
  f.box(charcoal,0,-.707,-.846,.55,.232,.209);
  for(const s of sides){
    f.box(charcoal,s*.57,-.781,-.596,.371,.26,.612);
    f.rod(0x171616,[s*.569,-.659,-.689],[s*.521,-.292,-.689],.061,6);
    f.box(gold,s*.521,-.289,-.689,.108,.043,.123);
  }
  f.rod(0xeec587,[-.289,-.8,-.878],[-.289,-.611,-.878],.083,9);
  return f.put(parent);
}

// Share the real instrument meshes, paper tree and printed mug. Only one
// of the two lens rigs can be in the picture at a time. Reparent on a
// transition so reads, stick angles and the liquid stay in sync.
// Approximate the warm ceiling strips on the near cabin materials alone.
// No extra scene light, shadow, or full-scene pass. Leave the near lens's
// light rig untouched, including during a mid-round camera change.
function cabinFill(){
  const cache=new Map(),originals=new Map();
  function finish(o){
    const m=o.material;
    if(!m?.isMeshStandardMaterial||m.transparent)return;
    if(!cache.has(m)){
      const n=m.clone();
      const key=m.customProgramCacheKey();
      n.customProgramCacheKey=()=>key+'-cab-ceiling';
      n.onBeforeCompile=function(shader,renderer){
        m.onBeforeCompile.call(this,shader,renderer);
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 panelN=inverseTransformDirection(normal,viewMatrix);
          float wrap=clamp(.48+.55*panelN.y,0.,1.);
          float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
          outgoingLight+=vec3(1.,.77,.54)*((diffuseColor.rgb*.59+.018)*wrap+.037*rim);
          #include <opaque_fragment>
        `);
      };
      cache.set(m,n);
    }
    originals.set(o,m);o.material=cache.get(m);
  }
  return {inside:g=>g.traverse(finish),release(){
    for(const [o,m] of originals)o.material=m;
    originals.clear();
  }};
}
export function distantStation(outer){
  const room=group(outer,9.2,27.9,14.23);
  stationBase().put(room);
  return {room,far:farSeat(room)};
}
export function station(outer,{deck,sticks,tree,restore}){
  const {room,far}=distantStation(outer);
  const pin=new T.Vector3(),fill=cabinFill();
  let chair,close=false;
  return {
    get near(){return close},
    select(cam,xt){
      const show=!!cam&&pin.set(xt+9.2,27.5,14).distanceTo(cam.position)/cam.zoom<36;
      if(show===close)return;
      close=show;far.visible=!show;
      if(show){
        chair??=upholstery(room);
        room.add(deck,tree);fill.inside(room);
        deck.position.set(0,.046,-.013);deck.scale.setScalar(1.23);
        for(let i=0;i<2;i++){
          sticks[i].base.position.set(sides[i]*.468,-.596,-.532);
          sticks[i].base.scale.set(.865,.793,.837);sticks[i].pivot.scale.set(.91,1,.88);
        }
        tree.position.set(-.685,.437,-1.368);tree.scale.setScalar(1.56);
      }else{fill.release();restore()}
      if(chair)chair.visible=show;
    }
  };
}

