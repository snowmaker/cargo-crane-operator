import {otherCranes,boomTilt} from './layout.js';
import {T,group} from './kit.js';
import {craneWhite as white,bleed,enamel} from './enamel.js';
import {Fabric,instances as batch,paint,label,tint,unlit} from './fabric.js';

const instances=(parent,geo,poses)=>batch(parent,geo,poses,enamel);
const lip=0xf1f6f7,gray=0xb3bfc3,shadow=0x727d7e, iron=0x313b41, coal=0x191e22,
      gold=0xf3a421, safety=0xffc046, vermilion=0xb54831;
const FAR=-13.4, FRONT=18.8, RAIL=4.35, HINGE=15.75, LEVEL=32.8;
const sides=[-1,1];
const bayX=[17,33];
const pivot=(x,a,y=0)=>[HINGE+(x-HINGE)*Math.cos(a)+y*Math.sin(a),LEVEL-(x-HINGE)*Math.sin(a)+y*Math.cos(a)];
function runningGear(f,x,z,detail){
  // Tandem bogies on a common equalizer.
  f.box(shadow,x,3.37,z,1.08,.5,5.8);
  f.box(gold,x,3.96,z,1.38,.76,5.3);
  f.box(iron,x,4.39,z,1.22,.16,4.45);
  f.post(white,[x,4.45,z],[x,5.42,z],1.16,4.05,1.27,1.54);
  if(!detail)return;
  for(let d of sides){
    f.box(iron,x,3.41,z+3*d,.95,.56,.48);
    f.box(vermilion,x,3.48,z+d*2.64,1.44,.74,.23);
    f.rod(iron,[x-.77,4.55,z+1.41*d],[x+.77,4.55,z+1.41*d],.26,10);
    for(let i=-2;i<=2;i++){
      const zz=z+i*1.02;
      f.rod(iron,[x-.57,3.43,zz],[x+.57,3.43,zz],.39,10);
      f.rod(shadow,[x+d*.57,3.43,zz],[x+d*.67,3.43,zz],.21,8);
    }
    for(let i=-3;i<=3;i++)f.beam(coal,[x+.7*d,3.63,z+i*.69-.2],[x+.7*d,4.29,z+i*.69+.2],.24,.04,[1,0,0]);
  }
}
// Folded edges of the welded plate columns follow both the taper and the
// rake. Nothing here is aligned to the camera or painted onto the image.
function plateColumn(f,x,z,xt,zt,detail){
  const lerp=y=>(y-6.26)/24.49, X=y=>x+(xt-x)*lerp(y), Z=y=>z+(zt-z)*lerp(y);
  const width=y=>.78-.115*lerp(y),depth=y=>.825-.10*lerp(y);
  const collar=(paint,y,h,out)=>{
    const p=y-h/2,q=y+h/2;
    f.post(paint,[X(p),p,Z(p)],[X(q),q,Z(q)],2*width(p)+out,2*depth(p)+out,2*width(q)+out,2*depth(q)+out);
  };
  for(const y of [8.46,12.78,20.83,26.5,29.6]){
    collar(gray,y,.219,.166);
    if(!detail)continue;
    collar(white,y+.108,.07,.248);
    collar(shadow,y-.108,.063,.206);
  }
  if(!detail){
    for(const s of sides)f.beam(lip,[X(8.5)+s*.709,8.5,Z(8.5)],[X(29.6)+s*.641,29.6,Z(29.6)],.167,1.665);
    return;
  }
  for(const y of [10.78,16.67,23.68,28.29])collar(0x9ea6a2,y,.038,.025);
  const a=8.49,b=29.66;
  for(const s of sides){
    // Raised longitudinal flanges and an inboard shadow line at the weld.
    f.post(lip,[X(a)+s*width(a),a,Z(a)],[X(b)+s*width(b),b,Z(b)],.072,depth(a)*2+.148,.066,depth(b)*2+.148);
    for(const r of sides){
      const edge=(y,dx,dz)=>[X(y)+s*(width(y)+dx),y,Z(y)+r*(depth(y)+dz)];
      f.beam(0x929b96,edge(a,-.064,.002),edge(b,-.064,.002),.062,.024);
      f.beam(white,edge(a,.067,-.244),edge(b,.067,-.244),.096,.062);
      // Oxide weeps on the lee side of the collar weld.
      for(const [level,length] of [[8.31,.321],[12.64,.387],[20.69,.719],[26.36,.425]]){
        const u=-.178-.163*Math.cos(level*r+s);
        bleed(f,(dx,h)=>edge(level-h,u+s*r*dx,.004),white,.052,length,.87);
        if(s===r)bleed(f,(dx,h)=>edge(level-h,u-.097+s*r*dx,.004),white,.017,length*.48,.57);
      }
    }

    // The box foot is a web between two bright flanges.
    f.box(white,x+s*.824,5.88,z,.123,1.193,4.516);
    for(const k of [-1.81,-1.136,-.45,.45,1.136,1.81])
      f.box(gray,x+s*.892,5.863,z+k,.118,.902,.071);
    f.box(white,x+s*.884,6.316,z,.163,.075,4.319);
    f.box(iron,x+s*.902,5.483,z,.082,.103,4.361);
    for(const y of [10.77,16.671,23.684,28.29]){
      // Two joined half-plates with inset butt seam and dark hex heads.
      for(const face of [true,false]){
        const point=(h,u,g)=>face?[X(h)+u,h,Z(h)+s*(depth(h)+g)]:[X(h)+s*(width(h)+g+.032),h,Z(h)+u];
        const pad=(color,offset,height,w,thick,g)=>{
          const lo=y+offset-height*.5,hi=lo+height;
          f.post(color,point(lo,0,g),point(hi,0,g),face?w:thick,face?thick:w);
        };
        pad(0xadb8b6,0,.601,1.046,.045,.028);
        pad(0xd3dde0,.018,.512,1.003,.035,.062);
        pad(shadow,0,.032,1.008,.021,.084);
        for(const u of [-.392,-.126,.126,.392])for(const dy of [-.166,.166]){
          const turn=face?s:-s;
          if(Math.sin(u*14+dy*11+s*y)>-.51){
            bleed(f,(du,h)=>point(y+dy-.03-h,u+turn*du,.084),0xd3dde0,.045,dy>0?.108:.043);
            if(dy<0)bleed(f,(du,h)=>point(y-.299-h,u+turn*du,face?.005:.009),face?white:lip,.054,
                .203+.56*Math.abs(Math.cos(y+u*9)),.975);
          }
          f.rod(0x697473,point(y+dy,u,.078),point(y+dy,u,.128),.046,6,.04);
        }
      }
    }
  }
  if(x!==17)return;
  // Offset flights allow a lineman to step clear of the ladder at the two
  // intermediate landings. The open side of each cage faces the column.
  const floors=[6.5,14.49,22.55,30.1];
  for(let i=0;i<floors.length;i++){
    const y=floors[i],cx=X(y),cz=Z(y),side=i%2?-1:1;
    // Each intermediate platform leaves an opening over the ladder below.
    if(!i)f.box(iron,cx-1.411,y-.094,cz,1.525,.152,2.156);
    else{
      f.box(iron,cx-1.411,y-.094,cz+side*.537,1.525,.152,1.082);
      f.box(iron,cx-1.411,y-.094,cz-side*.978,1.525,.152,.208);
      f.box(iron,cx-1.983,y-.094,cz-side*.438,.372,.152,.896);
    }
    f.box(white,cx-2.142,y-.075,cz,.096,.216,2.21);
    f.rail(gold,[cx-2.11,y,cz-1.044],[cx-2.11,y,cz+1.044],.947,.026,1.2);
    for(const s of sides){
      f.box(0xefad35,cx-1.423,y+.036,cz+s*1.047,1.43,.099,.048);
      f.beam(gray,[cx-2.08,y-.186,cz+s*.743],[cx-.724,y-1.095,cz+s*.712],.109);
      f.rail(white,[cx-2.11,y,cz+s*1.04],[cx-.841,y,cz+s*1.04],.97,.027);
    }
    if(i===3)break;
    const top=floors[i+1],P=(k,h,o=0)=>[X(h)-1.096-o,h,Z(h)+side*.438+k];
    for(const s of sides){
      f.beam(0xb6c3bd,P(.286*s,y),P(.286*s,top+1.019),.065);
      f.beam(gold,P(.286*s,top-.94),P(.286*s,top+1.022),.079);
      for(let h=y+.58;h<top;h+=2.37)f.beam(shadow,P(.286*s,h),P(.286*s,h,-.457),.071);
    }
    for(let k=1;k<26;k++){
      const h=y+k*(top-y)/26;
      f.beam(0x687577,P(-.273,h),P(.273,h),.045);
    }
    const cage=(h,j)=>P(.379*Math.cos(j*Math.PI/6),h,.178+.422*Math.sin(j*Math.PI/6));
    for(let h=y+2.129;h<top;h+=1.378){
      const hoop=[P(.286,h)];
      for(let j=0;j<7;j++)hoop.push(cage(h,j));
      hoop.push(P(-.286,h));
      f.pipe(h<y+3?gold:white,hoop,.026,5);
    }
    for(const j of [0,2,4,6])f.beam(white,cage(y+2.124,j),cage(top,j),.038);
  }
}


