import {hang} from './pose.js';
// A forty-foot hardtop launch on its shipping cradle. Local +Z is the bow.
// All geometry lives below the four upper sockets. It has no collision
// system of its own. The one wide object in simulation.js is authoritative.
import {T,group} from './kit.js';
import {Fabric,paint,label,bakedLight,unlit} from './fabric.js';
import {weather} from './light.js';
import {TH,BW} from './rounds.js';

const both=[-1,1];
const gel=0xfff8e9,cream=0xe0ddcc,ivory=0xefe5c5,steel=0xc6d6dc,
  titanium=0x838e8a,teak=0xc28b57,navy=0x153957,seal=0x151f29,
  jade=0x125462,copper=0xe69f51,carbon=0x1b242c,screen=0x0e303d;
const rack=0x254956,edge=0x456d71,rust=0x76513b,signal=0xf45b19,glow=0xffbc34;
// Half breadth, keel height and sheer line at stations along the waterline.
const sections=[
  [-5.21,1.405,.762,1.62],[-5.13,1.532,.68,1.676],[-4.91,1.686,.554,1.735],
  [-4.48,1.784,.471,1.783],[-3.66,1.859,.452,1.808],[-2.49,1.914,.438,1.824],
  [-1.31,1.95,.439,1.858],[0,1.966,.451,1.902],[1.08,1.941,.502,1.963],
  [2.05,1.862,.617,2.033],[2.89,1.711,.78,2.1],[3.6,1.511,.936,2.161],
  [4.19,1.259,1.111,2.216],[4.645,.986,1.3,2.249],[5.009,.702,1.52,2.272],
  [5.311,.414,1.75,2.294],[5.528,.146,2.025,2.303],[5.609,.032,2.216,2.314]
];
const strakes=[
  [.012,0,0x182a39],[.44,.104,0x233c50],[.775,.227,0x0e2a3b],[.893,.287,0x28465b],
  [.916,.319,0xd9ae79],[.921,.34,0x133c54],[.958,.524,navy],[.977,.617,0x22455f],
  [.982,.68,gel],[.99,.704,gel],[.999,.83,0xe8e5d8],[1,.879,seal],
  [1.009,.899,steel],[1.009,.922,gel],[.996,.937,gel],[.985,1,gel]
];
const sectionAt=z=>{
  let i=1;
  while(i<sections.length-1&&z>sections[i][0])i++;
  const a=sections[i-1],b=sections[i],t=T.MathUtils.clamp((z-a[0])/(b[0]-a[0]),0,1);
  return a.map((n,j)=>n+(b[j]-n)*t);
};
function side(s,[z,b,k,h],[w,a],offset=0){
  return [s*(w*b+offset),k+(h-k)*a,z];
}
function surface(f,c,sign,a,b,d,e){
  if(sign>0)f.face(c,a,b,d,e);
  else f.face(c,e,d,b,a);
}
// One station per change of curvature, with continuous normals along each
// enamel strake and a sharp vertex split across each chine.
function strip(f,c,lower,upper,sign){
  const id=f.vertices;
  for(let i=0;i<lower.length-1;i++)surface(f,c,sign,lower[i],upper[i],upper[i+1],lower[i+1]);
  for(let j=1;j<lower.length-1;j++){
    const i=id+4*j;
    for(const [a,b] of (sign>0?[[i-1,i],[i-2,i+1]]:[[i-4,i+3],[i-3,i+2]])){
      const v=new T.Vector3().fromArray(f.n,3*a).add(new T.Vector3().fromArray(f.n,3*b)).normalize();
      v.toArray(f.n,a*3);v.toArray(f.n,b*3);
    }
  }
}
function hull(){
  const f=new Fabric('launch-enamel');
  const end=sections.length-1;
  for(const s of both){
    for(let j=0;j<strakes.length-1;j++){
      strip(f,strakes[j][2],sections.map(st=>side(s,st,strakes[j])),
            sections.map(st=>side(s,st,strakes[j+1])),s);
    }
    for(let j=0;j<strakes.length-1;j++){
      const st=sections[s>0?0:end];
      surface(f,strakes[j][2],s,side(-1,st,strakes[j]),side(-1,st,strakes[j+1]),
        side(1,st,strakes[j+1]),side(1,st,strakes[j]));
    }
  }
  for(let j=1;j<=end;j++){
    const a=sections[j-1],b=sections[j];
    f.face(gel,side(-1,a,[.985,1]),side(-1,b,[.985,1]),side(1,b,[.985,1]),side(1,a,[.985,1]));
    f.face(seal,side(-1,a,[.012,0]),side(1,a,[.012,0]),side(1,b,[.012,0]),side(-1,b,[.012,0]));
  }
  // Knife-edged ribbons of glazing are let into both sides of the topsides.
  for(const s of both){
    const windows=[[-4.21,-3.19],[-2.91,-1.79],[-1.46,1.94],[2.15,3.36]];
    for(const [a,b] of windows){
      const zs=[a,a+.106,...sections.map(k=>k[0]).filter(z=>z>a+.13&&z<b-.14),b-.113,b];
      const curve=(high,resize,d)=>zs.map((z,i)=>{
        const pinch=i===0||i===zs.length-1?.038:0;
        const y=high?.831+resize-pinch:.715-resize+pinch;
        return side(s,sectionAt(z),[.991+.08*(y-.7),y],d);
      });
      strip(f,0x6e7b82,curve(false,.024,.009),curve(true,.024,.009),s);
      strip(f,0x122b3a,curve(false,0,.02),curve(true,0,.02),s);
    }
  }
  return f;
}
function flatDeck(f,col,pts,y,t=.04){
  const n=pts.length;
  let cx=0,cz=0;
  for(const [x,z] of pts){cx+=x/n;cz+=z/n}
  for(let j=0;j<n;j++){
    const a=pts[j],b=pts[(j+1)%n],top=([x,z])=>[x,y,z],low=([x,z])=>[x,y-t,z];
    f.tri(col,[cx,y,cz],top(a),top(b));
    f.tri(col,[cx,y-t,cz],low(b),low(a));
    f.face(col,low(a),low(b),top(b),top(a));
  }
}
function outline(w,z0,z1,r=.1){
  const list=[];
  for(let [x,z,start] of [[-w+r,z1-r,Math.PI],[w-r,z1-r,Math.PI/2],[w-r,z0+r,0],[-w+r,z0+r,-Math.PI/2]])
    for(let i=0;i<5;i++){
      const angle=start-i*Math.PI/8;
      list.push([x+r*Math.cos(angle),z+r*Math.sin(angle)]);
    }
  return list;
}
function deckHeight(z){return sectionAt(z)[3]}
function joinery(){
  const f=new Fabric('launch-teak');
  // Flush planked teak stern platform with a retractable bathing ladder.
  flatDeck(f,cream,outline(1.509,-5.8,-5.08,.186),1.146,.18);
  flatDeck(f,seal,outline(1.448,-5.766,-5.126,.143),1.165,.022);
  for(let k=-12;k<=12;k++){
    const l=.578-.038*Math.max(0,Math.abs(k)-10);
    f.box(k%3?teak:0xb67f47,k*.114,1.178,-5.438,.105,.027,l);
  }
  for(const s of both){
    f.rod(steel,[s*.213,1.194,-5.43],[s*.213,1.194,-5.733],.022,8);
    f.rod(titanium,[s*.213,1.194,-5.733],[s*.213,.933,-5.772],.022,8);
    f.rod(steel,[s*1.26,.788,-5.204],[s*1.26,1,-5.644],.041,7);
  }
  f.box(steel,0,.957,-5.779,.479,.042,.052);
  // Foredeck walkways follow the sheer forward and curve in at the stem.
  for(let j=3;j<sections.length-1;j++){
    const [z,w,,y]=sections[j],[end,r,,h]=sections[j+1];
    for(let s of both){
      surface(f,teak,-s,[s*w*.98,y+.01,z],[s*r*.98,h+.01,end],[s*r*.768,h+.01,end],[s*w*.768,y+.01,z]);
      for(let q of [.816,.879,.932])f.beam(0x7c512d,[s*w*q,y+.012,z],[s*r*q,h+.012,end],.012,.012);
    }
  }
  // Sun pad on a raised forepeak. Its three scalloped bolsters have piping.
  f.post(cream,[0,1.987,2.76],[0,2.265,2.855],1.91,2.973,1.815,2.594);
  flatDeck(f,gel,outline(1.041,1.559,4.216,.29),2.31,.096);
  for(let k=-1;k<=1;k++){
    f.post(0xcb8950,[k*.616,2.314,2.876],[k*.616,2.374,2.876],.614,2.381,.588,2.316);
    f.box(0xefbc78,k*.616,2.383,2.886,.571,.043,2.27);
    f.post(ivory,[k*.616,2.415,1.998],[k*.616,2.542,1.947],.483,.376,.43,.312);
    for(let z of [2.451,3.28])f.box(0xc18750,k*.616,2.405,z,.566,.009,.023);
  }
  f.box(gel,0,2.277,4.71,.754,.155,.724);
  f.box(steel,0,2.372,4.71,.53,.053,.547);
  f.box(0x253a43,0,2.411,4.71,.44,.048,.468);
  // Aft lounge and recessed table.
  flatDeck(f,teak,outline(1.393,-4.788,-2.14,.18),1.875,.109);
  for(let j=-10;j<=10;j++)f.box(0x684629,j*.126,1.876,-3.405,.014,.008,2.331);
  for(const s of both){
    f.box(cream,1.529*s,1.889,-3.292,.276,.304,2.764);
    f.box(0xf3bb79,1.269*s,1.984,-3.518,.425,.186,1.742);
    f.post(ivory,[1.496*s,1.966,-3.518],[1.558*s,2.351,-3.518],.182,1.828,.147,1.749);
  }
  f.box(cream,0,1.892,-4.645,2.741,.358,.583);
  for(let k=-2;k<=2;k++){
    f.post(0xe5c196,[k*.508,2.166,-4.817],[k*.508,2.384,-4.894],.496,.173,.481,.147);
    f.box(0xcd8545,k*.508,2.234,-4.532,.476,.028,.423);
  }
  for(const s of both){
    for(let j=0;j<3;j++)f.box(0xc58a4e,s*1.271,2.07,-4.184+.591*j,.423,.047,.026);
    f.post(jade,[1.06*s,2.066,-3.035],[s*1.286,2.427,-3.076],.376,.442,.235,.382);
    f.post(0xb0d1c4,[1.117*s,2.174,-3.049],[s*1.172,2.258,-3.064],.344,.449,.315,.432);
    for(let z of [-3.885,-3.589]){
      f.rod(steel,[s*.508,2.258,z],[s*.508,2.276,z],.068,10);
      f.rod(carbon,[s*.508,2.274,z],[s*.508,2.278,z],.05,10);
    }
    f.beam(steel,[s*1.324,1.906,-4.946],[s*1.326,1.536,-5.324],.041);
  }
  f.box(0xedb16e,0,2.142,-4.587,2.74,.178,.511);
  f.post(ivory,[0,2.046,-4.887],[0,2.397,-5.031],2.784,.157,2.707,.128);
  f.rod(titanium,[0,1.92,-3.73],[0,2.191,-3.73],.103,12);
  flatDeck(f,0x6d3720,outline(.679,-4.04,-3.447,.13),2.246,.069);
  flatDeck(f,teak,outline(.663,-4.025,-3.462,.115),2.255,.012);
  return f;
}

