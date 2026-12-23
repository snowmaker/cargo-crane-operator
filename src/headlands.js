// The camera sees a compressed Bay. The strata, vegetation and low ridges
// use different scales of the same irregular shoreline.
import {T,group,rng} from './kit.js';
import {Fabric,tint,instances,unlit} from './fabric.js';

const signs=[-1,1],tau=2*Math.PI;
const sand=0xcaaa78,brush=0x7b7a48,chert=0x604434,rock=0x87765b,ochre=0xb8925a;
function bluffs(seed,rx,rz,h,island=false){
  const f=new Fabric(),rand=rng(seed),n=island?82:118;
  const bands=island?[[1.079,-.125],[1.051,.009],[1.01,.113],[.923,.412],[.792,.866],[.69,1],[.4,1]]:
    [[1.068,-.078],[1.015,.005],[1,.05],[.893,.198],[.804,.355],[.701,.49],[.59,.632],[.493,.742],[.377,.87],[.266,.956],[.159,.942],[.088,.986]];
  const table=[],surface=[],shared=new Map();
  // Use the same normal across the hillside triangles. Leave the individual
  // boulders and Alcatraz's cliff faces angular against the water.
  function slope(col,a,b,c){
    const start=f.vertices;
    f.tri(col,a,b,c);
    if(island)return;
    for(const [k,v] of [a,b,c].entries()){
      if(!shared.has(v))shared.set(v,[]);
      shared.get(v).push(3*(start+k));
    }
  }
  const peak=[0,h,0];
  for(let i=0;i<n;i++){
    const a=i*tau/n,ragged=.037*Math.sin(a*13+seed)+.026*Math.cos(a*21+2.62)+.019*Math.sin(a*39);
    const shore=1+ragged+.071*Math.sin(5*a+1)+.04*Math.cos(3*a+2);
    const ridge=.178*Math.sin(a*3.5+seed)+.132*Math.cos(a*7+1.42)+.065*Math.sin(a*12.29);
    const tableRow=[];
    const noise=rand();
    for(const [j,[scale,v]] of bands.entries()){
      const blend=island?Number(j>=5):0;
      const r=scale*(shore+(rand()-.5)*.033);
      const rolling=1+ridge*(1-v*.61)+.068*(noise-.48)+.073*(rand()-.5);
      const y=island?blend?h:Math.min(h,h*v*rolling):h*v*rolling;
      const x=rx*(Math.cos(a)*r+(island?0:.16*(1-scale)));
      const z=rz*(Math.sin(a)*r+.031*Math.sin(a*8));
      tableRow.push([x,y,z]);
      if(!island&&j>3&&j<10&&rand()<.315)surface.push([x,y,z,1.44+rand()*3.62]);
    }
    table.push(tableRow);
  }
  for(let i=0;i<n;i++){
    const l=table[i],r=table[(i+1)%n];
    const gain=.79+rand()*.324;
    for(let j=0;j<bands.length-1;j++){
      const cliff=j<(island?4:3);
      const col=j===0?chert:cliff?(rand()<.3?rock:ochre):rand()>.51?sand:brush;
      const a=l[j],b=l[j+1],c=r[j+1],d=r[j];
      slope(tint(col,gain),a,b,c);slope(tint(col,gain*(.817+rand()*.29)),a,c,d);
    }
    slope(brush,l.at(-1),peak,r.at(-1));
    if(rand()>.17){
      const [x,,z]=l[1],angle=i*tau/n;
      let size=(.527+rand()*1.78)*Math.min(3,h/18);
      for(let j=0;j<2;j++){
        const dx=rand()*7.53,px=x+dx*Math.cos(angle),pz=z+dx*Math.sin(angle);
        f.rod(tint(rock,.52+.39*rand()),[px,-size*.61,pz],[px+size*.36,size*.59*rand(),pz+.26],size,5,size*.5);
        size*=.636;
      }
    }
  }
  const mean=new T.Vector3(),part=new T.Vector3();
  for(const ix of shared.values()){
    mean.set(0,0,0);
    for(const n of ix)mean.add(part.fromArray(f.n,n));
    mean.normalize();
    for(const n of ix)mean.toArray(f.n,n);
  }
  return {f,surface};
}
function trees(parent,points,seed){
  const rand=rng(seed),f=new Fabric();
  f.rod(0x46382e,[0,-.43,0],[.064,.854,.09],.071,5,.041);
  for(const [x,y,z,r] of [[-.145,.481,0,.323],[.231,.64,.118,.293],[-.093,.717,.158,.303],[.037,.889,-.099,.291]]){
    f.rod(0x303823,[x,y-.192,z],[x,y,z],r*.521,6,r);
    f.rod(0x4c5127,[x,y,z],[x,y+.18,z],r,6,r*.323);
  }
  if(points.length){
    const bush=instances(parent,f.geometry(),points.map(([x,y,z,s])=>new T.Matrix4().compose(
      new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),tau*rand()),
      new T.Vector3(s*(.72+rand()*.581),s,s))));
    bush.castShadow=false;
  }
}
export function marin(parent,seed,land){
  const root=group(parent);
  const {f,surface}=bluffs(seed,348,223,128);
  f.put(root,land).castShadow=false;
  const grove=surface.filter((p,i)=>i%3!==1).map(([x,y,z,r])=>[x,y,z,r*2.46]);
  trees(root,grove,seed);
  return root;
}
const plaster=0xd6be92,roof=0x6d5145,sash=0x423e38,oxide=0x9e4d32,metal=0x605852;
function garrison(f,x,y,z,w,h,d,count,levels,wall=plaster){
  f.box(wall,x,y+h*.5,z,w,h,d);
  f.box(0x957256,x,y+.324,z,w+.416,.914,d+.415);
  f.box(0xad9673,x,y+h-.38,z,w+.504,.467,d+.54);
  f.box(roof,x,y+h+.116,z,w+.72,.418,d+.792);
  for(const side of signs){
    for(let j=0;j<count;j++){
      const cx=x+((j+.5)/count-.5)*w;
      for(let k=0;k<levels;k++){
        const cy=y+h*(.768+k)/(levels+.54);
        f.box(sash,cx,cy,z+side*(d*.5+.032),.429*w/count,h*.5/levels,.138);
      }
      if(j%2===0)f.box(0xc7ac86,cx-.41*w/count,y+h*.532,z+side*.5*d,.356,h*.905,.577);
    }
    for(let j=-1;j<=1;j++)f.box(sash,x+side*(w*.5+.045),y+.53*h,z+j*d*.238,.117,h*.346,d*.121);
  }
}
export function rockBuildings(){
  const f=new Fabric('strait-lighthouse'),base=15.7;
  // Long barred block and hospital, stepped terraces and the approach road.
  garrison(f,1,base,-.91,52.62,10.16,16.2,21,3);
  garrison(f,-30,base,-.67,9.7,8.29,15.3,4,2,0xad895f);
  garrison(f,20,base,9.21,16,7.13,6.86,7,2,0xb59869);
  f.box(0x8c7656,2.51,26.64,0,39.7,1.009,3.75);
  for(let i=-3;i<=3;i++)f.box(0x564b41,i*5.358,27.311,.23,1.991,.678,1.517);
  f.box(rock,-7,11.3,18.56,54.58,5.321,6.26);
  garrison(f,-18,13.91,17.13,14.54,3.86,6.87,6,1);
  f.box(0x857865,4.2,9.021,22.71,37.152,3.57,3.849);
  f.beam(0xb1a388,[-24.41,3.275,27.58],[19.234,11.081,21.23],1.22,3.31);
  f.box(0xb08a60,-34.1,2.286,26.86,28.9,2.1,9.075);
  for(const z of [29.9,32.621]){
    f.box(roof,-17.585,1.23,z,31,.651,2.58);
    for(let j=0;j<10;j++)f.box(metal,-32+j*3.279,.4,z,.472,1.976,.463);
  }
  // Lighthouse and black lantern gallery.
  const x=31.862,z=4.553;
  f.rod(0xebdabb,[x,base-.76,z],[x,34.127,z],2.359,12,1.342);
  f.rod(plaster,[x,33.57,z],[x,34.224,z],1.521,12,2.134);
  f.rod(0x34383f,[x,34.184,z],[x,34.617,z],2.263,12);
  f.rod(plaster,[x,34.591,z],[x,35.504,z],1.361,12);
  f.rod(0x343637,[x,35.451,z],[x,37.034,z],1.262,12);
  f.rod(0x353639,[x,37.034,z],[x,38.129,z],1.731,12,.211);
  f.rod(metal,[x,38,z],[x,39.273,z],.075,6);
  for(let i=0;i<10;i++){
    const a=i*tau/10,b=(i+1)*tau/10;
    const P=(q,h)=>[x+2.104*Math.sin(q),h,z+2.104*Math.cos(q)];
    f.beam(sash,P(a,34.39),P(a,35.512),.082);
    f.beam(sash,P(a,35.512),P(b,35.512),.083);
  }
  for(let i=0;i<3;i++)f.box(0x5b5249,x,19.7+i*4.84,z+2.106-i*.26,.601,1.262,.103);
  // Water tower on an open, cross-braced frame.
  const X=-41.873,Z=-.094;
  for(let i=0;i<8;i++){
    const a=i*tau/8,b=(i+1)*tau/8;
    const p=(q,h)=>[X+(3.7-(h-14)*.043)*Math.cos(q),h,Z+(3.7-(h-14)*.043)*Math.sin(q)];
    f.beam(oxide,p(a,13.68),p(a,27.726),.298);
    for(let j=14;j<27;j+=4.5){
      f.beam(metal,p(a,j),p(b,j+4.5),.109);
      f.beam(metal,p(a,j+4.5),p(b,j),.11);
    }
  }
  f.rod(metal,[X,25.6,Z],[X,28,Z],.732,16,3.665);
  f.rod(0xaba48d,[X,27.818,Z],[X,35.926,Z],3.951,20);
  f.rod(roof,[X,35.695,Z],[X,37.1,Z],4.405,20,.513);
  for(const h of [28,29.802,33.141,35.5])f.rod(metal,[X,h,Z],[X,h+.236,Z],4.041,20);
  f.rod(0x9d643e,[-20,25.69,-6.612],[-20,32.36,-6.612],.84,10,.563);
  return f;
}
export function alcatraz(parent,land){
  const root=group(parent),{f}=bluffs(3023,72.325,28.617,15.7,true);
  f.put(root,land).castShadow=false;
  rockBuildings().put(root).castShadow=false;
  const beacon=new Fabric();
  beacon.rod(0xffe3a7,[31.862,35.795,4.553],[31.862,36.84,4.553],1.279,12);
  beacon.put(root,unlit);
  const grove=rng(921),pts=[];
  for(let i=0;i<61;i++){
    const x=grove()*97-48;
    pts.push([x,14.446,-11.231+grove()*4,(.2+grove()*.8)*(x>11?4.6:6.52)]);
  }
  trees(root,pts,2251);
  return root;
}
// The low brick casemates and iron lantern at the south approach.
// The sea wall is submerged a little so it meets the water at both ends.
function casemates(){
  const f=new Fabric('point-battery'),brick=0x98533c,rim=0xb67059,dark=0x342825;
  f.post(0x867c69,[0,-.7,0],[0,2,0],61,33,59,31);
  f.box(brick,0,7.43,0,46.58,11.63,20.91);
  f.box(0x683b2e,0,13.14,0,47.13,.71,21.34);
  for(const s of signs){
    for(let level=0;level<3;level++){
      const y=3.573+3.39*level;
      for(let j=-7;j<=7;j++){
        const x=j*2.962;
        f.box(dark,x,y,10.49*s,1.393,1.54,.16);
        f.post(dark,[x,y+.76,10.49*s],[x,y+1.188,10.49*s],1.394,.159,.86,.157);
      }
      for(let j=-3;j<=3;j++)f.box(dark,23.339*s,y,j*2.61,.186,1.832,1.234);
      f.box(rim,0,y+1.551,10.477*s,46.882,.213,.264);
      f.box(rim,23.334*s,y+1.551,0,.268,.213,21.12);
    }
    f.box(0xc3946a,0,13.686,s*10.345,47.189,.521,.619);
    f.box(brick,s*23.1,13.831,0,.923,1.013,21.22);
    f.box(0xafa899,0,2,s*14.81,59.194,.47,.556);
  }
  for(const x of [-18,-10,3,18])f.box(0xa9654b,x,14.223,-4.76,1.429,2.456,1.66);
  for(let k=0;k<6;k++){
    const a=k*tau/6,b=a+tau/6;
    const low=[-8+Math.cos(a)*3.58,13.3,6+Math.sin(a)*3.58];
    const high=t=>[-8+Math.cos(t)*1.93,20.69,6+Math.sin(t)*1.93];
    f.beam(metal,low,high(a),.305);
    f.beam(metal,low,high(b),.19);
  }
  f.rod(0x392f2b,[-8,20.384,6],[-8,20.92,6],3.02,10);
  f.rod(0x333035,[-8,20.92,6],[-8,23.451,6],1.885,10);
  f.rod(0x5b4d3b,[-8,23.451,6],[-8,25.084,6],2.53,10,.317);
  f.rod(0x3f3429,[-8,24.9,6],[-8,26.25,6],.1,6);
  return f;
}
export function fortPoint(parent,land){
  const root=group(parent);
  const {f}=bluffs(269,47.42,22.91,1.72,true);
  f.put(root,land).castShadow=false;
  casemates().put(root).castShadow=false;
  return root;
}