function portal(f,sign,detail){
  const z=sign<0?FAR:FRONT,zt=sign<0?-9.6:18.25;
  for(let i=0;i<2;i++){
    const x=bayX[i],d=i?1:-1,xt=x+d*1.08;
    runningGear(f,x,z,detail);
    f.box(white,x,5.88,z,1.72,1.12,4.5);
    f.post(white,[x,6.26,z],[xt,30.75,zt],1.56,1.65,1.33,1.45);
    f.post(gray,[x,6.26,z],[x+d*.1,8.45,z-sign*.37],1.65,1.8,1.62,1.75);
    plateColumn(f,x,z,xt,zt,detail);
    f.box(white,xt,30.74,zt,2,1.98,2);
    // Overhead saddles leave both the running wheels and the crosshead
    // unobstructed as they pass beneath each portal. On the cab side, keep
    // the support and access stair outside the swept window envelope.
    f.box(white,xt,32.44,zt,1.69,4.28,1.57);
    f.box(white,xt,34.47,(zt+sign*RAIL)/2,1.92,1.46,Math.abs(zt)-RAIL+1.79);
    f.box(white,xt,34.47,sign*RAIL/2,1.92,1.46,RAIL+.2);
    f.box(gray,xt,35.23,zt*.5,2.02,.14,Math.abs(zt)+1.18);
    f.beam(white,[x+d*.31,12.95,z-sign*1.17],[xt,34.24,sign*(sign<0?6.08:16.69)],.93,.95,[1,0,0]);
    f.beam(white,[xt,32.19,zt],[xt,34.46,zt*.62],.83,.88,[1,0,0]);
    if(detail){
      f.box(shadow,x,6.39,z,1.83,.17,4.6);
      f.rail(gold,[x+d*.84,6.48,z-2.12],[x+d*.84,6.48,z+2.12],.82,.031);
      f.box(gray,xt,30.12,zt,2.26,.24,2.34);
      // Service cabinets, foot lamps and transverse conduits.
      f.box(white,x-d*1.07,7.22,z,.68,1.31,1.2);
      f.box(iron,x-d*1.43,7.4,z,.05,.34,.5);
      f.box(safety,x,6.83,z+sign*.93,.28,.37,.26);
      f.beam(shadow,[x+d*.86,8.5,z-sign*.43],[xt+d*.75,30.1,zt],.09);
    }
  }
  // Clear-span portal on each side of the trolley plane.
  f.box(white,25,12.92,z-sign*1.18,16.9,1.48,1.4);
  f.box(gray,25,12.15,z-sign*1.18,16.9,.13,1.62);
  f.post(white,[16.72,10.2,z-sign*.62],[17.91,12.8,z-sign*1.18],1.18,1.1,2.8,1.24);
  f.post(white,[33.28,10.2,z-sign*.62],[32.09,12.8,z-sign*1.18],1.18,1.1,2.8,1.24);
  for(let d of sides)f.beam(white,[25+d*7.99,13.25,z-sign*1.18],[25+d*2,29.9,zt],.75,.8);
  f.box(white,25,30.25,zt,18.75,1.33,1.36);
  if(!detail)return;
  f.rail(white,[17.45,13.72,z-sign*1.17+.55],[32.6,13.72,z-sign*1.17+.55]);
  f.box(gray,25,13.651,z-sign*1.18,17.113,.094,1.539);
  for(const k of sides){
    const cx=25+k*6.864,cz=z-sign*1.18;
    f.box(0xc8cfc8,cx,12.941,cz,.544,1.298,1.472);
    f.box(shadow,cx,12.941,cz,.034,1.287,1.504);
    for(const u of sides){
      f.box(white,cx+u*.89,12.94,cz,.136,1.313,1.639);
      for(let j=0;j<5;j++)f.box(shadow,cx+u*.185,12.46+j*.227,cz,.061,.069,1.506);
    }
    f.beam(gray,[25+k*8.296,13.268,cz+k*.048],[25+k*2.33,29.9,zt],.112,.932);
    for(let j=0;j<4;j++){
      const t=.14+.214*j;
      f.box(0xc3c9c0,25+k*(7.99-5.99*t),13.25+16.65*t,cz+(zt-cz)*t,.935,.175,.993);
    }
  }
  f.box(shadow,25,30.93,zt,20,.17,1.65);
  f.rail(gold,[15.2,31,zt+sign*.75],[34.8,31,zt+sign*.75]);
  // Access stair with alternating flights and a mesh of handrails.
  for(let j=0;j<6;j++){
    const x=34.5+j*.14,y=8+j*3.55,zc=z+(zt-z)*(y-6)/25+(sign>0?.89:0),d=j%2?1:-1;
    f.box(gray,x,y,zc,2,.16,3.25);
    f.rail(white,[x+.94,y+.08,zc-1.56],[x+.94,y+.08,zc+1.56],.82,.022);
    for(let a of sides){
      const x1=x+a*.42;
      f.beam(gray,[x1,y,zc-d*1.45],[x1+.14,y+3.55,zc+d*1.45-sign*.6],.12,.14);
      f.beam(gold,[x1,y+.9,zc-d*1.45],[x1+.14,y+4.45,zc+d*1.45-sign*.6],.055);
    }
    for(let step=0;step<15;step++){
      const u=step/15;
      f.box(shadow,x+.14*u,y+3.55*u,zc-d*1.45+(d*2.9-sign*.6)*u,.91,.065,.28);
    }
  }
}
function sill(f,detail){
  const center=(FAR+FRONT)*.5,len=FRONT-FAR;
  for(let x of bayX){
    f.box(white,x,5.92,center,1.44,1.03,len);
    f.box(shadow,x,5.39,center,1.54,.1,len);
    f.box(lip,x,6.47,center,1.55,.11,len);
    if(!detail)continue;
    const side=x>25?1:-1;
    f.rail(white,[x+.6*side,6.55,FAR+1],[x+.6*side,6.55,FRONT-1],.82,.033);
    f.box(shadow,x+.77*side,5.98,center,.12,.12,len);
    for(let i=0;i<14;i++)f.box(gray,x,5.92,FAR+1.3+i*2.29,1.53,1.04,.091);
    for(let k of [-1,1]){
      f.box(vermilion,x,5.92,center+6.8*k,1.55,1.08,.7);
      f.box(gold,x,5.92,center+7.3*k,1.55,1.08,.24);
    }
    for(let i=-2;i<=2;i++){
      f.box(iron,x-side*.82,5.56,i*5,.24,.23,.52);
      f.box(0xffe2a6,x-side*.954,5.55,i*5,.045,.18,.42);
    }
  }
}
function girder(f,a,front,detail){
  const x0=front?-21.7:HINGE,x1=front?HINGE:52.2;
  const X=(x0+x1)/2, len=x1-x0;
  const P=(x,y,z)=>front?[x-HINGE,y,z]:[x,LEVEL+y,z];
  const steel=(color,x,y,z,w,h,d)=>f.box(color,...P(x,y,z),w,h,d);
  for(let side of sides){
    const z=RAIL*side;
    // Continuous closed steel box with flange lips and stiffener plates.
    steel(white,X,0,z,len,1.86,1.27);
    steel(gray,X,-.93,z,len,.17,1.44);
    steel(lip,X,.94,z,len,.14,1.55);
    steel(iron,X,-.88,z-side*.82,len,.19,.26);
    steel(shadow,X,-.64,z+side*.641,len,.07,.04);
    if(detail){
      steel(shadow,X,1.05,z+side*.83,len,.11,1.07);
      f.rail(white,P(x0,1.1,z+side*1.31),P(x1,1.1,z+side*1.31),.91,.028,1.7);
      for(let y of [-.7,-.31,.54]){
        steel(gray,X,y,z-side*.688,len,.07,.11);
      }
      for(let i=x0+.2;i<x1-.1;i+=3.75){
        steel(gray,i,0,z,.11,1.92,1.34);
        // Fillet welds under the upper return lip and drain paths from
        // the lower anchor bolts. Both remain local to the hinged boom.
        for(let d of sides){
          const dir=Math.cos(i*d)>0?1:-1;
          bleed(f,(u,h)=>P(i+.092*dir+side*d*u,.87-h,z+side*d*.639),white,.045,.47+.24*Math.cos(i),.98);
          for(let y of [-.756,.776]){
            f.rod(0x838e91,P(i,y,z+side*d*.669),P(i,y,z+side*d*.697),.03,6,.026);
          }
        }
        steel(shadow,i,-1.03,z,.3,.17,1.04);
        steel(gray,i,1.26,z+side*.79,.064,.72,.07);
      }
      for(let j=0;j<7;j++){
        const tip=front?x0+.21+j*.44:x1-.21-j*.44;
        if(j%2===0)steel(vermilion,tip,0,z,.42,1.85,1.3);
      }
    }
  }
  for(const x of front?[-21.14,-5.8,14.75]:[16.83,34.18,51.3]){
    steel(white,x,.44,0,1.12,.92,8.7);
    steel(gray,x,.96,0,1.24,.15,8.95);
    if(detail)f.rail(gold,P(x-.52,1.06,-RAIL),P(x-.52,1.06,RAIL),.91,.031);
  }
  if(front){
    for(const d of sides){
      const z=RAIL*d;
      steel(iron,-21.13,-.59,z,.78,1.01,1.72);
      f.rod(vermilion,P(-21.1,-.32,z-d*.9),P(-21.1,-.32,z+d*.9),.61,detail?14:6);
      if(detail){
        steel(gold,-21.02,1.38,z,1.62,.72,1.16);
        steel(white,-20.56,2.21,z,.094,2.15,.094);
        steel(vermilion,-20.56,3.31,z,.2,.23,.2);
        for(const x of [-18.4,-13,-8,-2,5,12]){
          steel(iron,x,-1.1,z-.32*d,.54,.31,.44);
          steel(0xffd27b,x,-1.27,z-.32*d,.46,.054,.36);
        }
        for(const y of [-.66,-.37]){
          steel(iron,-3.3,y,z+.71*d,31.5,.053,.065);
        }
      }
    }
    // Two parallel runs of hoist line along the booms.
    for(let k of [-3.16,-2.98,2.98,3.16])steel(iron,-2.52,-.38,k,36.35,.05,.051);
    return;
  }
  // Backreach drive house, switch room and air handling.
  steel(white,41.1,3.26,0,13.95,4.47,9.56);
  steel(gray,41.1,5.52,0,14.2,.29,9.91);
  steel(white,38.1,6,1.6,5.54,.88,3.7);
  steel(white,49.69,2.47,0,3.15,2.85,7.92);
  for(const d of sides){
    const z=4.8*d;
    steel(vermilion,41.1,4.64,z,13.86,.33,.09);
    steel(iron,35.4,3.55,z,1.77,1.38,.11);
    steel(shadow,45.35,2.97,z,3.16,2.32,.12);
    f.rod(gray,P(HINGE,0,z-d*1.31),P(HINGE,0,z+d*.47),1.22,12);
    f.rod(iron,P(HINGE,0,z+d*.41),P(HINGE,0,z+d*.59),.69,12);
    if(!detail)continue;
    for(let i=0;i<3;i++)steel(white,34.65+i*.74,3.56,z+d*.065,.071,1.46,.028);
    for(let i=0;i<10;i++)steel(gray,45.35,2+i*.218,z+d*.085,3.08,.075,.082);
    steel(gray,41.05,1.04,z,14.65,.25,3.14);
    f.rail(white,P(33.78,1.19,z+d*1.49),P(48.21,1.19,z+d*1.49),1,.032);
    f.rail(white,P(34.21,5.72,z),P(47.93,5.72,z),.84,.025);
  }
  for(let i=0;i<3;i++)steel(shadow,37+i*2.44,6.15,-2,2.06,1,1.91);
  steel(white,46,7,3.44,.18,3.12,.18);
  steel(vermilion,46,8.64,3.44,.31,.35,.31);
}
function stays(f,angle,detail){
  for(let d of sides){
    const z=d*RAIL;
    f.beam(white,[16.12,33.69,z],[20.48,50.65,z],1.08,1.35);
    f.beam(white,[32.23,33.7,z],[20.48,50.65,z],1.14,1.22);
    f.box(white,20.48,50.49,z,2.45,1.97,1.6);
    f.box(shadow,20.48,51.52,z,2.7,.19,2.12);
    for(const x of [-19.63,-5.87,51.06]){
      const [u,v]=pivot(x,x<0?angle:0,1);
      const p=[20.52,50.81,z],q=[u,v,z],r=x<0?.077:.105;
      f.rod(shadow,p,q,r,detail?6:4);
      const dist=Math.hypot(p[0]-u,p[1]-v);
      if(!detail)continue;
      for(let end of [0,1]){
        const off=end?.12:.045;
        const A=end?q:p,B=end?p:q;
        f.rod(iron,A,A.map((a,k)=>a+(B[k]-a)*Math.min(off,1.4/dist)),r*2.04,7);
      }
      if(x<0)f.rod(iron,[20.85,50.55,z+d*.28],[u,v,z+d*.28],.041,5);
    }
    if(!detail)continue;
    f.rail(white,[19.2,51.61,z+d*.95],[21.68,51.61,z+d*.95],.93,.03,.8);
    f.beam(shadow,[16.1,33.89,z+d*.78],[20.44,50.34,z+d*.78],.068);
    f.beam(shadow,[16.72,33.89,z+d*.78],[21.07,50.34,z+d*.78],.068);
    for(let j=0;j<38;j++){
      const x=16.15+j*.112;
      f.box(gray,x+.3,34.15+j*.42,z+d*.8,.62,.06,.06);
    }
    f.box(iron,20.59,50.45,z+d*.83,1.36,.76,.09);
    f.rod(white,[20.15,51.58,z],[20.15,53,z],.06,6);
    f.box(0xf04725,20.15,53.07,z,.21,.21,.21);
  }
  f.box(white,20.52,50.68,0,1.42,1.55,8.7);
  f.box(gray,20.52,51.49,0,2.46,.14,8.73);
  if(detail)for(let d of sides)f.rail(white,[20.52+d*1.17,51.58,-4.4],[20.52+d*1.17,51.58,4.4]);
}
export function makeStructure(detail,angle=0){
  const create=s=>new Fabric(detail?'sts-'+s:'');
  const back=create('portal'),fore=create('front'),rails=create('sill'),rear=create('backreach'),arm=create('boom'),wires=create('apex');
  portal(back,-1,detail);portal(fore,1,detail);sill(rails,detail);
  girder(rear,0,false,detail);girder(arm,angle,true,detail);stays(wires,angle,detail);
  return {back,fore,rails,rear,arm,wires};
}
// Small details on the access side recur on all six units. Keep the
// opaque equipment in one instanced batch, including the projecting grilles.
function serviceDeck(parent,offsets){
  const f=new Fabric();
  f.box(gray,49.69,36.75,0,3.41,.17,8.14);
  f.box(iron,49.69,36.6,0,3.28,.11,7.99);
  f.box(white,50.75,33.82,0,2.58,.22,9.78);
  f.box(shadow,51.94,33.7,0,.22,.14,9.86);
  f.rail(gold,[51.91,33.93,-4.82],[51.91,33.93,4.82],.95,.03,1.85);
  f.box(iron,51.31,35.19,1.53,.09,2.37,1.24);
  f.box(gray,51.373,35.186,1.53,.045,2.22,1.09);
  f.box(0x233343,51.401,35.68,1.53,.03,.58,.77);
  f.box(safety,51.431,35.02,1.16,.05,.1,.21);
  f.box(shadow,51.32,35.28,-1.92,.11,1.79,2.66);
  for(let i=0;i<7;i++)f.box(gray,51.41,34.55+i*.246,-1.92,.11,.097,2.62);
  f.box(iron,48.16,37.45,0,.104,1.42,8.25);
  for(let z=-4;z<=4;z+=1.6)f.box(gray,48.24,37.45,z,.12,1.43,.114);
  f.box(lip,48.25,38.25,0,.49,.12,8.49);
  for(const d of sides){
    f.box(vermilion,49.67,36.36,4*d,3.06,.24,.12);
    f.rail(white,[50.98,33.9,d*4.8],[48.07,33.9,d*4.8],.95,.039);
    f.rail(white,[47.92,38.49,4.8*d],[47.92,38.49,0],.89,.03);
    f.box(shadow,41.1,37.97,d*4.797,13.96,.09,.1);
    f.box(gray,37.54,35.91,d*4.8,1.22,2.19,.121);
    f.box(iron,37.54,36.38,d*4.871,.91,.54,.05);
    f.box(safety,37.93,35.89,d*4.882,.26,.1,.06);
    f.box(white,42.99,36.09,d*4.82,.097,3.99,.16);
  }
  instances(parent,f.geometry(),offsets);
}

