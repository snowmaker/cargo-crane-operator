import {RIM,FLARE} from './contact.js';
import {hang} from './pose.js';
import {T,group,mesh} from './kit.js';
import {Fabric,label,paint,unlit} from './fabric.js';
import {TH,BW,DR,LAYDOWN,COVER_T} from './rounds.js';

const both=[-1,1],oxide=0x9d4b31,rail=0xb29370,gun=0x373f43,iron=0x5c6668,
  dark=0x1e292e,blue=0x506573,pale=0xe8d8ad,orange=0xffb435;
const base=RIM-DR;
function panel(){
  const f=new Fabric('hatch-panel');
  // Single-lift pontoon panel. The bottom and twistlock saddles are the
  // exact two contact planes used by the hook and coaming in the solver.
  f.box(gun,0,.112,0,5.68,.224,12.08);
  f.box(blue,0,.49,0,5.55,.54,12.03);
  for(let j=-3;j<=3;j++){
    const x=.772*j;
    f.box(j%2?0x627782:0x70808a,x,.736,0,.749,.081,12.07);
    for(const s of both){
      const z=s*6.088;
      f.box(dark,x,.399,z,.664,.4,.084);
      f.box(blue,x,.496,z+.05*s,.587,.083,.036);
      f.box(rail,x,.223,z+.05*s,.667,.061,.04);
      f.box(iron,x,.725,z,.78,.149,.131);
      f.box(orange,x,.66,z+s*.079,.697,.064,.03);
    }
  }
  for(const s of both){
    f.box(0x475966,s*2.79,.47,0,.116,.588,12.22);
    f.box(rail,s*2.798,.716,0,.112,.061,12.26);
    f.box(orange,s*2.761,.771,0,.132,.044,12.164);
    f.box(dark,s*2.79,.127,0,.132,.095,12.13);
    for(let j=-6;j<=6;j++){
      const z=j*.89;
      f.box(gun,s*2.85,.437,z,.042,.476,.087);
      f.box(0x182932,s*2.58,.781,z,.23,.013,.38);
      f.rod(rail,[s*2.58,.772,z-.147],[s*2.58,.772,z+.147],.028,6);
      if(j%2===0)f.box(orange,s*2.855,.66,z+.177,.054,.114,.426);
    }
    for(let d of both){
      const x=s*1.086,z=d*5.91;
      f.box(orange,x,.776,z,.383,.047,.388);
      f.box(dark,x,.797,z,.142,.009,.241);
      f.box(iron,s*2.712,.395,d*6.034,.256,.784,.297);
      f.box(orange,s*2.724,.615,d*6.165,.258,.292,.052);
      f.box(0x22292d,s*2.712,.635,d*6.196,.13,.093,.023);
      for(let j=0;j<=8;j++){
        const at=d*(1.56+j*.424);
        f.beam(orange,[s*2.05,.781,at],[s*2.423,.781,at+d*.25],.14,.012,[0,1,0]);
      }
    }
    for(let z of [-3.21,3.21]){
      f.box(0x536571,0,.777,z,5.45,.014,.106);
      f.box(0x9d9d91,0,.788,z,5.36,.008,.019);
    }
  }
  return f;
}
function coamingEnd(f,s){
    const z=s*6.268;
    f.box(oxide,0,4.564,z,7.68,.458,.24);
    f.box(iron,0,4.695,z,7.701,.189,.238);
    f.box(rail,0,4.77,z,7.46,.06,.189);
    for(let j=-3;j<=3;j++)f.box(dark,j,4.785,z,.531,.03,.169);
}
function framing(){
  const f=new Fabric('hatch-well');
  for(const s of both){
    f.box(oxide,s*3.859,.624,0,.224,8.34,12.6);
    f.box(0x86432f,s*3.839,4.985,0,.166,.56,12.74);
    f.box(rail,s*3.836,5.348,0,.214,.16,12.79);
    for(let k=-5;k<=5;k++){
      f.box(iron,s*3.744,.519,1.09*k,.05,8.42,.138);
      f.box(orange,s*3.787,5.439,1.09*k,.14,.026,.648);
    }
    if(s<0)coamingEnd(f,s);
  }
  return f;
}
function guides(){
  const f=new Fabric('hatch-guides');
  for(const sign of both)for(let j=-1.5;j<2;j++){
    const x=j*BW,z=6.112*sign;
    // Pairs of structural angles, flared yellow entries, and lamp cages.
    // The web runs into the transverse member below the tank top.
    // Its upper end stays exactly level with the release plane.
    const heel=1-DR-.23;
    f.box(iron,x,(base+heel)*.5,z,.088,base-heel,.23);
    f.box(blue,x,.65,z+.097*sign,.286,8.3,.066);
    f.box(0x839298,x,.66,z+.132*sign,.099,8.19,.017);
    f.box(orange,x,4.05,z,.104,1.18,.205);
    f.post(orange,[x,base-FLARE,z],[x,base,z+.101*sign],.114,.242,.217,.084);
    f.box(dark,x,4.55,z+.142*sign,.21,.137,.154);
    for(const y of [-2.6,-.04,2.6,4.42]){
      f.box(oxide,x,y,z+.1*sign,.241,.061,.178);
      f.box(pale,x,y+.007,z+.185*sign,.08,.044,.039);
    }
  }
  return f;
}
// Reflective strips on the near end of the angle irons. Both the view
// into the open cell and the contact solver follow this rolling sill.
function railStrips(parent){
  const f=new Fabric();
  for(let i=-1.5;i<=1.5;i++){
    const x=i*BW;
    f.box(0x243542,x,.61,6.34,.157,8.36,.03);
    f.box(0xffaf26,x,.61,6.364,.083,8.36,.021);
    for(let j=1;j<15;j++)f.box(0x633922,x,base-.577*j,6.379,.095,.09,.017);
    f.post(0xffcf51,[x,base-FLARE,6.382],[x,base,6.382],.086,.04,.224,.04);
    f.box(0xfff5ca,x,base-.046,6.411,.31,.092,.029);
  }
  for(let i=-1;i<=1;i++){
    for(const s of both){
      f.box(0x233340,i*BW+s*.845,base-.071,6.347,.728,.14,.065);
      f.box(0xf7b836,i*BW+s*.845,base-.037,6.4,.533,.06,.028);
    }
  }
  return f.put(parent,unlit);
}
function shelfs(){
  const f=new Fabric();
  for(const s of both){
    f.box(0x87533b,s*3.297,5.195,0,.875,.798,12.81);
    f.box(0x43494a,s*2.885,5.537,0,.076,.077,12.73);
    f.box(0xd89a46,s*3.041,5.59,0,.074,.028,12.56);
    for(let j=-6;j<=6;j++)f.box(gun,s*3.39,5.594,j*.938,.449,.013,.312);
  }
  return f;
}
function rigLights(root){
  const lamps=new Fabric();
  const halos=new Fabric();
  for(const d of both)for(let k=-1;k<=1;k++){
    const x=k*BW,z=d*6.173;
    lamps.box(0xffde92,x,4.669,z,1.269,.062,.092);
    lamps.box(0xf2fbff,x,4.707,z,1.128,.06,.094);
    halos.box(0xffd38d,x,4.732,z,1.497,.18,.113);
    for(const s of both){
      lamps.box(0xd4ecff,x+s*.98,4.824,z,.094,.138,.226);
      lamps.box(0xa3d6ec,x+s*.988,1.848,z,.112,1.69,.089);
    }
  }
  lamps.put(root,unlit);
  const haze=new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity:.17});
  halos.put(root,haze).castShadow=false;
}
function bulkheads(full){
  const f=new Fabric();coamingEnd(f,1);
  for(const s of both){
    const z=s*6.473;
    f.box(0x2d3b40,0,.48,z,7.63,9.21,.112);
    for(let j=-8;j<=8;j++){
      f.box(0x455056,j*.431,.49,z-.081*s,.079,8.93,.094);
    }
    for(let y of [-3.59,-.88,1.48,4.244,5.15]){
      f.box(iron,0,y,z-.118*s,7.62,.183,.133);
      f.box(rail,0,y+.074,z-.158*s,7.62,.038,.113);
    }
  }
  f.box(0x303637,0,-3.77,0,7.74,.32,12.91);
  return f.put(full);
}
function laydownSign(parent){
  const tex=paint(704,120,(c,w,h)=>{
    c.fillStyle='#19272b';c.fillRect(0,0,w,h);
    c.fillStyle='#ffc14e';c.font='900 69px Arial';c.textAlign='center';c.fillText('LAYDOWN',w*.5,85,458);
    for(let j=0;j<3;j++)for(let x of [0,600]){
      const at=x+j*36;c.beginPath();c.moveTo(at,0);c.lineTo(at+21,0);c.lineTo(at-8,120);c.lineTo(at-29,120);c.fill();
    }
  });
  return label(parent,tex,LAYDOWN,1.65,7.74,7.53,1.36,0,0,true);
}
function paintZone(root,section=false){
  const f=new Fabric();
  const y=3.021;
  for(let s of both){
    f.box(orange,LAYDOWN+s*3.35,y,0,.14,.028,13.72);
    f.box(orange,LAYDOWN,y,6.84*s,6.81,.03,.148);
    for(let j=0;j<10;j++){
      const x=LAYDOWN-2.81+.624*j;
      const edge=section?6.96:7.11;
      f.beam(orange,[x,y,edge*s],[x+.36,y,(section?7.29:7.59)*s],.283,.035,[0,1,0]);
    }
    for(let d of both){
      const x=LAYDOWN+3.08*d,z=s*(section?6.47:8.25);
      f.box(dark,x,3.048,z,.496,.091,.48);
      f.rod(0xe65e24,[x,3.09,z],[x,3.73,z],.187,8,.042);
      f.rod(pale,[x,3.35,z],[x,3.475,z],.134,8,.107);
      f.rod(pale,[x,3.523,z],[x,3.58,z],.093,8,.08);
    }
  }
  f.put(root).castShadow=false;
  const stencil=paint(896,192,(c,w,h)=>{
    c.fillStyle='#ffca67';c.textAlign='center';c.font='900 138px Arial';c.fillText('HATCH   02',w/2,141,w);
  });
  label(root,stencil,LAYDOWN,3.032,0,4.97,1.017,0,-Math.PI/2);
}
export function bakeParts(){panel().geometry();framing().geometry();guides().geometry()}