function canopy(){
  const f=new Fabric('launch-bridge');
  // Each layer is two rounded corners and a curved windscreen. The crown
  // narrows and rakes aft towards the cantilevered hardtop.
  const lines=[
    [1.878,1.637,-2.82,2.54,gel],[2.021,1.642,-2.851,2.495,gel],
    [2.12,1.588,-2.824,2.44,seal],[2.161,1.575,-2.801,2.403,screen],
    [2.982,1.386,-2.481,1.074,seal],[3.03,1.375,-2.479,1.036,gel]
  ];
  const at=([y,w,a,b],s)=>{
    const p=[[w*.81,a],[w*.934,a+.091],[w,a+.286],[w*.994,(a+b)*.5],[w*.944,b-.685],
      [w*.89,b-.484],[w*.773,b-.291],[w*.526,b-.14],[w*.282,b-.044],[0,b]];
    return p.map(([x,z])=>[x*s,y,z]);
  };
  for(const s of both)for(let j=0;j<lines.length-1;j++){
    const a=at(lines[j],s),b=at(lines[j+1],s);
    strip(f,lines[j][4],a,b,s);
  }
  for(const s of both){
    const a=at(lines[3],s),b=at(lines[4],s);
    for(const i of [0,2,3,5,8]){
      const thick=i===5?.083:i===3?.057:.041;
      f.beam(i===5?gel:seal,a[i],b[i],thick,thick*1.16);
    }
    f.beam(cream,[s*1.54,2.117,-2.578],[s*1.35,3.025,-2.19],.227,.167);
    f.beam(seal,[s*1.618,2.148,-1.61],[s*1.405,3.047,-1.68],.053,.057);
    f.beam(titanium,[s*1.567,2.165,.385],[s*1.375,3.012,-.51],.044,.036);
    // Polished kick plate, wiper and rear vent.
    f.rod(titanium,a[7],[s*.946,2.79,1.239],.014,6);
    f.beam(seal,[s*.862,2.478,1.754],[s*.981,2.884,1.063],.029,.022);
    f.post(gel,[s*1.535,2.022,-2.79],[s*1.383,3.14,-2.167],.194,.326,.183,.212);
    f.rod(steel,[s*1.357,1.954,-3.519],[s*1.247,3.024,-2.948],.04,9);
    f.rod(steel,[s*1.561,2.412,.114],[s*1.561,2.412,.389],.017,8);
    for(let i=0;i<4;i++)f.box(0x303c46,s*1.624,2.027,-2.613+i*.13,.023,.079,.065);
  }
  f.beam(seal,[0,2.14,2.393],[0,3.01,1.061],.049,.047);
  f.post(cream,[0,1.82,-.46],[0,2.169,-.46],2.94,4.29,3.091,4.09);
  f.box(screen,0,2.523,-2.596,2.633,.827,.096);
  for(let s of [-1,0,1])f.box(steel,s*1.086,2.526,-2.648,.056,.945,.094);
  f.box(0xbec6b4,-.112,2.553,-2.687,.041,.195,.046);
  flatDeck(f,carbon,outline(1.544,-3.222,1.186,.481),3.073,.081);
  flatDeck(f,gel,outline(1.612,-3.266,1.284,.51),3.196,.144);
  flatDeck(f,cream,outline(1.563,-3.238,1.248,.46),3.237,.047);
  flatDeck(f,0x25444e,outline(1.264,-2.034,.887,.36),3.265,.04);
  f.box(steel,0,3.272,.314,2.442,.024,.031);
  for(const s of both){
    f.box(steel,s*1.396,3.277,-1.031,.045,.077,3.251);
    f.box(gel,s*1.4,3.304,-2.851,.167,.145,.334);
    f.rod(steel,[s*1.39,3.304,-2.862],[s*1.492,3.672,-2.951],.017);
  }
  // Low-profile radar fairing and twin trumpets stay below the sling bar.
  f.rod(cream,[0,3.229,-2.57],[0,3.43,-2.57],.28,16,.245);
  f.rod(seal,[0,3.422,-2.57],[0,3.49,-2.57],.37,28);
  f.rod(gel,[0,3.49,-2.57],[0,3.645,-2.57],.394,28,.364);
  f.rod(gel,[0,3.644,-2.57],[0,3.7,-2.57],.364,28,.265);
  for(const s of both){
    const x=s*.824;
    f.box(titanium,x,3.307,-2.534,.138,.146,.164);
    f.rod(steel,[x,3.405,-2.813],[x,3.405,-2.32],.031,10,.072);
    f.rod(seal,[x,3.405,-2.323],[x,3.405,-2.31],.061,10);
  }
  return f;
}
function fittings(){
  const f=new Fabric('launch-fittings');
  for(const s of both){
    const at=(i,scale,height)=>{
      const [z,w,,y]=sections[i];return [s*w*scale,y+height,z];
    };
    // Stainless lifelines, stanchions, bow pulpit and chocks.
    for(const h of [.311,.579]){
      const points=sections.slice(4,17).map((_,i)=>at(i+4,1.016,h));
      points.unshift([s*1.79,1.881,-4.037]);
      points.push([0,2.314+h,5.57]);
      f.pipe(steel,points,h===.579?.022:.014,7);
    }
    for(const i of [4,5,6,7,8,9,11,13,15]){
      const p=at(i,.956,.022);
      f.rod(steel,p,at(i,1.016,.579),.018,8);
      f.rod(titanium,p,[p[0],p[1]+.04,p[2]],.051,8);
    }
    for(const z of [-4.238,-.77,3.29]){
      const base=deckHeight(z),x=s*sectionAt(z)[1]*.889;
      f.box(steel,x,base+.073,z,.079,.146,.091);
      f.rod(steel,[x,base+.15,z-.193],[x,base+.15,z+.193],.038,7);
    }
    // Soft cylindrical fenders tied along the aft quarter.
    for(const z of [-3.31,-2.35]){
      const x=(sectionAt(z)[1]-.012)*s;
      f.rod(0x805c3a,[x,deckHeight(z)+.551,z],[x*1.041,1.724,z+.11],.012,5);
      f.rod(0x28536a,[x*1.041,1.08,z+.171],[x*1.044,1.731,z+.11],.103,12,.09);
      f.rod(0xfafbea,[x*1.044,1.72,z+.108],[x*1.041,1.82,z+.1],.099,9,.043);
      f.rod(cream,[x*1.041,1.08,z+.171],[x*1.043,1.173,z+.158],.109,10);
    }
    f.rod(steel,[s*.104,2.359,5.042],[s*.104,2.403,5.587],.044,9);
    f.beam(steel,[0,2.323,5.643],[s*.166,2.161,5.557],.047,.034);
  }
  f.rod(steel,[0,2.361,5.13],[0,2.404,5.619],.069,10);
  f.rod(titanium,[0,2.397,5.609],[0,2.041,5.61],.038,7);
  // Two shafts, skegs and props under the swim step.
  for(const s of both){
    f.rod(0x453426,[s*.778,.871,-4.73],[s*.778,.595,-5.367],.058,9);
    f.rod(copper,[s*.778,.595,-5.39],[s*.778,.595,-5.311],.075,12);
    for(let a=0;a<6.2;a+=2.0944)f.beam(0xb78d4e,[s*.778,.595,-5.35],
        [s*.778+.202*Math.sin(a),.595+.202*Math.cos(a),-5.362],.091,.062);
  }
  return f;
}

