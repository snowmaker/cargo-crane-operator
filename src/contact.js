// Contact constraints in the trolley plane. World metres, with z measured
// from the water. A box is 2.438 m across on a 2.50 m cell pitch.
import {BW,DR,TH,TZ} from './rounds.js';

export const RIM=9.4, ENTRY=.50, FLARE=.54, PLAY=.043;
const halfBox=1.219,clip=(v,a,b)=>Math.max(a,Math.min(b,v));
const columnHeight=(r,c)=>10.2+TH*r.deck[c].length;
export const openCell=(r,c)=>Math.abs(c)<=1&&r.covers[1].where==='off'&&!r.deck[c].length;

// Inverse of hook(). Project a face impulse back onto the hoist and swing
// coordinates. x and height can be constrained independently. In particular
// the tension built up during an early traverse remains in the rope angle.
export function constrain(r,x,bottom,velocity,down=r.Lv){
  const dx=x-r.xt,dz=TZ-bottom-.3-(r.carry?.h||0);
  r.L=Math.hypot(dx,dz);
  r.phi=Math.atan2(dx,dz);
  r.Lv=down;
  r.phiv=(velocity-r.v-down*dx/r.L)/Math.max(.1,dz);
}

export function faces(r,h,previous){
  const o=r.carry,box=!o||o.type==='box',half=o?(box?halfBox:o.w/2):1.19;
  const depth=.3+(o?.h||0),z=h.z-depth,prior=previous.z-depth;
  const v=r.v+r.Lv*Math.sin(r.phi)+r.L*r.phiv*Math.cos(r.phi);
  const st=Math.sin(r.th),ct=Math.cos(r.th);
  let near=false,x=h.x,top=-2,what='water',wall='',guide=null,hit=0,corner=false,velocity=v;
  function floor(level,key){
    if(level>top){top=level;what=key}
  }
  // Project an inward normal velocity onto the side. Keep the tangential
  // (hoisting) DOF. Outward motion leaves the face on the very next tick.
  function slide(edge,sign,key,slope=0,wallSpeed=0){
    const inward=Math.max(0,-sign*(velocity-wallSpeed));
    if(key!=='guide'){
      hit=Math.max(hit,inward);
      wall=key;
    }
    x=edge;
    // The sloped shoulder redirects a small part of the descent sideways.
    velocity=wallSpeed+sign*Math.max(sign*(velocity-wallSpeed),Math.max(0,r.Lv)*slope);
  }
  function block(center,extent,level,key,bevel=0,rate=0){
    const delta=x-center,span=extent+half,penetration=span-Math.abs(delta);
    if(penetration>-.065&&z<level+.065)near=true;
    if(penetration<=0)return;
    if(z>=level){floor(level,key);return}
    const side=delta<0?-1:1;
    const below=level-z;
    // A contact from below the top silhouette stays a side hit even when
    // the previous point was on the boundary of a rolling stack.
    const fromSide=prior<level-.002&&(
      (previous.x-center)*side>=span-bevel-.008||
      (penetration<below&&penetration<half+.03));
    if(penetration<bevel||fromSide){
      const inset=bevel*Math.max(0,1-below/.26);
      if(penetration>inset){
        corner||=inset>0;
        slide(center+side*(span-inset),side,key,inset>0?bevel/.26:0,rate);
      }
    }else floor(level,key);
  }
  if(Math.abs(x)<12.4+half){
    const rotV=(st-Math.sin(previous.th))/previous.dt;
    // Each open column has two physical rails and a flared mouth. Allow
    // play between them. There is no angular damping or centring in air.
    if(box&&r.covers[1].where==='off'){
      const c=Math.round((x-st*z)/BW);
      if(openCell(r,c)){
        const cx=c*BW,rim=(RIM-DR)*ct-cx*st;
        const center=cx+st*(z+cx*st)/ct;
        const d=x-center,below=rim-z;
        if(below>=0&&Math.abs(d)<ENTRY+.00001){
          const clearance=PLAY+(ENTRY-PLAY)*Math.max(0,1-below/FLARE);
          const sign=Math.sign(d);
          const touching=Math.abs(d)>=clearance-1e-6;
          guide={c,rim,center,clearance,side:touching?sign:0};
          if(touching)slide(center+sign*clearance,-sign,'guide',below<FLARE?(ENTRY-PLAY)/FLARE:0,rotV*z-st*r.Lv);
        }else if(Math.abs(d)>=ENTRY)floor(rim,'rim');
      }
    }
    for(let c=-4;c<=4;c++){
      const cx=c*BW;
      if(Math.abs(x-cx)>half+1.7)continue;
      const open=openCell(r,c);
      const height=open?(box?1+TH*r.hold[c].length:RIM):columnHeight(r,c);
      const level=(height-DR)*ct-cx*st;
      const center=cx+st*Math.min(height-DR,(z+cx*st)/ct);
      const width=open&&!box?BW/2:halfBox;
      block(center,width,level,'stack'+c,box?.18:0,rotV*Math.min(z,height-DR)-r.Lv*st);
    }
    for(let s=-1;s<=1;s+=2)block(s*11.725+st*6,.475,6*ct-s*11.7*st,'rail',.055);
  }
  if(x+half>12.7){
    block(41.35,28.65,3,'quay');
    for(let i=0;i<r.trucks.length;i++){
      const t=r.trucks[i];
      if(t.present&&!t.leaving)block(t.x,1.30,4.6+(t.obj&&t.obj!==o?t.obj.h:0),'truck'+i);
    }
    for(const q of r.quay)block(q.x,q.o.w/2,3+q.o.h,'parked');
  }
  const supported=z<top;
  if(guide?.side||wall)constrain(r,x,z,velocity);
  return {x,z,top,what,supported,wall,corner,hit,guide,near};
}
