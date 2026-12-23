// Cinematic bridge sets. Local X follows the road, Y is height above the
// waterline. The clearance at midspan accommodates Cape Lantern's radar.
import {gateHalf} from './voyage.js';
import {enamel} from './enamel.js';
import {T,group,rng} from './kit.js';
import {Fabric,tint,instances,unlit} from './fabric.js';

const sides=[-1,1];
export const gateOffset=-116;
export const straits={
  gate:{half:gateHalf,approach:318,high:118,towerDeck:38,camber:11.32,width:8.42,
    paint:0xd14921,edge:0xf4723a,iron:0x81281b,wire:0xb84426},
  west:{half:270,approach:247,high:108,towerDeck:40,camber:7.9,width:9.49,
    paint:0x777e81,edge:0xc8c3ac,iron:0x3f4c57,wire:0x5b6470}
};
const concrete=0x89847a,granite=0x6f6c6a,black=0x332f2a,amber=0xffbd68;
export function roadY(p,x){
  const u=Math.abs(x)/p.half;
  return p.towerDeck+p.camber*(1-u*u);
}
function cableY(p,x){
  const u=Math.abs(x);
  if(u<=p.half)return p.high-1.14-(p.high-p.towerDeck-p.camber-6.67)*(1-(u/p.half)**2);
  const t=(u-p.half)/p.approach;
  return (1-t)*(p.high-1.14)+t*(roadY(p,p.half+p.approach)+1.67)-47*t*(1-t);
}
function foot(f,p){
  const r=p.width;
  // Split caisson, fender walkway, rusty splash line and tapered footings.
  for(const [c,y,w,d,h] of [[0x3e3932,.383,16,2*r+19.8,1.6],[granite,1.209,15.66,2*r+18.74,1.19],
    [concrete,1.789,15.86,2*r+18.99,.418],[0x5d5145,2.101,11.42,2*r+11.88,.748]]){
    f.box(c,0,y,0,w,h,d);
  }
  for(const s of sides){
    f.post(concrete,[0,2.09,s*r],[0,7.14,s*r],10.693,9.951,9.922,8.795);
    f.box(0xaaa18e,0,7.072,s*r,10.48,.807,9.22);
    f.box(p.iron,0,7.52,s*r,8.01,.784,6.827);
    f.rail(0x594c3f,[7.514*s,2.021,-r-8.64],[s*7.514,2.021,r+8.64],.68,.062,3.76);
    for(let k=-5;k<=5;k++)f.box(0x3b3937,s*7.999,1.001,3.18*k,.285,1.722,.557);
    f.box(0xb59773,0,1.691,s*(r+9.74),3.23,.691,.784);
  }
}
export function pylon(type){
  const red=type==='gate',p=straits[type],f=new Fabric('span-'+type);
  const r=p.width,H=p.high,deck=p.towerDeck;
  const {paint,iron,edge}=p;
  foot(f,p);
  if(red)for(const s of sides){
    // Paired fender walks and a dark tidal band beneath the turned
    // shoulders of each caisson. Lamps mark both faces of the fairway.
    const end=s*(r+9.28);
    f.rail(0x5b5142,[-7.51,1.926,end],[7.51,1.926,end],.706,.063,2.6);
    f.box(0x252932,0,.309,s*(r+9.889),15.626,.527,.238);
    f.box(0x4d3d2e,0,.911,end,15.033,.23,.37);
    for(let k=-3;k<=3;k++)f.box(0x39322c,k*2.22,.968,s*(r+9.94),.467,1.623,.359);
    for(const q of sides){
      f.box(0x525052,q*5.121,4.069,s*r,.23,3.55,1.482);
      f.box(0x725d46,q*5.211,4.314,s*r,.195,3.531,.219);
      f.rod(iron,[q*6.986,2.023,end],[q*6.986,4.18,end],.099,6);
      f.box(black,q*6.986,4.26,end,.708,.325,.728);
      f.box(amber,q*6.986,4.565,end,.432,.374,.442);
    }
  }
  for(const s of sides){
    const z=s*r;
    if(red){
      // International orange, with three receding setbacks and long raised
      // corners. Warm edges are visible even on the shaded face of the tower.
      for(const [lo,hi,w,d] of [[7.77,deck+.09,7.318,5.89],[deck,H-47,6.24,4.985],
        [H-47,H-27,5.76,4.52],[H-27,H-4.5,5.276,4.133],[H-4.5,H-1.604,5.395,4.265]]){
        f.box(paint,0,.5*(lo+hi),z,w,hi-lo,d);
        for(const side of sides){
          for(const side2 of sides){
            f.box(edge,side*w*.472,.5*(lo+hi),z+side2*d*.461,.161*w,hi-lo+.03,.696);
            f.box(iron,side*w*.496,.5*(lo+hi),z+side2*d*.321,.117,hi-lo,.211);
          }
          f.box(0xb03c1d,side*w*.507,.5*(lo+hi),z,.154,hi-lo,.901);
        }
        for(const offset of [0,-.659])f.box(offset?iron:edge,0,hi+offset,z,w+.961,.265,d+.45);
        for(let y=lo+3.78;y<hi-1;y+=3.78){
          for(const k of sides){
            f.box(0xa33217,0,y,z+k*(d*.5+.019),w,.047,.091);
            f.box(0xf98443,k*(w*.5+.039),y,z,.106,.058,d*.69);
          }
        }
        for(const k of sides)for(let j=-2;j<=2;j++){
          f.box(k*s<0?0xa43017:0xe8592d,j*w*.147,(lo+hi)*.5,z+k*(d*.5+.041),.112,hi-lo,.117);
        }
      }
    }else{
      // Twin steel shafts and stacked X bracing distinguish the west span.
      f.post(paint,[0,7.43,z],[0,H-1,z],6.4,5.26,3.7,3.079);
      for(const a of sides)for(const b of sides){
        f.beam(edge,[a*3.095,7.453,z+b*2.466],[a*1.822,H-1,z+b*1.448],.476);
      }
      for(let i=0;i<8;i++){
        const t=i/8;
        f.box(iron,0,7.5+t*(H-8.5),z,7.03-2.666*t,.342,5.995-2.31*t);
      }
    }
    f.box(iron,0,H-1.285,z,6.26,.629,4.956);
    f.post(paint,[0,H-1.155,z],[0,H-.203,z],5.594,3.907,3.693,2.978);
    f.rod(edge,[0,H-.445,z-1.238],[0,H-.445,z+1.238],1.145,12);
    f.rod(iron,[0,H+.5,z],[0,H+1.69,z],.131,6);
    f.box(0xff6b29,0,H+1.734,z,.47,.571,.47);
  }
  const cross=(y1,y2,thick)=>{
    for(const side of sides){
      const x=side*(red?2.485:1.665);
      for(const a of sides)f.beam(paint,[x,y1,-a*(r-1.4)],[x,y2,a*(r-1.4)],thick,thick*.891);
      f.box(paint,x,y1,0,thick,thick,2*r);
      f.box(edge,x,(y1+y2)/2,0,thick+.385,1.412,1.59);
    }
  };
  if(red){
    cross(7.975,21.329,1.361);cross(21.329,deck-2,1.361);
    // Deep art-deco crossheads with splayed, filleted corners.
    for(const [h,w,k] of [[deck-1.31,6.822,3.524],[H-49.4,5.791,5.536],[H-25.76,5.229,4.902],[H-3.68,5.008,3.41]]){
      f.box(paint,0,h,0,w,k,r*2);
      f.box(edge,0,h+k*.5,0,w+.441,.349,r*2+2);
      f.box(iron,0,h-k*.5,0,w+.361,.472,r*2);
      for(const q of sides){
        f.box(0xf57843,q*(w*.5+.19),h+k*.5+.19,0,.127,.167,2*r+2);
        for(let j=-3;j<=3;j++)f.box(iron,q*(w*.5+.228),h-k*.5+.441,j*1.54,.15,.491,.557);
      }
      for(const s of sides){
        const half=2.411+(H-h)*.005;
        f.post(paint,[0,h-k*.5-3.058,(r-half)*s],[0,h-k*.5,(r-half-1.2)*s],w-.44,.747,w-.121,3.28);
        f.post(paint,[0,h+k*.5,(r-half-1.007)*s],[0,h+k*.5+1.873,(r-half)*s],w-.2,2.755,w-.312,.68);
        for(let j=-6;j<=6;j++)f.box(edge,s*w*.504,h,j*.925,.182,k-.398,.221);
      }
    }
  }else{
    const levels=[8.4,21.3,deck-2,deck+1.7,58.4,74.8,90.3,H-2];
    for(let i=1;i<levels.length;i++){
      const a=levels[i-1],b=levels[i];
      if(i!==3&&i!==4)cross(a,b,i<=2?1.443:1.06);
      f.box(paint,0,b,0,5.23,i===4?3.518:1.68,2*r+1);
      f.box(edge,0,b+.79,0,5.376,.201,2*r+1.23);
    }
  }
  return f;
}
function roadway(p){
  const f=new Fabric(),lights=new Fabric(),r=p.width-1.02,top=p.high;
  const {paint,edge,iron,wire}=p;
  const span=Math.ceil(p.half/8.42),side=Math.ceil(p.approach/9.35);
  const station=i=>Math.abs(i)<=span?p.half*i/span:Math.sign(i)*(p.half+p.approach*(Math.abs(i)-span)/side);
  for(let i=-span-side;i<span+side;i++){
    const a=station(i),b=station(i+1),z=roadY(p,a),w=roadY(p,b),lo=cableY(p,a),hi=cableY(p,b);
    const P=(dy,s=0)=>[a,z+dy,s],Q=(dy,s=0)=>[b,w+dy,s];
    // Pitch the deck and truss continuously. A cross frame every other bay.
    f.beam(black,P(-.399),Q(-.399),.86,2*r+.97);
    if(i%2===0){
      f.box(iron,a,z-2.41,0,.497,3.761,r*2+.473);
      f.box(0xe5cf9a,a,z+.06,0,4.951,.07,.115);
      for(const s of sides)f.box(0xd1ccad,a,z+.038,s*3.48,4.921,.068,.101);
    }
    for(const s of sides){
      const d=s*r,u=s*p.width;
      f.beam(iron,P(-4.04,d),Q(-4.04,d),.526,.781);
      f.beam(edge,P(-.443,d),Q(-.443,d),1.16,.893);
      f.beam(paint,P(-3.928,d),P(-.299,d),.368,.579);
      f.beam(paint,P(-.779,d),Q(-3.941,d),.378,.418);
      f.beam(paint,P(-3.941,d),Q(-.779,d),.386,.45);
      f.beam(iron,P(.648,d),Q(.648,d),.156,.3);
      f.beam(paint,P(-.114,d),P(.684,d),.173,.292);
      // Two continuous main cables on separate saddles and paired hangers.
      f.rod(wire,[a,lo,u],[b,hi,u],.471,8,.471,false);
      if(p===straits.gate){
        // The sunlit rim of the main cable and a narrow service rail.
        f.beam(0xf47b43,[a,lo+.29,u+.281*s],[b,hi+.29,u+.281*s],.17,.17);
        f.beam(0xcf6444,P(.336,d),Q(.336,d),.094,.243);
      }
      if(Math.abs(i)!==span&&Math.abs(i)!==span+side){
        f.beam(tint(wire,.734),[a,z+.1,u],[a,lo,u],.129);
        f.box(iron,a,z-.239,u,.522,1.104,2.611);
        f.box(iron,a,lo,u,.341,1.137,1.119);
      }
      if(i%3===0){
        f.pipe(iron,[P(.185,d),P(3.64,d),P(4.066,d-s*.352),P(4.104,d-s*1.147)],.08,5);
        lights.box(0xffd393,...P(4.087,d-1.28*s),.322,.184,.732);
      }
    }
  }
  for(const s of sides){
    const end=p.half+p.approach;
    // Anchor blocks and viaducts climb into the hills on either approach.
    for(let j=0;j<5;j++){
      const x=s*(end+j*51),h=roadY(p,end);
      f.box(iron,x+s*25.49,h-1.01,0,51.07,2.02,2*r+.821);
      f.box(concrete,x,h*.5-2.4,0,2.47,h+4.6,2*r-1.73);
    }
    const y=roadY(p,end);
    f.post(concrete,[end*s,-3.2,0],[end*s,y+2.62,0],42.2,2*r+11,29.2,2*r+5);
    f.box(paint,end*s,y+2.71,0,31.63,.963,2*r+7);
    for(const d of sides)lights.box(0xff3920,s*p.half,top+1.946,d*p.width,.588,.773,.588);
  }
  return {f,lights};
}