// Per-unit identifiers share a single atlas and draw call. The number plates
// sit flush on the box girder and below the rear window bank.
function unitPlates(parent,offsets){
  const tex=paint(1024,768,(c,w,h)=>{
    c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<offsets.length;i++){
      c.fillStyle='#192f3e';c.fillRect(0,i*128,1024,128);
      c.fillStyle='#ffd276';c.font='900 122px Arial,sans-serif';c.fillText(55+i,84,69+i*128,147);
      c.fillRect(185,i*128+22,4,84);
      c.fillStyle='#fff1d8';c.font='900 75px Arial,sans-serif';c.fillText('PORT OF OAKLAND',608,68+i*128,766);
    }
  });
  const surface=new Fabric(),uv=[];
  offsets.forEach((z,i)=>{
    function sign(x,y,z0,w,h,d,numberOnly=false){
      const along=[Math.cos(d)*w/2,0,-Math.sin(d)*w/2];
      const p=(a,b)=>[x+a*along[0],y+b*h/2,z+z0+a*along[2]];
      surface.face(white,p(-1,-1),p(1,-1),p(1,1),p(-1,1));
      const y0=1-(i+1)/6,y1=1-i/6,u=numberOnly?.171:1;
      uv.push(0,y0,u,y0,u,y1,0,y1);
    }
    sign(48.313,37.43,0,6.66,1.12,Math.PI/2);
    if(z===0)return;
    sign(25,12.9,FAR+.44,9.88,1.2,Math.PI);
    sign(25,12.9,FRONT-.439,9.88,1.2,0);
    for(const d of sides){
      sign(18.61,32.8,d*5.058,1.68,1.28,d<0?Math.PI:0,true);
      sign(40.37,36.1,d*4.895,3.83,.62,d<0?Math.PI:0);
    }
  });
  const g=surface.geometry();
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const m=new T.Mesh(g,new T.MeshStandardMaterial({map:tex}));
  parent.add(m);
}

