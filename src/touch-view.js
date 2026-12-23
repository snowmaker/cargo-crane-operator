import {T,group,mesh} from './kit.js';
import {Fabric,paint,label} from './fabric.js';
import {clouds,liveries} from './touch-data.js';
import {cargoKit,workingCargo,deckCones} from './cargo.js';
import {machines} from './crane.js';
import {distantStation} from './operator.js';
import {hatch} from './hatch.js';
import {motorYacht} from './yacht.js';
import {transverse} from './decks.js';
import {cutawayQuay} from './terminal.js';
import {fleet} from './trucks.js';
import {apronCrew} from './crew.js';
import {marker} from './markers.js';
import {rigPose} from './pose.js';
import {daylight} from './light.js';
import {bridge,city,topography,distanceMaterial} from './landmarks.js';
import {horizon} from './section.js';
import {waveTile} from './bay.js';
import {bankAt} from './visibility.js';
import {platformLights} from './watch.js';
import {LANES} from './rounds.js';

const clamp=T.MathUtils.clamp;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export const phoneTier=Object.freeze({pixelRatio:1.45,maxPixels:680000,shadow:768,shadowHz:14});

// Independent parallax for the distant shoreline. The water reads a single
// 640px skyline reflection captured when the watch changes. No other berth,
// full-resolution reflection, stereo cab, inset or departure render target.
function panorama(renderer,light,wake){
  const background=new T.Scene(),lens=new T.OrthographicCamera(-24,24,26,-8,.1,300);
  const map=new T.TextureLoader().load(clouds,wake);
  map.wrapS=T.RepeatWrapping;map.flipY=false;
  const mirror=new T.WebGLRenderTarget(640,180,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const uniforms={uCloud:{value:map},uSun:{value:light.sun.color},uSlope:{value:waveTile()},uPort:{value:mirror.texture},
    uTime:{value:0},uSunPower:{value:1},uHorizon:{value:new T.Color()},uBank:{value:new T.Color()},
    uZenith:{value:new T.Color()},uSea:{value:new T.Color()},uFog:{value:0},uGate:{value:0}};
  const update=horizon(background,uniforms);
  const shore=group(background,3.91,0,-44),mats=[];
  shore.scale.set(.073,.067,.065);
  for(const [geo,mist,glass] of [[city,.411,true],[bridge,.31,false],[topography,.285,false]]){
    const m=distanceMaterial(light,mist,glass);mats.push(m);
    const part=geo().put(shore,m);
    part.castShadow=part.receiveShadow=false;
  }
  const reflection=new T.Scene(),ref=new T.OrthographicCamera(-50,14,18,0,.1,220);
  ref.position.z=18;reflection.add(shore.clone());
  let key;
  renderer.domElement.addEventListener('webglcontextrestored',()=>{key=null});
  return (d,time,x,aspect,span,bank)=>{
    if(key!==d.sky){
      key=d.sky;
      const p=light.profile;
      update(key);
      for(const k of ['Horizon','Bank','Zenith','Sea'])uniforms['u'+k].value.set(p[k.toLowerCase()]);
      uniforms.uSunPower.value=light.sun.intensity;
      for(const m of mats){
        m.uniforms.uMist.value.set(p.mist);
        m.uniforms.uNight.value=+(key==='night');m.uniforms.uFog.value=d.fog*.61;
      }
      renderer.setRenderTarget(mirror);
      renderer.setClearColor(0,0);renderer.clear();
      renderer.render(reflection,ref);renderer.setRenderTarget(null);
    }
    uniforms.uFog.value=d.fog*(.49+.45*bank);uniforms.uTime.value=time;
    const h=clamp(span*.91+9,26,52),w=h*aspect;
    const base=clamp(.23+.07*(span/30),.2,.37);
    Object.assign(lens,{left:-w*.5,right:w*.5,top:h*(1-base),bottom:-h*base});
    // Dawn sun off the port shoulder, afternoon and night wharf to starboard.
    lens.position.set(-18.55+.71*x,0,38);lens.updateProjectionMatrix();
    renderer.clear();
    renderer.render(background,lens);
  };
}
function apron(scene,truckStop){
  cutawayQuay().put(scene).castShadow=false;
  const f=new Fabric();
  f.box(0x263945,41,-9,5,56.55,15.55,4.52);
  for(let x=13.11;x<65;x+=4){
    f.box(0x5b5652,x,-5,7.4,.53,9.52,.24);
    f.box(0x434650,x,-6.8,7.6,.32,10,.16);
    for(let s of [-1,1])f.beam(0x37404a,[x+s*1.73,-1.47,7.28],[x,-3.74,7.29],.23);
  }
  // Continue the apron behind the rear truck axles and the service pad.
  f.box(0x655e54,41,2.506,-10.48,56.55,.96,7.34);
  // The dispatch line is just ahead of a stopped tractor's bumper.
  // Keep the far kerb low in the orthographic view so the hills read.
  const stop=-truckStop-11.89,edge=stop-1.08;
  const strip=(x,a,b,w,colour,y=2.994,thickness=.037)=>{
    f.box(colour,x,y,(a+b)/2,w,thickness,Math.abs(a-b));
  };
  strip(41,-14.1,edge,56.55,0x645e57,2.462,1.035);
  for(const x of [17,33])strip(x,-7.18,edge,.25,0x333e43,3.081,.161);
  for(const x of [18.5,22.5,26.5,30.5]){
    strip(x,-14.12,-16.26,.13,0xe3b262);
    strip(x,-17.48,stop,.13,0xe3b262);
  }
  for(const x of LANES){
    strip(x,-15.01,-17.64,.23,0xd8cbb1);
    for(const side of [-1,1])f.beam(0xd8cbb1,[x+.76*side,3,-16.92],[x,3,-18.05],.215,.039,[0,1,0]);
    f.box(0xe7d9b8,x,3,stop,3.62,.04,.44);
  }
  for(const x of [18.01,31.02]){
    f.box(0x343e45,x,3.57,stop,.116,1.19,.109);
    f.box(0xffba46,x,3.292,stop,.167,.6,.145);
    f.box(0x243441,x,4.36,stop,.455,.79,.38);
    for(const side of [-1,1])f.rod(side>0?0xf13923:0x184337,[x,4.36+.17*side,stop+.18],[x,4.36+.17*side,stop+.22],.129,8);
  }
  for(let i=0;i<6;i++)f.box(i%2?0xe0af4f:0x46494a,13.27,3.16,-14.48-1.28*i,.53,.37,1.28);
  f.box(0x857d6c,48.65,3.155,-12.56,27.8,.36,.45);
  f.rail(0xf4b541,[34.9,3.34,-12.56],[46.76,3.34,-12.56],.92,.036);
  for(let i=0;i<14;i++)f.box(0xf8d395,35.44+2*i,3.15,-12.307,.62,.192,.045);
  apronCrew(scene);
  for(const x of [18.5,22.5,26.5,30.5])f.box(0xe6af4f,x,3.017,-10,.132,.048,6.31);
  f.put(scene).castShadow=false;
  const signs=LANES.map((x,i)=>{
    const tile=paint(320,96,(c,w,h)=>{
      c.fillStyle='#1a2b34';c.fillRect(0,0,w,h);
      c.fillStyle='#ffe5b1';c.textAlign='center';c.font='900 65px Arial';
      c.fillText('LANE '+(i+1),w*.5,72,w*.91);
    });
    return label(scene,tile,x,1.58,7.81,3.54,1.062,0,0,true);
  });
  return ()=>{for(const s of signs)s.visible=true};
}

export function touchView(canvas,sim,wake){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power',stencil:false});
  if(!gl)return null;
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
  // Never queue a second moving view behind a busy GPU. Browser touch,
  // the brake needle and the fixed simulation clock can still run while
  // the previous draw finishes. A context loss invalidates all fences.
  let submitted=null;
  canvas.addEventListener('webglcontextlost',()=>{submitted=null});
  function canPaint(){
    if(!submitted)return true;
    if(gl.clientWaitSync(submitted,0,0)===gl.TIMEOUT_EXPIRED)return false;
    gl.deleteSync(submitted);submitted=null;
    return true;
  }
  function finishPaint(){
    if(submitted)gl.deleteSync(submitted);
    submitted=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    gl.flush();
  }
  renderer.autoClear=false;renderer.info.autoReset=false;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,17,-17,.1,131);
  const light=daylight(scene,renderer,sim);
  light.configure(phoneTier);
  Object.assign(light.sun.shadow.camera,{left:-37,right:37,top:36,bottom:-36});
  light.sun.shadow.camera.updateProjectionMatrix();
  const loaded=new Promise(resolve=>{
    const manager=T.DefaultLoadingManager,prior=manager.onLoad;
    manager.onLoad=()=>{manager.onLoad=prior;prior?.();resolve()};
  });
  const sky=panorama(renderer,light,wake);
  const cut=group(scene),ship=group(cut);
  transverse().put(ship);
  const kit=cargoKit(wake,liveries),boxes=workingCargo(kit,cut,sim,inLens);
  const cones=deckCones(cut),opening=hatch(kit,cut,null,sim);
  const yard=apron(cut,sim.state.D.truckStop),trucks=fleet(kit,cut,null,sim);
  const crane=machines(cut,null,sim),beacons=platformLights(cut,sim);
  distantStation(crane.outer);
  const underside=new Fabric();
  for(const sign of [-1,1]){
    const x=1.37*sign;
    underside.beam(0x475463,[x,31.047,4.28],[x+9.2,31.047,15],.061,.67);
    underside.box(0x44525b,x,31.051,4.28,.77,.15,.55);
  }
  underside.put(crane.outer).castShadow=false;
  const pick=marker(cut,0xffc23e),put=marker(cut,0x75ffcb,true);
  const front=new T.DirectionalLight(0xffedd7,1.28);front.position.set(-5,7,13);scene.add(front);
  const dot=new T.Vector3(),pupil=new T.Vector3(),cam={x:0,y:0,span:30,az:0,alt:0};
  let vessel,w,h,aspect,pixel,zoom=1,first=true,tier=phoneTier.pixelRatio;
  function resize(){
    w=canvas.clientWidth||innerWidth;h=canvas.clientHeight||innerHeight;aspect=w/h;
    pixel=Math.min(devicePixelRatio,tier,Math.sqrt(phoneTier.maxPixels/(w*h)));
    renderer.setPixelRatio(pixel);renderer.setSize(w,h,false);
    first=true;
  }
  resize();
  function lens(t,s,dt){
    const r=sim.state;
    const yacht=t.m?.pick.type==='yacht'||s.job.number===4;
    const wide=aspect>1.32;
    const moving=s.phase==='move',high=t.bottom>12;
    const grab=s.phase==='lock',dock=!grab&&!moving;
    const close=wide?(grab?16.4:yacht?20.6:18.9):yacht?25.8:23.2;
    const reach=Math.max(23.65,t.h.z+5.35);
    const span=moving?(wide?reach:35.1):close;
    const blend=first||reduced()?1:1-Math.exp(-dt*(moving?5.6:4.6));
    const target=t.target?.x??r.xt;
    const lead=moving?(s.latched?clamp((target-t.h.x)*.27,-6.2,6.2):clamp((target-t.h.x)*.17,-3.6,3.6)):0;
    // All projected touch coordinates use the door face, 6.18 m forward
    // of the rigging centre. The display never drives collision detection.
    const x=t.h.x+lead;
    // In short landscape keep both the waiting chassis and hook inside
    // the area between the header fade and the player's thumb.
    const transitY=wide?reach*.5+.77:clamp(t.bottom+(t.o?2.4:1.7),10,18);
    const y=moving?transitY:
      dock?(t.target?.z??t.bottom)+(yacht?4.87:wide?4.38:3.85):t.h.z+.69;
    const az=yacht&&moving?.306:high&&grab?.196:.127;
    const alt=dock?.154:moving?.136:.169;
    const set=(k,value)=>cam[k]+=(value-cam[k])*blend;
    set('x',x);set('y',y);set('span',Math.max(span,(yacht?12.8:10.7)/aspect));
    set('az',az);set('alt',alt);
    const height=cam.span/zoom;
    const hh=height/2,hw=hh*aspect;
    Object.assign(camera,{left:-hw,right:hw,top:hh,bottom:-hh});
    // A pinch changes the field of view around the load. Include the
    // rear corner in the margin, especially on short landscape screens.
    const cargo=t.o||(grab?t.m?.pick:null);
    const mid=t.h.x+6.16*cam.az;
    const room=Math.max(0,hw-(cargo?.w||2.48)*.5-6.16*cam.az-.51);
    const floor=t.bottom-(grab?cargo?.h||0:0);
    pupil.set(clamp(cam.x,mid-room,mid+room),
      clamp(cam.y,t.h.z+4.31-hh,floor+hh-1.65),6.16);
    camera.position.set(cam.az*63,cam.alt*63,63).add(pupil);camera.lookAt(pupil);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    first=false;
  }
  function project(x,y,z=6.18){
    dot.set(x,y,z).project(camera);
    return {x:(dot.x+1)*w*.5,y:(1-dot.y)*h*.5};
  }
  function inLens(x,y,z){
    // Bound both ends of the 40-foot shell under the changing azimuth.
    // Include a margin for the rolled deck and cosmetic yaw of a lift.
    dot.set(x,y,z).project(camera);
    return Math.abs(dot.x)<1+(2.1+6.3*cam.az)/camera.right&&
      Math.abs(dot.y)<1+3.3/camera.top;
  }
  function draw(t,status,time,dt){
    const r=sim.state;
    renderer.info.reset();
    t.pose=rigPose(t,r,time);
    ship.rotation.z=-r.th;
    opening.update(t,time);opening.section(true,null);yard();
    lens(t,status,dt);
    boxes(t,time);cones(t,r);trucks.update(time);
    if(r.D.number===4&&!vessel)vessel=motorYacht(cut,sim);
    vessel?.(t,time);
    crane.update(t,time,dt);crane.frame(false,false);
    const lit=status.phase!=='land'&&!r.done;
    pick(lit&&!t.o?t.target:null,time,{...t,ready:false},false,true,true);
    put(lit&&t.o?t.target:null,time,t,false,true,true);
    light.pre(camera,dt,'planning',time);
    light.section(camera,false);
    beacons();
    const bank=bankAt(r.D,r.t);
    if(r.D.sky==='night'){
      front.color.setHex(0xc9e6ff);front.intensity=2.01;
      scene.fog.density=.0042+.0042*bank;
    }else {front.color.setHex(0xffedd7);front.intensity=r.D.sky==='day'?.68:1.22}
    const shadow=renderer.shadowMap.needsUpdate;
    renderer.shadowMap.needsUpdate=false;
    sky(r.D,time,cam.x,aspect,camera.top*2,bank);
    renderer.shadowMap.needsUpdate=shadow;
    renderer.clearDepth();renderer.render(scene,camera);
    window.__tris=renderer.info.render.triangles;window.__calls=renderer.info.render.calls;
  }
  function framing(){
    const t=sim.telemetry(),half=(t.o?.w||2.5)/2;
    const corners=[];
    for(const z of [-6.1,6.1])for(const x of [-half,half])for(const y of [t.bottom,t.h.z+.92])
      corners.push(project(t.h.x+x,y,z));
    return {width:w,height:h,left:Math.min(...corners.map(c=>c.x)),right:Math.max(...corners.map(c=>c.x)),
      top:Math.min(...corners.map(c=>c.y)),bottom:Math.max(...corners.map(c=>c.y))};
  }
  return {draw,resize,project,loaded,framing,canPaint,finishPaint,
    get dpr(){return pixel},get zoom(){return zoom},get size(){return [w,h]},
    get textures(){return renderer.info.memory.textures},
    get pixelsPerMetre(){return w/(2*camera.right)*Math.cos(Math.atan(cam.az))},
    set zoom(k){zoom=clamp(k,.73,1.45)},
    frame(){first=true;zoom=1;light.invalidate()},
    trim(){if(tier>1){tier=1;resize();light.configure({...phoneTier,shadow:512,shadowHz:8})}}
  };
}
