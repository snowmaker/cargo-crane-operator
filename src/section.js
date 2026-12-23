import {paint} from './fabric.js';
// One metre per major division, five minor intervals. The monitor keeps a
// fixed pixel footprint but changes its field when a container is attached.
const isYacht=t=>t.m?.pick.type==='yacht';
const originalHeight=t=>isYacht(t)?7.92:t.o?.type==='cover'?5.89:t.o?6.05:5.55;
// Lower the optical centre by exactly half of the extension. At the
// same screen width this preserves both the old top edge and tick pitch.
export const scopeHeight=t=>1.2*originalHeight(t);
export const scopeOffset=t=>(isYacht(t)?t.o?1.54:-1.43:t.o?.type==='cover'?.2:t.o?1.04:-.24)-.1*originalHeight(t);
export function scope(){
  const w=1024,h=614;
  const tex=paint(w,h,()=>{}),c=tex.image.getContext('2d');
  const grad=c.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#2b3f4a');grad.addColorStop(.52,'#436172');grad.addColorStop(1,'#4d6a71');
  let last=0;
  return (cam,t)=>{
    const width=cam.right-cam.left,height=cam.top-cam.bottom,key=width+height*100+scopeOffset(t);
    if(last===key)return tex;
    last=key;
    const xUnit=w/width,tilt=Math.atan2(.45,19),yUnit=h*Math.cos(tilt)/height;
    // The vertical scale begins at the near face of the lower casting.
    const origin=h*.5+(scopeOffset(t)+6.17*Math.tan(tilt))*yUnit;
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    const limit=Math.ceil(width*2.5);
    for(let i=-limit;i<=limit;i++){
      const major=i%5===0,x=w*.5+i*xUnit*.2;
      if(major){
        c.fillStyle=i===0?'#e2faff12':'#e2faff19';c.fillRect(x-.8,0,1.6,h);
      }
      const len=major?27:11,line=major?3.6:2.5;
      c.fillStyle=major?'#f1f7e8b7':'#f1f7e864';
      c.fillRect(x-line*.5,0,line,len);c.fillRect(x-line*.5,h-len,line,len);
    }
    for(let i=-10;i<=10;i++){
      const y=origin+i*yUnit;
      c.fillStyle=i===0?'#d5e8f53f':'#d5e8f51a';c.fillRect(0,y-.9,w,1.8);
      c.fillStyle=i===0?'#fff2d6ed':'#f1f7e881';
      const len=i===0?37:21;
      c.fillRect(0,y-1.6,len,3.2);c.fillRect(w-len,y-1.6,len,3.2);
    }
    c.fillStyle='#f1f7e883';
    for(let j=h*.15;j<h*.84;j+=21)c.fillRect(w*.5-1.7,j,3.4,10);
    c.fillStyle='#fffbdfeb';
    for(let y of [0,.87*h])c.fillRect(w*.5-2.3,y,4.6,h*.13);
    tex.needsUpdate=true;
    return tex;
  };
}

import {T,mesh,group,rng} from './kit.js';
import {Fabric,label} from './fabric.js';
import {skyGLSL} from './bay.js';
import {BW,LANES,rowCode} from './rounds.js';