// A modest detail level for the lines of idle cranes. Railings and ends
// remain readable in silhouette without repeating 5 sets of access stairs.
function parkedEquipment(f){
  for(const d of sides){
    const z=d*4.8;
    for(let i=0;i<2;i++)f.box(white,35.11+i*.58,36.36,z+d*.071,.073,1.4,.061);
    for(let i=0;i<8;i++)f.box(gray,45.35,34.81+i*.273,z+d*.084,3.08,.1,.09);
    f.box(gray,41.05,33.85,z,14.65,.25,3.14);
    f.rail(white,[33.78,33.99,z+d*1.49],[48.21,33.99,z+d*1.49],1,.037,2.14);
    f.rail(white,[34.21,38.52,z],[47.93,38.52,z],.84,.033,2.23);
    f.box(shadow,33.94,33.88,d*5.17,36.2,.13,.97);
    f.rail(white,[15.9,33.97,d*5.65],[51.95,33.97,d*5.65],.9,.035,2.98);
    for(let j=0;j<4;j++)f.box(vermilion,49.33+j*.799,32.8,RAIL*d,.39,1.89,1.32);
    f.box(iron,20.59,50.45,RAIL*d+d*.83,1.36,.76,.09);
    const x=25+8*d;
    f.rail(white,[x+d*.59,6.55,FAR+.85],[x+d*.59,6.55,FRONT-.85],.82,.036,2.8);
    for(let j of sides)f.box(vermilion,x,5.92,(FRONT+FAR)*.5+j*6.8,1.55,1.08,.7);
    for(let z of [FAR,FRONT]){
      for(let j=-3;j<=3;j++)f.beam(coal,[x+.7*d,3.63,z+j*.69-.2],[x+.7*d,4.29,z+j*.69+.2],.24,.04,[1,0,0]);
      f.box(gray,x,4.54,z,1.54,.2,3.1);
    }
  }
}

