// "Cape Lantern" is a fictional cellular ship. The shape is lofted between
// transverse stations. All ship fittings and stacks share the same roll.
import {forecastle} from './forecastle.js';
import {enamel} from './enamel.js';
import {hatch} from './hatch.js';
import {T,group,rng} from './kit.js';
import {Fabric,tint,paint,instances} from './fabric.js';
import {BW,DR,TH} from './rounds.js';

const hull=0x364e60,boot=0x844636,deck=0x98573c,trim=0xe4ddbd,stone=0x99a0a0,
  ink=0x202a30,steel=0x605959,safety=0xffba4a,rail=0xb7a890,red=0xce4c29;
const signs=[-1,1],pitch=13.4;
const stations=[
  [-115,7.3,5.56],[-112,9.85,5.47],[-106,11.21,5.23],[-97,11.9,5.14],
  [-90,12.14,5.12],[-78,12.17,5.12],[-49,12.17,5.12],[-15,12.17,5.12],
  [15,12.17,5.12],[49,12.17,5.12],[78,12.17,5.12],[86,12.13,5.15],
  [93,11.88,5.27],[100,11.03,5.53],[107,9.73,5.91],[113,8.05,6.25],
  [118,6.14,6.6],[121,4.53,6.83],[124,2.3,7.02],[126,.32,7.19]
];
// Linear interpolation matches the weather-deck faces, including the
// upward sweep to the bow. All dimensions are local to the rolling ship.
export function deckHeight(z){
  let i=1;
  while(i<stations.length-1&&z>stations[i][0])i++;
  const [a,,h]=stations[i-1],[b,,k]=stations[i];
  return T.MathUtils.lerp(h,k,T.MathUtils.clamp((z-a)/(b-a),0,1));
}
const levels=[
  // Y, extra flare at the waterline, plating colour up to next strake
  [-5.34,.7,boot],[-3.09,.87,boot],[-.12,.963,0x773d31],[.34,.979,boot],
  [.46,.983,0x4e3330],[.65,.989,hull],[2,.994,0x33495b],[3.53,1,hull],
  [-.23,1,0xced0b5],[-.12,1,0x212d36],[0,1,deck]
];
function point(i,j,s){
  const [z,w,h]=stations[i],[v,scale]=levels[j];
  const y=j>7?h+v:v,depth=1-Math.max(0,y)/h;
  const stern=Math.max(0,-z-95)/20, bow=Math.max(0,z-91)/35;
  const edge=(w-.1)*scale+.1-(bow*.18+stern*.23)*depth*Math.min(8,w);
  return [s*edge,y,z+depth*(stern*3.44-bow*5.78)];
}
// Intersect the two sides of the loft at a given height. The shoulder,
// stem and stern all recede below the sheer line. Use those intersections
// to place the wash, and to wrap markings around the flared plating.
export function sectionAt(y){
  return stations.map((station,i)=>{
    let j=0;
    while(j<levels.length-2&&point(i,j+1,1)[1]<y)j++;
    const a=point(i,j,1),b=point(i,j+1,1);
    const t=T.MathUtils.clamp((y-a[1])/(b[1]-a[1]),0,1);
    return {z:a[2]+(b[2]-a[2])*t,x:a[0]+(b[0]-a[0])*t};
  });
}
export function beamAt(section,z){
  let k=1;
  while(k<section.length-1&&section[k].z<z)k++;
  const a=section[k-1],b=section[k];
  return T.MathUtils.lerp(a.x,b.x,T.MathUtils.clamp((z-a.z)/(b.z-a.z),0,1));
}
export const berthHeight=1.123;