// A broad, orthographic slice of the same weather, sky and waterfront.
export function horizon(root,uniforms){
  const uniformBlock={...uniforms,uDir:{value:new T.Vector3(-.79,.32,-1).normalize()}};
  const shader=new T.ShaderMaterial({uniforms:uniformBlock,depthWrite:false,
    vertexShader:`
      varying vec2 vPlane;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        vPlane=p.xy;gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:skyGLSL+`
      varying vec2 vPlane;
      uniform sampler2D uSlope,uPort;
      uniform vec3 uSea;
      void main(){
        vec2 p=vPlane;
        vec3 eye=normalize(vec3(-.79,.32,-1.));
        vec3 right=normalize(cross(eye,vec3(0.,1.,0.)));
        vec3 up=cross(right,eye);
        vec3 ray=normalize(eye+.022*(right*(p.x+16.21)+up*(p.y-11.43)));
        vec3 c=skyAt(ray,1.);
        float night=1.-smoothstep(1.,2.4,uSunPower);
        if(p.y>=0.){
          float far=5.4+1.32*sin(p.x*.37)+.57*cos(p.x*.59)+.15*sin(p.x*4.)+.13*sin(p.x*8.);
          float mid=3.6+.95*cos(p.x*.32)+.83*sin(p.x*.153)+.29*cos(p.x*.97)+.22*sin(p.x*6.);
          vec3 fog=mix(.155*uHorizon+.17*uBank,vec3(.049,.054,.073),night);
          c=mix(c,fog,.53*uFog*(1.-smoothstep(6.,23.,p.y)));
          float edge=.16+.82*uFog;
          float warm=smoothstep(.2,.6,uSun.r-uSun.b);
          vec3 back=mix(.53*uHorizon,vec3(.473,.288,.229),warm);
          vec3 front=mix(.33*uHorizon,vec3(.264,.196,.225),warm);
          c=mix(c,back,.74*(1.-smoothstep(far,far+edge,p.y)));
          c=mix(c,front,.76*(1.-smoothstep(mid,mid+edge,p.y)));
        }else{
          // Same travelling slopes as the main Bay. Distort a static
          // ortho capture of the actual skyline and bridge at the waterline.
          float h=-p.y, e=exp(-h*.176);
          vec2 uv=p*vec2(.024,.219)+vec2(uTime*.0061,-uTime*.0047);
          vec2 a=texture2D(uSlope,uv).rg*2.-1.;
          vec2 b=texture2D(uSlope,p*vec2(.105,.796)+vec2(-uTime*.013,uTime*.01)).rg*2.-1.;
          vec2 ripple=a*.81+b*.19;
          vec2 ruv=vec2((p.x+50.)/64.,h/18.)+ripple*vec2(.012,.123)*(1.-e*.51);
          vec4 reflected=textureLod(uPort,clamp(ruv,.001,.999),.76+h*.094);
          float edge=1.-smoothstep(.82,1.,ruv.y);
          float dazzle=smoothstep(.11,.38,ripple.y+.23*b.x);
          float streak=exp(-abs(p.x+16.21+ripple.x*3.)*.38);
          vec3 deep=uSea*mix(.76,1.34,.5+.6*a.x);
          vec3 glimmer=vec3(.181,.135,.141)*e+uSun*(.43*streak+.046)*dazzle;
          c=mix(deep+glimmer,reflected.rgb/max(.1,reflected.a)*.58+deep*.51+glimmer*.46,
                reflected.a*min(.86,e*edge*1.16));
          c+=uSun*(.015+.42*streak)*smoothstep(.25,.43,b.y)*(.21+.8*e);
          c=mix(c,uHorizon*.48,.73*uFog);
          c+=vec3(.146,.106,.083)*(1.-smoothstep(.01,.16,h));
          c=mix(c,.34*c+deep*.312,night);
        }
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb+=screenGrain();
      }`
  });
  const m=mesh(root,new T.PlaneGeometry(270,190),shader,0,0,-184);m.renderOrder=-10;
  const steel=new Fabric(),color=0xb28977;
  for(const x of [22.4,33.1,44.1,56.1,68.1]){
    const top=(x-21)*.187+13;
    for(let s of [-1,1]){
      steel.beam(color,[x+3.07*s,2,-62],[x+1.69*s,top,-62],.43);
      steel.beam(color,[x+2.58*s,top*.6,-62],[x-1.66*s,top-.6,-62],.196);
    }
    steel.beam(color,[x-5.5,top,-62],[x+6.6,top,-62],.51,.73);
    steel.box(color,x+4.5,top+.62,-62,2.4,1.31,.65);
    steel.box(color,x+4.48,top+1.32,-62,2.59,.125,.78);
    steel.box(color,x+3.98,top+1.46,-62,.94,.24,.57);
    steel.box(color,x+4.74,top+1.76,-62,.096,.92,.116);
    steel.box(color,x+5.98,top+.37,-62,.758,.73,.61);
    steel.box(color,x,top*.418,-62,5.39,.33,.36);
    steel.box(color,x-2.29,top-.481,-62,1.36,.76,.486);
    for(const d of [-1,1]){
      steel.box(color,x-2.31+d*.43,top-2.02,-62,.051,2.48,.095);
      steel.beam(color,[x-.73,top+3.4,-62],[x+.62*d,top,-62],.218);
    }
    steel.box(color,x-2.31,top-3.27,-62,1.04,.296,.162);
    steel.box(color,x-.73,top+3.437,-62,.54,.24,.42);
    steel.beam(color,[x-.73,top+3.4,-62],[x+4.87,top,-62],.114);
    steel.beam(color,[x-1.49,top,-62],[x-6.99,top+7.13,-62],.482);
    steel.beam(color,[x-.73,top+3.4,-62],[x-6.99,top+7.13,-62],.124);
  }
  const silhouette=steel.put(root,new T.MeshBasicMaterial({color:0x926b60,transparent:true,opacity:.421,toneMapped:false}));
  silhouette.castShadow=false;
  return sky=>{
    const sun=uniformBlock.uDir.value;
    if(sky==='day')sun.set(.04,.96,-.2);
    else if(sky==='gold')sun.set(-.835,.208,-1);
    else if(sky==='night')sun.set(-.24,.58,-1);
    else sun.set(-.79,.32,-1);
    sun.normalize();
    silhouette.material.color.setHex(sky==='day'?0x687b8a:sky==='night'?0x112133:0x926b60);
  };
}
function bulkhead(root){
  const texture=paint(1536,480,(c,w,h)=>{
    const r=rng(7024),g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#494344');g.addColorStop(.17,'#272c33');g.addColorStop(.76,'#172330');g.addColorStop(1,'#11212b');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<18;i++){
      c.fillStyle='#16181f45';c.fillRect(64+86.3*i,0,7,300);
      c.fillStyle='#ecddd110';c.fillRect(70+86.3*i,0,1.5,280);
    }
    c.fillStyle='#0f171f88';c.fillRect(0,91,w,13);
    for(let j=0;j<6800;j++){
      c.fillStyle=r()<.5?'#14161e2d':'#c3a48019';
      c.fillRect(w*r(),h*r(),r()*2,r()*5);
    }
  });
  const m=mesh(root,new T.PlaneGeometry(123,34),new T.MeshBasicMaterial({map:texture,toneMapped:false}),74.2,-17.25,6.7);
}
function strip(root,x,y,z,w,h){
  const tex=paint(Math.round(96*w/h),96,()=>{}),c=tex.image.getContext('2d');
  const m=mesh(root,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false}),x,y,z);
  return (values,active,lanes,landing)=>{
    const n=values.length,width=tex.image.width/n;
    c.clearRect(0,0,tex.image.width,96);
    c.textAlign='center';c.textBaseline='middle';
    for(const [i,v] of values.entries()){
      const current=active===v;
      c.fillStyle=current?(landing?'#79f1c7':'#ffbb46'):'#1c272ef3';
      c.fillRect(i*width+2,1,width-4,94);
      c.font=lanes?'900 54px Arial':'bold 70px monospace';
      c.fillStyle=current?'#142028':'#faebd1';
      c.fillText(lanes?'LANE '+(i+1):rowCode(v),(i+.5)*width,52,width*.94);
    }
    tex.needsUpdate=true;
  };
}
export function planningBackdrop(scene,sim,far,bay,renderer){
  const root=group(scene);
  root.visible=false;
  const shore=far.section(root);
  const stripMirror=new T.WebGLRenderTarget(1024,288,{type:bay.uniforms.uMirror.value.type,generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter});
  const source=new T.Scene(),lens=new T.OrthographicCamera(-50,14,18,0,.01,220);
  source.add(shore.clone());lens.position.z=18;
  let skyKey='';
  const black=new T.Color();
  function reflect(){
    const key=sim.state.D.sky+':'+sim.state.D.fog;
    if(key===skyKey)return;
    const pending=renderer.shadowMap.needsUpdate,alpha=renderer.getClearAlpha();
    renderer.getClearColor(black);
    renderer.shadowMap.needsUpdate=false;
    renderer.setRenderTarget(stripMirror);
    renderer.setClearColor(0,0);renderer.clear();
    renderer.render(source,lens);
    renderer.setRenderTarget(null);renderer.setClearColor(black,alpha);
    renderer.shadowMap.needsUpdate=pending;
    skyKey=key;
  }
  renderer.domElement.addEventListener('webglcontextrestored',()=>{skyKey=''});
  const sunAngle=horizon(root,{...bay.uniforms,uPort:{value:stripMirror.texture}});
  bulkhead(root);
  const row=group(root),rows=strip(row,0,5.195,6.724,BW*9,1.05),lanes=strip(root,24.5,1.62,7.69,12,1.41);
  const legend=paint(1024,58,(c,w,h)=>{
    c.fillStyle='#1c272e';c.fillRect(0,0,w,h);
    c.font='bold 32px Arial';c.fillStyle='#fff8df';c.textAlign='center';
    c.fillText('W · Waterside',198,41);c.fillText('C · Center',510,41);c.fillText('Q · Quay side',826,41);
  });
  const keyPlate=label(row,legend,0,-6.44,6.74,22.5,1.29,0,0,true);
  const rowStrip=row.children[0];
  let move=null;
  return (visible,t,time)=>{
    root.visible=visible;
    if(!visible)return;
    reflect();
    const r=sim.state;
    sunAngle(r.D.sky);bay.sync(time);row.rotation.z=-r.th;
    const open=r.moves.some(m=>m.source==='cover');
    rowStrip.position.y=open?-4.995:5.195;
    keyPlate.position.y=open?-6.44:-4.775;
    if(move!==t.m){
      move=t.m;
      const load=t.m?.source==='truck'||t.m?.source==='quay';
      rows([-4,-3,-2,-1,0,1,2,3,4],r.spot?null:t.m?.row,false,load);
      lanes(LANES,r.spot?null:t.m?.source==='truck'?LANES[t.m.lane]:t.m?.goal.k==='truck'?t.g.x:null,true,!load);
    }
  };
}