function transport(){
  const f=new Fabric('yacht-cradle');
  f.box(rack,0,.137,0,2.398,.25,12.081);
  for(let j=-7;j<=7;j++)f.box(0x70513c,j*.152,.259,0,.145,.025,11.76);
  for(const s of both){
    f.box(edge,s*1.179,.128,0,.098,.252,12.128);
    for(const j of [-1,1])f.box(0x66827a,s*1.21,.128+j*.112,0,.069,.028,12.108);
    for(let j=-8;j<=8;j++){
      const z=j*.66;
      f.box(rack,s*1.238,.137,z,.065,.191,.073);
      if(j%2===0)f.box(glow,s*1.251,.158,z,.057,.063,.273);
    }
    for(const z of [-3.81,-1.46,1.22,3.234]){
      const [,w,k,h]=sectionAt(z),top=k+(h-k)*.305;
      f.box(rust,0,.356,z,2.413,.164,.32);
      f.beam(rack,[s*1.01,.352,z],[s*w*.88,top-.03,z],.147,.184);
      f.beam(0x91663e,[s*w*.761,top-.143,z],[s*w*.911,top-.017,z],.137,.222);
      f.box(0x875537,0,(k+.32)*.5,z,.33,Math.max(k-.32,.027),.244);
    }
    const z=s*5.95;
    f.box(rack,0,.147,z,2.446,.282,.249);
    // An end crosshead rests in each upper socket. Its lifting eyes connect
    // to the corner castings rather than to the yacht's superstructure.
    f.box(0x78411f,0,3.661,z,2.418,.187,.195);
    f.box(glow,0,3.704,z,2.424,.18,.22);
    f.box(0xfbe0a1,0,3.757,z+s*.113,2.42,.031,.027);
    f.box(seal,0,3.674,z+s*.114,1.318,.092,.012);
    for(const d of both){
      const x=d*1.086;
      f.box(edge,x,.151,z,.28,.297,.244);
      f.box(carbon,x,.148,z+s*.123,.127,.092,.009);
      f.box(0x846039,x,3.719,z,.25,.162,.261);
      f.box(seal,x,3.799,z,.116,.01,.179);
      f.box(0xee7929,x,3.566,z,.183,.214,.128);
      f.rod(steel,[x,3.49,z-.117],[x,3.49,z+.117],.082,10);
      f.rod(steel,[x,.414,z-.127],[x,.414,z+.127],.097,10);
      for(const a of both){
        const top=[x+d*.03,3.499,z+a*.083],bot=[x+d*.076,.387,z+a*.079];
        f.beam(signal,top,bot,.126,.034);
        f.beam(glow,[top[0],top[1],top[2]+a*.021],[bot[0],bot[1],bot[2]+a*.021],.039,.006);
      }
      f.box(0x4b3331,x+d*.046,2.96,z,.149,.358,.208);
      f.box(0xd3dad1,x+d*.053,3.045,z,.159,.09,.215);
      f.box(rack,x+d*.064,.336,z,.172,.322,.136);
    }
  }
  return f;
}
export function bakeParts(){
  for(const part of [hull,joinery,canopy,fittings,transport])part().geometry();
}