export function crossing(parent,type){
  const root=group(parent),profile=straits[type];
  const {f,lights}=roadway(profile);
  const frame=f.put(root,enamel);
  const towers=instances(root,pylon(type).geometry(),sides.map(s=>new T.Matrix4().makeTranslation(s*profile.half,0,0)),enamel);
  frame.castShadow=towers.castShadow=false;
  const glow=lights.put(root,unlit);glow.castShadow=glow.receiveShadow=false;
  // Tiny moving traffic is one batch for both directions.
  const count=92,rand=rng(1782),m=new T.Matrix4();
  const cars=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),count);
  const traffic=Array.from({length:count},(_,j)=>{
    const dir=j%2?1:-1;
    const h=rand()>.9?1.96:.973+rand()*.14;
    cars.setColorAt(j,new T.Color([0x8d2f23,0x191f32,0xb2b5b1,0xe8dfce,0x334a56][Math.floor(rand()*5)]));
    return {dir,side:dir*(1.46+3.24*Number(rand()>.5)),station:rand(),h,v:dir*(10.229+rand()*4.56)};
  });
  cars.frustumCulled=false;root.add(cars);
  const run=profile.half+profile.approach;
  return {root,drive(time,under=false){
    // Only the span above the moving ship intersects the shadow camera.
    frame.castShadow=under;
    const width=run*2;
    for(const [i,t] of traffic.entries()){
      const x=(t.station*width+t.v*time+width*10)%width-run;
      m.makeScale(t.h>1.5?7.1:3.75,t.h,1.84).setPosition(x,roadY(profile,x)+t.h*.5,t.side);
      cars.setMatrixAt(i,m);
    }
    cars.instanceMatrix.needsUpdate=true;
  }};
}
export function bakeParts(){pylon('gate').geometry();pylon('west').geometry()}
