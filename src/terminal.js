import {T,group,mesh,rng} from './kit.js';
import {Fabric,paint,label,instances,tint,unlit} from './fabric.js';
import {resources} from './resources.js';
import {masts,yardLayout} from './layout.js';

const steel=0x544e48,rail=0x68625f,cap=0xa8a9a5,rubber=0x23282b,
  yellow=0xeeaa38,cream=0xe9ddc7,red=0xbd4127;
const signs=[-1,1];
function pavement(full,sim,wake){
  const loader=new T.TextureLoader(),tex=loader.load(resources.yard,wake),shade=loader.load(resources.shade,wake);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.wrapT=T.RepeatWrapping;
  const mat=new T.MeshStandardMaterial({map:tex,roughness:.84});
  const enabled={value:sim.state.D.sky==='dawn'?1:0};
  mat.onBeforeCompile=shader=>{
    shader.uniforms.dockShade={value:shade};shader.uniforms.uDawn=enabled;
    shader.vertexShader='varying vec3 vApron;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vApron=position;');
    shader.fragmentShader='varying vec3 vApron;uniform sampler2D dockShade;uniform float uDawn;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec2 p=vec2((vApron.x-12.)/192.,.5-vApron.z/512.);
      float shadow=texture2D(dockShade,p).r;
      float edge=smoothstep(.002,.045,min(min(p.x,p.y),min(1.-p.x,1.-p.y)));
      float occlusion=mix(1.,max(.064,shadow),edge*uDawn);
      reflectedLight.directDiffuse*=occlusion;
      reflectedLight.directSpecular*=occlusion;
      reflectedLight.indirectDiffuse*=mix(.72,1.,occlusion);
    `);
  };
  // UV band 0 is the apron. The right half tiles along each yard row.
  const f=new Fabric(),uv=[];
  for(let i=0;i<=6;i++){
    const x=i*48+12,w=i===0?.7:0;
    f.face(0xffffff,[x+w,3,352],[x+48,3,352],[x+48,3,-352],[x+w,3,-352]);
    const u=i===0?w/96:.5,v=i===0?.5:1;
    uv.push(u,0,v,0,v,11,u,11);
  }
  const g=f.geometry();g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const ground=mesh(full,g,mat);ground.receiveShadow=true;
  return ()=>{enabled.value=sim.state.D.sky==='dawn'?1:0};
}
function seawall(){
  const f=new Fabric(),stone=0x6c635a,rand=rng(985);
  f.box(0x514d4b,180,.78,0,333,4.22,704);
  for(let i=-32;i<32;i++){
    const z=i*11+5.5;
    f.box(tint(stone,.72+rand()*.55),13.34,1.02,z,1.205,3.45,10.95);
    f.box(stone,13.18,2.73,z,.9,.5,10.99);
    f.box(cream,12.84,2.847,z,.271,.241,10.901);
    f.box(0x4a463f,12.76,.38,z,.18,1.17,10.91);
    if(Math.abs(i)>23)continue;
    f.box(0x2f2d29,12.46,1.78,z,.42,2.06,2.17);
    f.box(rubber,12.28,1.71,z,.163,2.26,2.58);
    if(i%2===0){
      f.box(steel,13.28,3.059,z,1.02,.125,1.46);
      f.rod(ink,[13.19,3.12,z],[13.19,3.62,z],.32,8,.35);
      f.rod(yellow,[13.19,3.6,z],[13.19,3.77,z],.44,9);
      f.box(yellow,12.69,2.92,z,.33,.129,1.87);
    }else{
      for(let s of signs)f.rod(yellow,[12.51,.24,z+3+.35*s],[12.51,3.03,z+3+.35*s],.041,5);
      for(let j=0;j<8;j++)f.box(steel,12.51,.37+j*.346,z+3,.055,.061,.757);
    }
  }
  return f;
}
const ink=0x232629;
function trackage(){
  const f=new Fabric();
  for(let x of [17,33]){
    f.box(0x564e49,x,3.036,0,.335,.072,525);
    f.box(0x8f6a56,x,3.079,0,.132,.128,525);
    f.box(cap,x,3.145,0,.213,.074,525);
    for(let j=-58;j<59;j++){
      const z=j*1.6;
      f.box(steel,x,3.059,z,.72,.126,.175);
      for(let s of signs)f.box(0x968573,x+s*.305,3.146,z,.088,.055,.078);
    }
    for(let z of [-231,231]){
      f.post(yellow,[x,3.1,z],[x,4.1,z],1.02,1.86,.76,.69);
      f.box(rubber,x,4.05,z,.94,.33,.93);
    }
  }
  return f;
}
export function cutawayQuay(){
  const f=new Fabric();
  f.box(0x4f4f4e,41,.71,0,56.56,4.46,14.22);
  f.box(0x7c746b,41,2.72,0,56.6,.55,14.63);
  f.box(0x8b8276,41,2.95,0,56.63,.095,14.74);
  f.box(0x403e3c,41,2.1,7.2,56.48,.67,.33);
  f.box(0x566064,41,.47,7.21,56.5,2.45,.32);
  for(let i=0;i<14;i++)f.box(0x847765,13.11+4*i,.57,7.41,.58,3.38,.21);
  for(let x of [17,33])f.box(rail,x,3.081,0,.25,.161,14.62);
  for(let x of [18.5,22.5,26.5,30.5])f.box(yellow,x,2.97,.11,.141,.13,14.72);
  return f;
}
function lampStandard(){
  const f=new Fabric();
  f.post(stone,[0,0,0],[0,.76,0],1.11,1.11,.84,.84);
  f.rod(steel,[0,.74,0],[0,24.93,0],.245,8,.12);
  f.box(steel,0,24.64,0,1.32,.22,4.69);
  for(let s of signs)for(let j=-1;j<=1;j++){
    const z=j*1.24;
    f.box(ink,s*.689,24.9,z,.55,.64,.9);f.box(0xfce4bf,s*.97,24.84,z,.07,.47,.68);
  }
  f.box(cream,.49,1.07,0,.56,1.57,.61);
  f.box(red,0,25.42,0,.23,.27,.23);
  return f;
}
const stone=0x9e978b;
function yard(kit,full){
  const random=rng(4715);
  const stacks=yardLayout();
  let serial=483;
  for(let band=0;band<5;band++){
    const selected=stacks.filter(([,z])=>Math.floor((z+230)/92)===band);
    const boxes=kit.batch(full,selected.reduce((n,t)=>n+t[2],0),{cast:false});
    for(const [x,z,h] of selected){
      let old=-1;
      for(let j=0;j<h;j++){
        let line=Math.floor(random()*10);
        if(line===old)line=(line+2)%10;
        old=line;
        boxes.add(serial++,x,4.3+2.6*j,z,(.74+random()*.45)*(j===h-1?1:.78),0,random()<.42?0:Math.PI,line);
      }
    }
    boxes.commit();
  }
  const m=instances(full,lampStandard().geometry(),masts.map(([z,x])=>new T.Matrix4().makeTranslation(x,3,z)));
  m.castShadow=false;
}
export function terminal(kit,slice,full,sim,wake){
  const refresh=pavement(full,sim,wake);
  const section=cutawayQuay().put(slice);section.castShadow=false;
  seawall().put(full).castShadow=false;
  trackage().put(full).castShadow=false;
  yard(kit,full);equipment(kit,full);
  return {section(show){section.visible=show},update:refresh};
}

function straddle(){
  const f=new Fabric('carrier');
  const oxide=0xcc531b,paint=0xed7727,glazing=0x1c414f;
  for(const s of signs){
    const x=s*2.09;
    f.box(ink,x,1.56,0,.876,.63,11.19);
    f.box(paint,x,1.839,0,.916,.522,11.94);
    f.box(yellow,x,1.98,0,.964,.143,11.94);
    for(let z of [-4.91,-2.82,2.82,4.91]){
      f.rod(rubber,[x-.441,.81,z],[x+.441,.81,z],.811,10);
      f.rod(steel,[x-.474,.81,z],[x+.474,.81,z],.447,8);
      f.rod(yellow,[x-.494,.81,z],[x+.494,.81,z],.214,8);
      f.box(oxide,x,2.28,z,.68,.65,.83);
    }
    for(const d of signs){
      f.post(paint,[x,2.07,d*4.11],[x,12.38,d*3.83],.566,.903,.683,.801);
      f.post(oxide,[x,2.1,d*4.11],[x,3.23,d*4.064],.784,1.57,.66,.938);
      f.rod(steel,[x*.953,2.21,d*3.34],[x*.953,11.53,d*3.34],.113,6);
      f.beam(oxide,[x,9.73,d*3.78],[x,11.94,d*1.47],.35,.37,[1,0,0]);
      f.box(0xffe3c2,x,2.478,d*5.46,.494,.062,.252);
      f.rod(ink,[s*.74,11.628,d*3.91],[s*.94,7.68,d*3.41],.049,5);
      f.box(steel,s*.789,7.56,0,.215,.341,11.59);
    }
    f.box(paint,x,12.026,0,.765,.85,10.89);
    f.box(ink,x,11.64,0,.807,.111,11.07);
    f.rail(cream,[x,12.483,-5.03],[x,12.483,5.03],.877,.034,2.04);
    f.box(paint,0,12.116,s*4.139,4.4,.879,.977);
    f.box(yellow,0,7.33,s*5.92,2.57,.564,.49);
    f.box(ink,0,7.54,s*5.92,2.36,.189,.52);
  }
  f.box(oxide,0,12.514,0,4.17,.31,6.35);
  f.box(cream,.53,13.39,.02,2.39,1.61,4.71);
  for(let j=0;j<12;j++)f.box(steel,.62,12.87+.098*j,-2.36,1.54,.051,.07);
  f.box(steel,-1.1,13.32,1.41,.74,1.2,1.2);
  f.rod(ink,[-1.11,13.46,1.4],[-1.11,14.82,1.44],.164,8);
  f.box(cream,-1.6,10.88,5.294,1.809,.977,1.924);
  f.box(glazing,-1.6,11.836,5.294,1.782,1.199,1.907);
  f.box(cream,-1.6,12.514,5.294,1.994,.219,2.07);
  f.box(yellow,-1.6,12.769,5.294,.459,.275,.258);
  for(let s of signs)f.box(cream,-1.6+.875*s,11.88,6.205,.094,1.16,.12);
  for(let d of signs)f.box(cream,-2.467+d*.309,7.27,-4.72,.063,10.88,.068);
  for(let j=0;j<32;j++)f.box(steel,-2.467,2.56+j*.313,-4.72,.641,.061,.081);
  return f;
}
function gate(){
  const f=new Fabric();
  // Transit sheds frame the far edge of the intermodal yard.
  for(const [x,z,y,w,d] of [[104,-256,8,154,44],[126,269,11,189,61],[189,27,8,42,73],[257,61,6,61,132],[257,-98,9,62,133]]){
    f.box(0x8f9595,x,3+y*.5,z,w,y,d);
    f.box(0x8b7666,x,3.09+y,z,w+.87,.383,d+.93);
    for(let i=-6;i<=6;i++){
      f.box(ink,x+w*i*.061,5.53,z-Math.sign(z)*d*.5,w*.049,4.49,.269);
      f.box(0xcec0ad,x+w*i*.061,7.891,z-Math.sign(z)*d*.5,w*.052,.594,.497);
    }
    for(let i=-2;i<=2;i++)f.box(steel,x+w*i*.153,3.67+y,z,4.91,1.23,3.09);
  }
  for(const s of signs){
    for(let j=0;j<25;j++)f.box(steel,112,4.01,s*(27.1+j*7.91),.087,2.02,.137);
    for(let j=0;j<5;j++)f.box(rail,112,3.063+j*.488,s*122.1,.072,.045,190.15);
    for(let i=0;i<3;i++){
      const x=53.87+7.18*i,z=s*94;
      f.box(stone,x,3.13,z,3.32,.26,9.54);
      f.box(cream,x,4.59,z,2.32,2.96,4.94);
      f.box(0x38515e,x,5.07,z,2.38,1.23,4.99);
      f.box(0x657378,x,6.19,z,2.66,.38,5.27);
      f.box(yellow,x+1.51,3.61,z,.18,1.1,5.56);
    }
  }
  return f;
}
function apronDetails(){
  const f=new Fabric();
  for(const x of [14.08,35.18])for(const z of [10.66,12.57,-11.11,-8.2,22.35,26.24,-23.69]){
    f.box(rubber,x,3.057,z,.478,.097,.482);
    f.rod(0xff5a18,[x,3.074,z],[x,3.863,z],.18,7,.033);
    f.rod(cream,[x,3.431,z],[x,3.559,z],.121,7,.098);
  }
  for(let z of [-31,-18,29,37,64]){
    f.box(steel,35,3.103,z,1.19,.259,2.04);
    f.box(0x9ba4a3,35.06,4.039,z,.874,1.804,1.58);
    f.box(ink,34.563,4.27,z,.061,.379,.761);
    f.box(yellow,35,4.958,z,1.06,.143,1.797);
    f.box(red,34.51,3.872,z+.54,.097,.57,.168);
  }
  for(let i=0;i<10;i++){
    const z=-36.78+2.41*i;
    f.post(i%2?cream:0xf08837,[50.59,3.01,z],[50.59,3.83,z],.532,2.326,.166,2.22);
    f.box(ink,50.59,3.781,z,.187,.045,2.26);
  }
  return f;
}
export function bakeParts(){straddle().geometry()}
function equipment(kit,full){
  const poses=[[55.63,-12.56],[125.7,37.2],[76.5,80.1],[128.5,-69.7],[131.1,127.5]];
  const assets=poses.map(([x,z])=>new T.Matrix4().makeTranslation(x,3,z));
  instances(full,straddle().geometry(),assets);
  const freight=kit.batch(full,poses.length);
  poses.forEach(([x,z],i)=>freight.add(i+387,x,8.717,z));
  freight.commit();
  const plate=paint(256,128,(c,w,h)=>{
    c.fillStyle='#f0daae';c.textAlign='center';c.font='900 107px Arial';c.fillText('24',128,110);
  });
  label(full,plate,55.63,15.09,-7.925,1.605,.765);
  gate().put(full).castShadow=false;
  apronDetails().put(full);
}