export function hatch(kit,slice,full,sim){
  const well=group(slice),cells=group(well),shoulder=shelfs().put(well);
  framing().put(well);guides().put(cells);rigLights(cells);
  const strips=railStrips(cells);
  const bulk=full?bulkheads(full):new T.Group(),sign=laydownSign(slice);
  const stow=kit.batch(cells,21,{live:true,hold:true,cast:false});
  const lid=group(slice),zone=group(full||slice);
  panel().put(lid);paintZone(zone,!full);
  const number=paint(640,364,(c,w,h)=>{
    c.fillStyle='#2c404a';c.fillRect(0,0,w,h);
    c.strokeStyle='#f3d094';c.lineWidth=10;c.strokeRect(9,9,w-18,h-18);
    c.textAlign='center';c.fillStyle='#f6e6bb';c.font='900 166px Arial';c.fillText('02',317,179);
    c.font='bold 83px Arial';c.fillText('HATCH   /   '+COVER_T+' T',319,294,573);
  });
  label(lid,number,0,.794,0,2.97,1.68,0,-Math.PI/2);
  const name=paint(512,86,(c,w,h)=>{
    c.fillStyle='#edd7a4';c.fillRect(0,0,w,h);c.fillStyle='#28333a';c.font='900 68px Arial';c.textAlign='center';
    c.fillText('HATCH 02   /   '+COVER_T+' T',253,66,486);
  });
  label(lid,name,0,.44,6.185,2.5,.426);
  const slides=group(well);
  const seat=new Fabric();
  for(let s of both){
    seat.box(0xe3b461,0,4.75,6.18*s,5.85,.095,.167);
    for(let x of [-2.68,2.68])seat.box(dark,x,4.777,6.15*s,.228,.047,.32);
  }
  seat.put(slides);
  let prev,shape,open,used;
  return {
    section(cut,monitor){
      sign.visible=cut&&!monitor&&zone.visible;
      well.visible=used||cut;
      cells.visible=cut||open;strips.visible=open;
      slides.visible=open&&!monitor;
      lid.visible=used||cut;
    },
    update(t,time){
      const r=sim.state;
      open=r.covers[1].where==='off';
      bulk.visible=open;bulk.rotation.z=well.rotation.z=-r.th;
      shoulder.visible=!open;slides.visible=open;
      if(prev!==r||shape!==r.mi+Number(!!r.carry)*.5){
        shape=r.mi+Number(!!r.carry)*.5;prev=r;
        zone.visible=r.moves.some(m=>m.source==='cover');
        used=zone.visible||[-1,0,1].some(n=>r.deck[n].length===0)||r.moves.some(m=>m.pick.type==='yacht');
        for(let n=-3;n<=3;n++){
          r.hold[n].forEach((o,i)=>stow.add(o.id,n*BW,1-DR+TH*(i+.5),0,i===r.hold[n].length-1?1.11:.83));
        }
        stow.commit();
      }
      const q=r.quay.find(item=>item.o.type==='cover');
      if(t.o?.type==='cover'){
        hang(lid,t,t.o.h+.3);
      }else if(q){
        lid.position.set(q.x,3,0);lid.rotation.set(0,0,0);
      }else{
        lid.position.set(base*Math.sin(r.th),base*Math.cos(r.th),0);lid.rotation.set(0,0,-r.th);
      }
    }
  };
}