function varnish(){
  // Use the current sky colour for the soft horizon and a second, tight
  // specular highlight for the varnished rails and the curved windshield.
  const shaderMat=bakedLight(new T.MeshStandardMaterial({vertexColors:true,metalness:.17,roughness:.295}));
  const uniforms={uSkyEdge:{value:new T.Color()},uSkyTop:{value:new T.Color()},uSeaBelow:{value:new T.Color()},
    uGlareColor:{value:new T.Color()},uKey:{value:new T.Vector3()}};
  const inject=shaderMat.onBeforeCompile;
  shaderMat.customProgramCacheKey=()=>'marine-varnish';
  shaderMat.onBeforeCompile=function(shader,renderer){
    inject.call(this,shader,renderer);
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying vec3 vLocal;varying vec3 vSkin;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vLocal=position;vSkin=(modelMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='varying vec3 vLocal;varying vec3 vSkin;uniform vec3 uSkyEdge,uSkyTop,uSeaBelow,uGlareColor,uKey;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 wNormal=inverseTransformDirection(normal,viewMatrix);
        vec3 eye=normalize(cameraPosition-vSkin);
        vec3 ref=reflect(-eye,wNormal);
        float nDotV=clamp(dot(wNormal,eye),0.,1.);
        float graze=pow(1.-nDotV,3.);
        vec3 sky=mix(uSkyEdge,uSkyTop,smoothstep(.0,.82,ref.y));
        float strip=smoothstep(-.02,.08,ref.y);
        vec3 environment=mix(uSeaBelow*.61,sky,strip);
        float hot=max(0.,dot(ref,uKey));
        float gloss=diffuseColor.r<.036?.22:.062;
        float signature=sin(36.*ref.x+12.*ref.z)*.35+.5;
        vec3 sheen=environment*(gloss+.27*graze);
        sheen+=uGlareColor*(.38*pow(hot,25.)+3.1*pow(hot,192.));
        sheen+=uSkyEdge*exp(-abs(ref.y-.038)*24.)*(.08+signature*.06);
        float glazing=step(2.14,vLocal.y)*step(vLocal.y,2.988)*(1.-smoothstep(.006,.01,diffuseColor.r));
        glazing*=smoothstep(.013,.024,diffuseColor.g);
        float az=atan(ref.z,ref.x);
        float line=.084+.022*sin(12.*az)+.029*cos(21.*az);
        float mountains=1.-smoothstep(line-.018,line+.018,ref.y);
        float fine=sin(15.*ref.y+2.*sin(22.*az))*sin(12.*az);
        float cable=exp(-150.*abs(ref.y-(.27+.21*sin(6.*az))));
        vec3 panes=mix(vec3(.008,.048,.073),uSkyTop*vec3(.36,.58,.67),.19+.24*graze);
        panes+=uSkyEdge*exp(-abs(ref.y-.08)*24.)*(.06+.15*graze);
        panes*=.34+.66*smoothstep(-.15,.25,ref.y);
        panes*=1.-.56*mountains;
        panes*=.73+.19*fine-.47*cable;
        panes+=vec3(.04,.096,.109)*smoothstep(.73,.96,ref.y);
        float stripe=1.-smoothstep(.014,.036,abs(vLocal.y-2.238));
        outgoingLight=mix(outgoingLight+sheen,outgoingLight*.31+panes+sheen*.076+.013*stripe,glazing);
        #include <opaque_fragment>
      `);
  };
  return {shaderMat,weather(p){
    uniforms.uSkyEdge.value.set(p.horizon);uniforms.uSkyTop.value.set(p.zenith);
    uniforms.uSeaBelow.value.set(p.sea);uniforms.uKey.value.fromArray(p.direction).normalize();
    uniforms.uGlareColor.value.set(p.sun).multiplyScalar(p.power*.2);
  }};
}
export function yachtModel(slice){
  const vessel=group(slice),painted=varnish();
  hull().put(vessel,painted.shaderMat);canopy().put(vessel,painted.shaderMat);
  joinery().put(vessel);fittings().put(vessel,painted.shaderMat);transport().put(vessel);
  const nav=new Fabric();
  for(const s of both)nav.box(s>0?0x66f9a9:0xff5128,s*1.576,3.15,-.08,.064,.063,.156);
  nav.put(vessel,unlit);
  const letters=paint(640,128,(c,w,h)=>{
    c.fillStyle='#f8f2d9';c.font='italic bold 90px serif';c.textAlign='center';
    c.fillText('Blue Heron',w*.5,86,w-20);
    c.font='bold 34px Arial';c.fillText('O A K L A N D',w*.5,126,w-36);
  });
  label(vessel,letters,0,1.229,-5.231,1.66,.311,Math.PI);
  const name=paint(640,64,(c,w,h)=>{
    c.fillStyle='#f4d974';c.font='900 58px monospace';c.textAlign='center';
    c.fillText('OOG   /   18 T',w*.5,52,w-10);
  });
  for(const d of both)label(vessel,name,0,3.677,d*6.073,1.084,.091,d>0?0:Math.PI);
  return {vessel,painted};
}
export function motorYacht(slice,sim){
  const {vessel,painted}=yachtModel(slice);
  let old;
  return (t,time)=>{
    const r=sim.state,m=r.moves.find(m=>m.pick.type==='yacht');
    vessel.visible=!!m;
    if(!m)return;
    if(r.D!==old){painted.weather(weather[r.D.sky]);old=r.D}
    const obj=m.pick;
    if(t.o===obj){
      hang(vessel,t,obj.h+.3);
      return;
    }
    const truck=r.trucks[m.lane];
    if(truck.obj===obj){
      vessel.position.set(truck.x,4.6,-truck.off);vessel.rotation.set(0,0,0);
    }else{
      const row=r.deck[m.row],index=row.indexOf(obj);
      if(index<0){vessel.visible=false;return}
      const rest=sim.toW(m.row*BW,10.2+index*TH);
      vessel.position.set(rest.x,rest.z,0);vessel.rotation.set(0,0,-r.th);
    }
  };
}