export function gantry(slice,full){
  const pieces=makeStructure(true);
  const portal=group(slice), front=full?group(full):new T.Group(),sills=full?group(full):null;
  pieces.back.put(portal,enamel);
  if(full){pieces.fore.put(front,enamel);pieces.rails.put(sills,enamel)}
  pieces.rear.put(portal,enamel);pieces.wires.put(portal,enamel);
  pieces.arm.put(group(portal,HINGE,LEVEL,0),enamel);
  const sign=paint(1024,136,(c,w,h)=>{
    c.fillStyle='#263e4d';c.textAlign='center';c.textBaseline='middle';
    c.font='900 92px Arial,sans-serif';c.fillText('PORT OF OAKLAND',w/2,h*.57);
  });
  const number=paint(200,158,(c,w,h)=>{
    c.fillStyle='#18303b';c.fillRect(0,0,w,h);c.fillStyle='#ffca60';
    c.textAlign='center';c.font='900 155px Arial,sans-serif';c.fillText('58',w*.5,132);
  });
  for(const d of sides){
    label(portal,sign,-4.35,32.83,d*5.054,10,1.32,d>0?0:Math.PI);
    label(portal,sign,41.02,36.06,d*4.9,4.88,.87,d>0?0:Math.PI);
    label(portal,number,18.61,32.8,d*5.071,1.64,1.3,d>0?0:Math.PI);
  }
  label(front,sign,25,12.9,FRONT-.437,9.49,1.2);
  label(portal,sign,25,12.9,FAR+1.94,9.6,1.19);
  label(portal,number,33.42,15.53,FAR+3.02,1.44,1.06);
  if(!full)return {front,sills,portal};
  // Repeated distant units. Booms rotate as a complete girder about the pin,
  // while the cables terminate on the raised attachment points.
  const neighbours=otherCranes, angle=boomTilt;
  const simple=makeStructure(false,angle);
  const transforms=neighbours.map(z=>new T.Matrix4().makeTranslation(0,0,z));
  for(const key of ['back','fore','rails','rear']){
    instances(full,simple[key].geometry(),transforms);
  }
  const down=makeStructure(false,0);
  instances(full,simple.wires.geometry(),transforms.filter((_,i)=>i!==1));
  instances(full,down.wires.geometry(),[transforms[1]]);
  instances(full,simple.arm.geometry(),neighbours.map((z,i)=>new T.Matrix4().makeRotationZ(i===1?0:-angle).setPosition(HINGE,LEVEL,z)));
  serviceDeck(full,[...transforms,new T.Matrix4()]);
  unitPlates(full,[...neighbours,0].sort((a,b)=>a-b));
  const idle=new Fabric();
  parkedEquipment(idle);
  idle.box(iron,13.75,31.32,0,3.7,1.09,8.61);
  idle.box(white,13.75,29.66,4.5,2.63,2.33,2.77);
  idle.box(0x254359,13.75,29.7,4.5,2.71,1.56,2.82);
  idle.box(iron,13.75,24.53,0,1.74,.61,2.54);
  idle.box(gold,13.75,24.71,0,1.85,.58,2.36);
  idle.box(iron,13.75,25.07,0,1.35,.28,1.46);
  for(const d of sides){
    idle.box(gold,13.75+d*.727,24.58,0,.454,.59,6.81);
    idle.box(iron,13.75+d*.727,24.54,0,.312,.336,11.76);
    idle.box(safety,13.75,24.61,d*5.83,2.51,.74,.63);
    idle.box(iron,13.75,24.21,d*5.83,2.49,.091,.57);
    idle.box(gold,13.75,24.59,d*3.18,2.22,.496,.395);
    idle.box(shadow,13.75,24.7,d*5.21,1.97,.18,.26);
    for(let i=-3;i<=3;i++){
      const x=13.75+i*.319;
      idle.beam(coal,[x-.126,24.32,d*6.151],[x+.127,24.9,d*6.151],.153,.037);
    }
    for(let s of sides){
      idle.box(iron,13.75+s*.93,25,d*3.31,.395,.55,.31);
      idle.box(safety,13.75+s*.73,24.62,d*4.71,.289,.32,1.58);
      idle.box(iron,13.75+s*1.09,24.52,d*5.87,.42,.46,.5);
      idle.box(vermilion,13.75+s*1.109,24.86,d*5.83,.206,.3,.236);
      idle.box(white,13.75+s*1.244,29.68,4.5+d*1.39,.16,1.88,.16);
    }
  }
  for(let d of sides)for(let s of sides)idle.rod(iron,[13.75+s*.8,31,d*3.22],[13.75+s*.93,24.65,d*3.73],.06,4);
  instances(full,idle.geometry(),transforms);
  return {front,sills,portal};
}