// Average the normals on either side of each station without welding
// colour boundaries, the transom, the deck or the edge at the stem.
export function skin(){
  const f=new Fabric();
  for(let j=0;j<levels.length-1;j++){
    const col=levels[j][2];
    for(let i=0;i<stations.length-1;i++){
      for(let s of signs){
        let face=[point(i,j,s),point(i,j+1,s),point(i+1,j+1,s),point(i+1,j,s)];
        if(s<0)face.reverse();
        f.face(tint(col,1-.006*(i%4)),...face);
      }
    }
    const n=stations.length-1;
    f.face(col,point(0,j,1),point(0,j,-1),point(0,j+1,-1),point(0,j+1,1));
    f.face(col,point(n,j,-1),point(n,j,1),point(n,j+1,1),point(n,j+1,-1));
  }
  for(let i=0;i<stations.length-1;i++){
    if(stations[i][0]===-15){
      // Plate around the working bay. The coaming has a real opening down
      // to the cell guides. A solid deck would hide the hold from above.
      const plate=(a,b,u,v)=>f.face(deck,[a,5.12,u],[a,5.12,v],[b,5.12,v],[b,5.12,u]);
      plate(-12.17,-3.75,-15,15);plate(3.75,12.17,-15,15);
      plate(-3.75,3.75,-15,-6.39);plate(-3.75,3.75,6.39,15);
    }else f.face(deck,point(i,10,-1),point(i+1,10,-1),point(i+1,10,1),point(i,10,1));
  }
  const smooth=new Map();
  const border=(levels.length-1)*stations.length*8;
  for(let i=0;i<border;i++){
    if((i>>3)%stations.length===stations.length-1)continue;
    const k=f.p.slice(3*i,3*i+3).join('/');
    if(!smooth.has(k))smooth.set(k,[]);
    smooth.get(k).push(i);
  }
  for(const shared of smooth.values()){
    if(shared.length<2)continue;
    const n=new T.Vector3();
    for(let i of shared)n.add(new T.Vector3().fromArray(f.n,3*i));
    n.normalize();
    for(let i of shared)n.toArray(f.n,3*i);
  }
  return f;
}
// Marine blue over a brick-red boot stripe. The welder's joint has a
// narrow dark toe and a sliver of rolled steel catching the light above it.
// Width is in metres with a derivative-based falloff at distance.
export function hullPaint(){
  const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.178,roughness:.446});
  mat.customProgramCacheKey=()=>'rivermouth-shell-v5';
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vHull; varying vec2 sideWall;\n'+shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vHull=position;sideWall=vec2(1.-abs(normal.y),step(.025,abs(normal.x)));
    `);
    shader.fragmentShader=`
      varying vec3 vHull;
      varying vec2 sideWall;
      float footing(vec2 v,vec2 halfSpan){
        vec2 q=abs(v)-halfSpan;
        return length(max(q,vec2(0.)))+min(max(q.x,q.y),0.);
      }
      float weldLine(vec2 dist,vec2 footprint){
        vec2 line=vec2(.027,.037);
        vec2 radius=line+.64*footprint;
        vec2 weight=(vec2(1.)-smoothstep(.0*radius,radius,abs(dist)))*line/radius;
        return max(weight.x,weight.y);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float z=vHull.z,y=vHull.y,q=abs(z);
      vec2 surface=vec2(mix(vHull.x,z,sideWall.y),y-.65);
      vec2 size=vec2(9.26,1.49);
      vec2 footprint=max(fwidth(surface),vec2(.001));
      float row=floor(surface.y/size.y);
      vec2 p=surface+vec2(mod(row,2.)*4.63,0.);
      vec2 seam=(fract(p/size+.5)-.5)*size;
      float groove=weldLine(seam,footprint);
      float bevel=weldLine(seam+vec2(.044,-.051),footprint);
      float rolled=dot(floor(p/size),vec2(74.337,18.45));
      float panel=.048*sin(rolled)+.032*sin(1.74*rolled);
      float fade=smoothstep(-.91,5.88,y);
      float wet=1.-smoothstep(-1.36,.037,y);
      float salt=1.-smoothstep(.05,.176+.032*sin(z*3.1),abs(y+1.044));
      float coat=sideWall.x*(1.-smoothstep(4.73,6.74,y));
      // Grouped drains under the freeing ports. Rust is carried down by
      // rain along the two edges of each opening. Long streaks in between
      // have a smaller value shift without pixel noise.
      float nearest=min(min(abs(q-8.),abs(q-24.)),min(abs(q-44.),abs(q-61.)));
      nearest=min(nearest,min(abs(q-80.),abs(z<0.?q-96.:q-91.)));
      float runoff=1.-smoothstep(.009,.045+.137*fade,abs(nearest-.483+.024*sin(1.93*y+z)));
      float lengthMask=smoothstep(1.76+1.47*sin(z*4.),4.28,y)*(1.-smoothstep(4.23,4.45,y));
      float stain=runoff*lengthMask*(.67+.31*cos(z*3.83+.85));
      stain+=.154*(1.-smoothstep(.296,.933,nearest))*lengthMask;
      float hawse=1.-smoothstep(.16,.96,abs(q-118.48));
      stain+=hawse*smoothstep(-.4,4.641,y)*(1.-smoothstep(4.54,5.04,y));
      float veil=.057*sin(z*2.634)*sin(z*1.92+.076*y)+.046*cos(.534*z+.41*y);
      vec3 cladding=diffuseColor.rgb*(1.02+veil+panel+.23*fade-.32*wet-.58*groove+.44*bevel);
      cladding=mix(cladding,vec3(.146,.083,.047),clamp(.615*stain+.046*groove*fade,0.,.682));
      cladding=mix(cladding,vec3(.232,.208,.136),.247*salt);
      diffuseColor.rgb=mix(diffuseColor.rgb,cladding,coat);
      // The forward store is outside the small gameplay shadow map.
      // Project its base and the winch stools onto the sloping foredeck.
      // Retain the directional shadow from the wider voyage camera.
      if(sideWall.x<.16 && z>99.){
        vec2 xz=vec2(abs(vHull.x),z);
        vec2 size=vec2(2.96,4.12);
        vec2 bay=vec2(vHull.x+1.48*mod(floor(z/4.12),2.),z);
        vec2 ds=(fract(bay/size+.5)-.5)*size;
        vec2 pix=max(fwidth(vHull.xz),vec2(.003));
        float joint=weldLine(ds,pix);
        float shine=weldLine(ds+vec2(.038,-.037),pix);
        float wear=sin(1.57*z+3.7*xz.x)+cos(.83*xz.x-.488*z);
        float wearPatch=sin(dot(floor(bay/size),vec2(13.72,28.456)));
        float store=max(footing(xz-vec2(0.,104.01),vec2(2.76,2.57)),
                        (xz.x+xz.y-108.423)*.707);
        float bits=footing(vec2(xz.x-5.05,abs(z-109.4)-2.8),vec2(.8,.75));
        float mast=length(xz-vec2(5.,110.))-.23;
        float winch=footing(xz-vec2(3.13,116.7),vec2(1.31,1.18));
        float shade=min(min(mast,bits),min(store,winch));
        float contact=1.-smoothstep(-.054,.55,shade);
        float stairs=footing(vHull.xz-vec2(3.353,106.4),vec2(.529,1.973));
        float fall=.67*contact+.19*(1.-smoothstep(-.1,1.65,shade));
        fall=max(fall,(.24+.56*smoothstep(105.,108.7,z))*(1.-smoothstep(.02,.673,stairs)));
        float lane=abs(xz.x-6.735)-.602;
        float stop=1.-smoothstep(115.08,115.19,z);
        float outline=(1.-smoothstep(.021,.039+.55*pix.x,abs(lane)))*.061/(.061+pix.x);
        float ring=(1.-smoothstep(.034,.075+.7*pix.x,abs(bits-.155)))*.072/(.072+pix.x);
        vec3 plate=diffuseColor.rgb*(.75+.045*wear+.042*wearPatch-.42*joint+.23*shine);
        plate*=1.-.37*(1.-smoothstep(-.06,.08,lane))*stop;
        plate=mix(plate,vec3(.876,.509,.131),(.61*outline+.76*ring)*stop);
        diffuseColor.rgb=plate*(1.-fall);
      }
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      // Wide satin sheen near the turn of the hull picks up the sky.
      float edge=pow(1.-clamp(dot(geometryViewDir,normal),0.,1.),2.);
      reflectedLight.indirectDiffuse*=1.+coat*(.32+.44*edge);
      reflectedLight.indirectSpecular+=reflectedLight.indirectDiffuse*vec3(.092,.163,.25)*coat;
    `);
  };
  return mat;
}

function tieUp(boat){
  // These are the only parts of the ship left on the quay on departure.
  const lines=new Fabric();
  for(const k of [0,1]){
    const points=[[5.15,7,111.95],[7.3,7.14,112.54],[13.1,4.47,130+2*k],[14.14,3.41,138+k]];
    lines.pipe(0xc9ab84,points,.084,6);
  }
  lines.put(boat).name='mooring';
}
function groundTackle(){
  const f=new Fabric('ship-bow');
  // Head rail and freeing ports follow the sheer line.
  for(const s of signs){
    for(let i=0;i<stations.length-1;i++){
      const [z,w,h]=stations[i],[z1,w1,h1]=stations[i+1];
      const a=[s*(w-.068),h,z],b=[s*(w1-.068),h1,z1];
      if(z>99||z<-106){
        f.beam(hull,[a[0],h+.295,z],[b[0],h1+.295,z1],.096,.62,[1,0,0]);
        f.rail(rail,a,b,.9,.039,3.33);
      }else{
        f.rail(rail,a,b,.86,.025,3.88);
        f.beam(0x653f32,[a[0],h+.103,z],[b[0],h1+.103,z1],.13,.166,[1,0,0]);
      }
    }
    for(let z of [-96,-80,-61,-44,-24,-8,8,24,44,61,80,91]){
      const x=s*(beamAt(sectionAt(4.43),z)+.009);
      f.box(ink,x,4.43,z,.12,.45,1.06);
      f.box(stone,x,4.29,z,.172,.08,1.16);
      for(let d of signs)f.box(stone,x,4.46,z+d*.54,.13,.4,.073);
      if(z===-24||z===24)for(let i=0;i<6;i++){
        f.box(trim,x,1.28+.22*i,z,.076,.084,i%2?.26:.42);
      }
    }
    for(let z of [106.6,112.2,-108.6,-104.9]){
      const bow=z>0;
      const y=bow?6.266-(112.2-z)*.056:5.31,x=s*(bow?5.05:7.4);
      f.box(steel,x,y+.029,z,1.6,.331,1.5);
      for(let d of signs){
        f.rod(steel,[x,y+.15,z+d*.41],[x,y+.312,z+d*.41],.369,10,.31);
        f.rod(ink,[x,y,z+d*.41],[x,y+.81,z+d*.41],.28,8);
        for(const edge of signs)f.rod(stone,[x+edge*.639,y+.183,z+d*.602],[x+edge*.639,y+.239,z+d*.602],.057,6);
        f.rod(safety,[x,y+.79,z+d*.41],[x,y+.86,z+d*.41],.32,8);
      }
    }
    const x=s*3.13;
    f.box(ink,x,6.67,116.7,2.55,.42,2.25);
    f.rod(steel,[x-1.4,7.13,116.7],[x+1.4,7.13,116.7],.68,10);
    for(let k of [-.84,0,.84])f.rod(ink,[x+k,7.13,116.7],[x+k+.15,7.13,116.7],.91,10);
    f.rod(ink,[x,7,117],[2.84*s,7.29,121],.15,6);
    f.rod(steel,[2.84*s,6.644,121],[2.84*s,7.21,121],.498,10,.427);
    f.rod(ink,[2.84*s,7.21,121],[2.84*s,7.308,121],.361,10);
    f.rod(ink,[4.56*s,4.5,118.5],[5.97*s,4.5,118.5],.65,10,.83);
    f.rod(steel,[5.69*s,4.5,118.5],[6.01*s,4.5,118.5],.47,8);
    f.beam(ink,[5.8*s,4.5,118.5],[6.4*s,2.82,118.5],.29);
    f.beam(ink,[6.41*s,2.71,117.83],[6.41*s,2.85,119.2],.32);
    const pole=s*5;
    f.rod(steel,[pole,5.963,110],[pole,6.22,110],.294,9,.218);
    f.rod(trim,[pole,6.16,110],[pole,9.38,110],.089,8);
    f.rod(ink,[pole,6.199,110],[pole,6.402,110],.133,8);
    f.pipe(steel,[[pole,6.32,110],[pole+s*.116,6.45,110],
      [pole+s*.116,9.34,110],[pole,9.474,110]],.025);
    f.box(steel,pole,9.473,110,.586,.313,.298);
    f.box(0xffd493,pole,9.473,110.153,.503,.217,.055);
    f.box(stone,pole,9.661,110.041,.644,.062,.452);
    for(let k=-1;k<=1;k++)f.box(ink,pole+.164*k,9.473,110.186,.024,.25,.024);
  }
  f.rail(rail,[-7.27,5.56,-115],[7.27,5.56,-115],.93,.038,2);
  forecastle(f);
  for(const d of signs){
    f.rod(trim,[d*.257,7.315,122.902],[d*.257,13.542,122.902],.035,5);
    for(const side of signs){
      const x=3.13*d+.646*side;
      f.rod(safety,[x,7.13,116.7],[x+.083,7.13,116.7],.697,10);
    }
  }
  for(let j=0;j<19;j++){
    const h=7.37+.326*j;
    f.rod(stone,[-.267,h,122.902],[.267,h,122.902],.035,5);
  }
  f.rod(trim,[0,7.01,123.19],[0,15.56,123.19],.25,8,.102);
  f.rod(trim,[-2.34,13.57,123.19],[2.34,13.57,123.19],.08,6);
  f.box(ink,0,12.02,123.18,1.15,.25,.86);
  f.box(safety,0,15.69,123.19,.23,.26,.24);
  for(let s of signs){
    f.rod(steel,[0,14.65,123.19],[3.91*s,6.68,117.6],.036,4);
    f.rod(steel,[0,10.36,123.19],[1.04*s,7.13,122.81],.11,6);
  }
  return f;
}
function house(){
  const f=new Fabric('ship-house');
  const glass=0x234653,wall=0xf4f2ea;
  f.box(0x864e37,0,6.83,0,20.75,3.52,12.54);
  // Engine-room ventilators below the lifeboats and a ladder to the casing.
  for(const d of signs){
    for(let i of [-1,0,1]){
      const z=i*2.97;
      f.box(steel,10.4*d,6.91,z,.11,1.45,2.67);
      for(let k=0;k<7;k++)f.box(0xad7867,10.49*d,6.32+.2*k,z,.145,.063,2.56);
    }
    f.box(trim,d*10.396,6.46,5.18,.121,2.19,.97);
    f.box(glass,d*10.471,6.94,5.18,.035,.55,.49);
    f.box(steel,d*10.45,7.61,5.18,.48,.06,1.09);
    f.box(stone,d*3.03,16.16,-5.02,.283,16.41,1.92);
    for(let i=0;i<3;i++)f.box(glass,d*1.98,10.4+i*4.1,-6.021,.47,2.52,.062);
  }
  f.box(0xe3dbcc,0,15.87,-5.32,5.98,16.37,1.28);
  f.box(steel,0,23.47,-5.42,7.8,.26,3.94);
  f.rail(trim,[-3.8,23.59,-7.32],[3.8,23.59,-7.32]);
  for(let d of signs)f.rail(trim,[d*3.8,23.59,-7.32],[d*3.8,23.59,-4.5]);
  f.box(wall,0,17.445,.42,16.45,19.33,10.2);
  f.box(trim,0,27.58,2.01,15.21,1.87,6.97);
  for(let level=0;level<7;level++){
    const y=9.31+level*2.69;
    f.box(stone,0,y-1.13,.71,17.26,.23,10.54);
    for(let i=-5;i<=5;i++){
      if(level===1&&Math.abs(i)<2)continue;
      const x=i*1.27;
      f.box(0x968b78,x,y+.055,5.54,.78,.88,.13);
      f.box(glass,x,y+.1,5.616,.62,.67,.063);
      if(Math.abs(i)>2)f.box(glass,x,y,-4.716,.685,.765,.119);
      if(i%3===0)f.box(trim,x,y+.48,5.75,.97,.12,.56);
    }
    for(let s of signs){
      for(let i=-2;i<=2;i++)f.box(glass,8.24*s,y,1.53*i+.6,.122,.74,.72);
      f.box(wall,s*8.6,y-.98,.53,1.13,.214,10.63);
      f.box(steel,s*8.6,y-.854,.53,1.03,.049,10.63);
      if(level>=2){
        const d=level%2?1:-1;
        f.beam(stone,[s*8.639,y-.921,d*2.03],[s*8.639,y+1.73,d*4.26],.72,.19,[0,1,0]);
        f.beam(wall,[s*9.04,y+.04,d*2.03],[s*9.04,y+2.67,d*4.26],.09);
      }
      f.rail(wall,[s*9.13,y-.9,-4.7],[s*9.13,y-.9,5.84],.94,.037,2.17);
      f.rail(wall,[s*9.13,y-.9,5.84],[s*8.05,y-.9,5.84],.94,.037,1.6);
    }
  }
  // Keep the navigation deck and radar assembly together above seven tiers.
  const bridge=f.p.length;
  // Projecting bridge wings, raked wheelhouse glass and mullions.
  f.box(wall,0,20.05,2.06,25.72,.87,8.4);
  f.box(steel,0,20.51,2.06,25.82,.13,8.4);
  f.box(wall,0,20.95,2.13,17.64,1.29,7.31);
  f.post(glass,[0,21.57,2.13],[0,22.86,2.38],17.64,7.31,18.35,7.81);
  for(let j=-6;j<=6;j++)f.beam(wall,[j*1.42,21.57,5.81],[j*1.47,22.89,6.321],.102);
  f.box(wall,0,22.99,2.36,19.65,.31,8.79);
  f.box(0x8b5d48,0,23.18,2.36,18.99,.11,8.4);
  f.rail(trim,[-9.28,23.28,6.43],[9.28,23.28,6.43],.88,.033,1.6);
  for(let s of signs){
    f.rail(trim,[s*9.28,23.28,6.43],[s*9.28,23.28,-1.77],.88,.033,1.6);
    f.beam(wall,[s*8,16.31,4],[s*12.12,19.66,4],.56);
    f.rail(wall,[s*12.7,20.47,-2],[s*12.7,20.47,6.25],1.06,.043,2);
    f.rail(wall,[s*12.7,20.47,6.25],[s*8.3,20.47,6.25],1.06,.043,2);
    f.rod(trim,[s*6.71,23.11,2.81],[s*6.71,25.22,2.81],.127,6);
    f.rod(trim,[s*6.71,25,2.81],[s*6.71,25.86,2.81],.72,10,.64);
    f.rod(trim,[s*6.71,25.86,2.81],[s*6.71,26.29,2.81],.64,10,.28);
    for(let j=-1;j<=1;j++)f.rod(steel,[s*5.23,23,2+j*1.83],[s*5.23,25.38+j*.63,2+j*1.83],.054,5);
    for(let j=-2;j<=2;j++)f.beam(wall,[s*8.84,21.51,2.15+1.4*j],[s*9.215,22.94,2.4+1.49*j],.115);
    f.box(wall,s*11.23,20.919,5.81,3.1,.91,.73);
    f.box(red,s*12.31,20.17,2.08,1.15,.67,8.41);
    f.box(ink,s*11.36,21.424,5.915,2.83,.106,.55);
    f.box(s<0?0xb92118:0x088452,s*12.731,21.27,5.74,.24,.49,.37);
    // Fully enclosed orange lifeboats suspended in davits four tiers below.
    const skiff=f.p.length;
    const x=s*10.25;
    for(let d of [-1,1]){
      f.beam(trim,[s*8.89,8.55,d*2.39],[x,13.96,d*2.39],.31);
      f.beam(steel,[x,13.96,d*2.39],[x,11.98,d*2.39],.08);
    }
    f.post(0xce3c15,[x,10.05,0],[x,11.16,0],1.84,4.65,2.5,7.63);
    f.post(0xef6418,[x,11.16,0],[x,12.12,0],2.51,7.64,1.94,5.17);
    f.box(ink,x,11.12,0,2.56,.116,7.7);
    f.box(glass,x+s*1.07,11.57,.22,.2,.36,3.22);
    for(let k=skiff+1;k<f.p.length;k+=3)f.p[k]-=8.07;
  }
  f.box(wall,0,21.09,-1.61,17.86,.99,.31);
  f.box(glass,0,22.13,-1.66,17.8,1.13,.31);
  f.rail(trim,[-9.28,23.28,-1.77],[9.28,23.28,-1.77],.88,.033,1.6);
  // Uptakes, exhaust stacks, radar mast.
  f.post(0xc74c2d,[0,15.6,-4.3],[0,24.82,-5.25],6.44,4.4,5.31,3.16);
  f.box(trim,0,21.46,-4.95,5.97,.45,3.88);
  f.box(ink,0,24.69,-5.25,5.44,1.91,3.46);
  for(let i=-1;i<=1;i++)f.rod(ink,[i*1.43,25,-5.43],[i*1.43,26.21,-5.83],.51,8,.41);
  f.rod(trim,[0,23.21,2.81],[0,30.76,2.81],.28,8,.129);
  for(let s of signs)f.beam(trim,[s*1.31,23.19,2.81],[0,28.59,2.81],.13);
  for(let j=0;j<3;j++){
    f.box(wall,0,25.11+2.06*j,2.82,8.1-j*1.75,.12,.21);
    f.box(ink,0,25.35+2.06*j,3.62,1.13,.29,1.34);
    f.box(trim,0,25.68+2.06*j,3.88,4.33-.92*j,.27,.31);
  }
  for(let k=bridge+1;k<f.p.length;k+=3)f.p[k]+=8.07;
  return f;
}
function lashing(detail,lower=false){
  const f=new Fabric(detail?lower?'ship-step':'ship-lash':'');
  const ochre=0xb8935a;
  f.box(steel,0,5.65,0,22.98,.41,1.02);
  for(let y of [8.09,10.69]){
    const step=lower&&y>9?5:0;
    f.box(0x494846,step*.5,y,0,22.66-step,.19,.98);
    f.box(ochre,step*.5,y+.106,0,22.64-step,.056,.97);
    if(detail){
      for(let s of signs)f.rail(rail,[-11.19+step,y+.13,.45*s],[11.19,y+.13,.45*s],.81,.023,2.47);
      for(let j=-11+step;j<=11;j++)f.box(steel,j,y+.135,0,.29,.042,.92);
    }
  }
  for(let j=0;j<=9;j++){
    const x=BW*(j-4.5);
    const low=lower&&j<2;
    f.box(steel,x,low?6.785:8.06,0,.16,low?3.07:5.62,.51);
    if(j!==9)for(let k=0;k<(low?1:2);k++){
      const y=5.63+k*2.55,d=(j+k)%2?1:-1;
      f.beam(rail,[x+1.25+d*1.16,y,.1],[x+1.25-d*1.16,y+2.4,.1],detail?.092:.074);
    }
    if(detail){
      f.box(ochre,x,low?6.905:8.18,.264,.19,low?2.48:5.03,.05);
      if(j%3===0){
        for(let s of signs)f.box(rail,x+.29*s,low?7.245:8.52,.5,.053,low?3.58:6.13,.05);
        for(let k=0;k<(low?10:18);k++)f.box(rail,x,5.9+k*.313,.5,.58,.036,.039);
      }
      for(const s of signs){
        f.box(0xc5753e,x,low?8.23:10.83,s*.424,.28,.27,.22);
        f.box(0x333439,x,low?8.29:10.89,s*.479,.13,.13,.134);
      }
    }
  }
  return f;
}
export function transverse(){
  const f=new Fabric();
  f.box(hull,0,.79,-6.07,23.86,8.62,.21);
  f.box(steel,0,-3.83,0,19.3,.46,12.63);
  f.box(0x352d2b,0,-4.43,.12,11.33,1.06,12.36);
  for(let s of signs){
    f.post(hull,[s*9.06,-4.6,0],[s*10.52,5.07,0],1.04,12.76,3.25,12.76);
    f.box(0x844631,s*10.14,5.18,.15,4.1,.82,12.64);
    f.box(trim,s*11.86,5.78,.15,.12,.46,12.62);
    f.box(0x416477,s*10.42,.68,6.43,2.95,8.73,.1);
    for(let j=0;j<4;j++)f.box(0x777372,s*10.45,-3.73+j*2.78,6.53,3.1,.13,.14);
    for(let j of [0,1])f.box(hull,s*(9+j*2.98),.76,6.58,.18,8.95,.26);
    f.post(boot,[s*7.95,-5.36,6.45],[s*10.02,-3.62,6.45],2.16,.34,3.97,.35);
    f.box(ink,s*9.29,-4.05,6.66,2.86,.22,.12);
    f.box(boot,s*11.98,.76,6.61,.245,8.84,.16);
  }
  f.box(boot,0,-5.11,6.43,16.55,.62,.47);
  for(let x=-8;x<=8;x+=2)f.box(0x897766,x,-4.58,6.739,.124,1.17,.14);
  f.box(0x9a7763,0,-3.992,6.754,16.25,.098,.121);
  f.box(hull,0,-4.41,6.44,16.93,.92,.46);
  for(let j=0;j<8;j++)f.box(0x9f846c,BW*(j-3.5),.54,6.18,.082,8.17,.13);
  for(let x of [-6.25,6.25]){
    f.box(steel,x,5.19,.04,4.991,.81,12.93);
    f.box(0xb69875,x,5.45,6.57,4.99,.167,.12);
    for(let j=-2;j<=2;j++)f.box(0x362f2d,x+j*.964,5.17,6.548,.851,.33,.151);
  }
  return f;
}
export function bakeParts(){
  groundTackle().geometry();house().geometry();lashing(true).geometry();lashing(true,true).geometry();
}
// A single curved decal sheet for both flanks and the sloping transom.
// Panel corners are reprojected onto the loft at each height and station.
const atlas={
  ship:[4,4,990,118],home:[4,139,748,102],plimsoll:[4,260,310,310],
  scale:[830,138,190,883],thruster:[342,264,239,242],tug:[597,264,196,238]
};
export const registry=['CAPE LANTERN','OAKLAND'];
export const scaleStations=[-101.6,94.32];
function hullDecals(c){
  const white='#f8edd2';
  c.fillStyle=white;c.strokeStyle=white;c.textAlign='center';c.lineJoin='round';c.lineCap='square';
  c.font='bold 113px Arial';c.fillText(registry[0],499,104,963);
  c.font='bold 91px Arial';c.fillText(registry[1].split('').join(' '),378,222,695);
  c.lineWidth=10;c.beginPath();c.arc(139,435,53,0,Math.PI*2);c.stroke();
  c.fillRect(57,430,164,10);c.fillRect(68,315,142,7);c.fillRect(235,398,7,97);
  for(let j=0;j<5;j++)c.fillRect(237,399+j*23,36,5);
  // Bow thruster and marked pushing point.
  c.lineWidth=12;c.beginPath();c.arc(461,385,91,0,Math.PI*2);c.stroke();
  c.save();c.translate(461,385);c.beginPath();c.arc(0,0,12,0,Math.PI*2);c.fill();
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);
    c.beginPath();c.moveTo(-4,1);c.bezierCurveTo(-75,-76,28,-98,15,-48);c.lineTo(3,1);c.fill();
  }
  c.restore();
  c.beginPath();c.moveTo(626,316);c.lineTo(695,404);c.lineTo(764,316);c.closePath();c.stroke();
  c.font='bold 62px Arial';c.fillText('TUG',695,473,157);
  for(let i=0;i<=30;i++){
    const y=997-i*27.5,major=i%5===0;
    c.fillRect(845,y-3,major?52:31,major?6:4);
    if(major){
      c.font='bold 43px Arial';
      c.fillText((9+i/5)+'M',952,y+14,95);
    }else{
      c.font='bold 24px Arial';c.fillText(String((i%5)*2),908,y+8);
    }
  }
}
export function markingSheet(){
  const pos=[],uv=[],ids=[],ranges=[];
  function stencil(id,cols,rows,point){
    const [x,y,w,h]=atlas[id],first=pos.length/3;
    for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++){
      const u=col/cols,v=row/rows;
      pos.push(...point(u-.5,v-.5));
      uv.push((x+u*w)/1024,1.-(y+h-v*h)/1024);
      if(row<rows&&col<cols){
        const i=first+row*(cols+1)+col;
        ids.push(i,i+1,i+cols+1,i+1,i+cols+2,i+cols+1);
      }
    }
    ranges.push({id,first,end:pos.length/3});
  }
  for(const s of signs){
    function flank(id,z,y,w,h,c=3,n=6){
      stencil(id,c,n,(u,v)=>{
        const a=z-s*w*u,b=y+h*v;
        return [s*(beamAt(sectionAt(b),a)+.032),b,a];
      });
    }
    flank('ship',103.45,3.968,8.77,1.06,19,3);
    flank('plimsoll',0,1.77,2.51,2.51);
    flank('thruster',111.62,1.95,1.18,1.25);
    for(const z of [-68,68])flank('tug',z,3.68,1.04,1.27);
    for(const z of scaleStations)flank('scale',z,1.54,1.32,6.21,2,32);
  }
  function stern(id,y,w,h){
    stencil(id,2,5,(u,v)=>{
      const a=y+h*v;
      return [-w*u,a,sectionAt(a)[0].z-.039];
    });
  }
  stern('ship',4.248,10.64,1.096);stern('home',3.054,5.036,.678);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ids);g.computeVertexNormals();g.userData.ranges=ranges;
  return g;
}
function lettering(root){
  const mat=new T.MeshStandardMaterial({map:paint(1024,1024,hullDecals),roughness:.596,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const marks=new T.Mesh(markingSheet(),mat);
  marks.name='Registration, draughts and hull marks';marks.receiveShadow=true;root.add(marks);
}

function adjacent(kit,root){
  const random=rng(77268),batch=kit.batch(root,640),hatches=new Fabric(),edge=[],near=[];
  let serial=73;
  // Group neighbouring bays in uneven runs. Keep a sightline over the near hatch.
  const bays=[
    [-7,3,3],[-5,4,5],[-4,4,4],[-3,4,5],[-2,4,3],[-1,4,3],
    [1,4,2],[2,4,3],[3,4,5],[4,4,4],[5,4,4],[6,4,3],[7,3,2]
  ];
  for(const [i,extent,layers] of bays){
    const z=i*pitch;
    hatches.box(0x805442,0,5.35,z,extent*5+2.55,.48,12.81);
    for(let row=-extent;row<=extent;row++){
      const height=i===1&&row<=-2?1:Math.max(1,layers-Number((Math.abs(row)===extent&&layers>2)||random()<.17));
      let old=-1;
      for(let j=0;j<height;j++){
        let k=[0,2,1,2,6,7,5,3,0,4,2,7,6,8,1,9][Math.floor(random()*16)];
        if(k===old)k=(old+3)%10;
        old=k;
        batch.add(++serial,row*BW,5.6+TH*(j+.5),z,
          (j===height-1?1:.7)*(.88+random()*.34),0,random()>.29?0:Math.PI,k);
      }
    }
  }
  batch.commit();
  for(let j=-5;j<=7;j++){
    const z=(j-.5)*pitch;
    if(j===-5||j===7)continue;
    (j===0||j===1?near:edge).push(new T.Matrix4().makeTranslation(0,0,z));
    if(j===0||j===1){
      // Security rods stop at the lower tiers, leaving the working tier free.
      for(let col=-4;col<=4;col++)for(let d of signs){
        const x=col*BW,offset=j?1:-1;
        hatches.rod(0x827b65,[x+d*1.16,5.59,z-.29*offset],[x-d*1.14,8.21,z-.57*offset],.031,4);
      }
    }
  }
  instances(root,lashing(true).geometry(),[near[0]]);
  instances(root,lashing(true,true).geometry(),[near[1]]);
  instances(root,lashing(false).geometry(),edge);
  for(let s of signs)hatches.box(deck,s*7.507,5.35,0,7.49,.48,12.8);
  hatches.put(root);
}
export function vessel(kit,full,slice,sim){
  const boat=group(full),cut=group(slice);
  transverse().put(cut);
  const opening=hatch(kit,slice,full,sim);
  skin().put(boat,hullPaint());
  lettering(boat);tieUp(boat);groundTackle().put(boat,enamel);house().put(group(boat,0,0,-80.4),enamel);
  adjacent(kit,boat);
  return {
    boat,section(visible,monitor){cut.visible=visible;opening.section(visible,monitor)},
    update(t,time){boat.rotation.z=cut.rotation.z=-sim.state.th;opening.update(t,time)}
  };
}