export function bakeParts(){rockBuildings().geometry();casemates().geometry()}

// Light and dark beds of chert across the faces, golden grass and groups
// of cypress above the cliffs. The two-channel tile has filtered mip levels.
export function shale(tile){
  const m=new T.MeshStandardMaterial({vertexColors:true,metalness:.02,roughness:.89,side:T.DoubleSide});
  m.onBeforeCompile=shader=>{
    shader.uniforms.uGrain=tile;
    shader.vertexShader='varying vec3 vHill; varying float vRise;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vHill=position; vRise=abs(normal.y);');
    shader.fragmentShader='varying vec3 vHill; varying float vRise; uniform sampler2D uGrain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=vHill.xz+vec2(vHill.y*.28,vHill.y*.831);
      vec2 bed=texture2D(uGrain,p*.0043).xy;
      vec2 weeds=texture2D(uGrain,p*.018+.008*bed).xy;
      vec2 chips=texture2D(uGrain,p*.064+weeds*.013).xy;
      float rough=.55*bed.y+.3*weeds.x+.15*chips.y;
      float rise=smoothstep(.27,.893,vRise+weeds.x*.25);
      float tree=smoothstep(.48,.62,rough+.091*(1.-rise));
      vec3 soil=mix(vec3(.196,.129,.064),vec3(.38,.235,.099),rise);
      soil=mix(soil,vec3(.041,.045,.023),tree);
      float rain=smoothstep(-1.,8.,vHill.y+weeds.y*2.);
      vec3 strata=mix(vec3(.118,.064,.039),vec3(.37,.213,.117),chips.x);
      strata*=.821+.307*cos(vHill.y*3.+p.x*.62+chips.y*5.71+bed.x*3.2);
      float cliff=1.-rain*smoothstep(.116,.869,vRise+rough*.22);
      vec3 stone=mix(soil,strata,cliff);
      stone*=.41+weeds.y*.54+chips.x*.71;
      diffuseColor.rgb=mix(diffuseColor.rgb,stone,.964)*(.424+.514*rain);
    `);
  };
  return m;
}
