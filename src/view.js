import {watchGlass,platformLights} from './watch.js';
import {passage} from './passage.js';
import {watch} from './night.js';
import {rigPose} from './pose.js';
import {profiles} from './quality.js';
import {scope,scopeHeight,scopeOffset,planningBackdrop} from './section.js';
import {cockpit} from './cab.js';
import {marker} from './markers.js';
import {T,group} from './kit.js';
import {daylight} from './light.js';
import {bay} from './bay.js';
import {landmarks} from './landmarks.js';
import {portLights} from './practicals.js';
import {marine} from './marine.js';
import {port} from './environment.js';
import {machines} from './crane.js';

const presets=[
  {name:'cab',pos:[33.7,27.45,14],look:[20.5,15.48,0]},
  {name:'floor',pos:[24.5,30.57,0],look:[24.5,5,0]},
  {name:'spreader',pos:[24.5,6.81,19],look:[24.5,6.36,0]},
  {name:'planning',pos:[14.2,11.57,82],look:[14.2,11.57,0]},
  {name:'berth-wide',pos:[-103,51,203],look:[4,15,48],fov:42},
  {name:'spreader-detail',pos:[26.3,8.36,10.85],look:[24.5,6.97,4.35],fov:27},
  {name:'quayside',pos:[103,42,92],look:[-21,12,3],fov:54},
  {name:'deck-detail',pos:[9.9,19.2,10.7],look:[1,13,-1],fov:45},
  {name:'bridge-view',pos:[-28,19,-14],look:[-294,28,-110],fov:42}
];
export function makeView(canvas,live,wake){
  // All game and trailer lenses use the same scene. Only the source of the
  // read-only render state changes, never the active controller or saved job.
  let subject=live;
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const sim={
    get state(){return subject.state},
    hook:()=>subject.hook(),axes:()=>subject.axes(),toW:(x,y)=>subject.toW(x,y)
  };
  const loaded=new Promise(resolve=>{
    const manager=T.DefaultLoadingManager,previous=manager.onLoad;
    manager.onLoad=()=>{manager.onLoad=previous;previous?.();resolve()};
  });
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.autoClear=false;renderer.info.autoReset=false;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  const gl=renderer.getContext(),vendor=gl.getExtension('WEBGL_debug_renderer_info');
  const software=!!vendor&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(vendor.UNMASKED_RENDERER_WEBGL));
  const scene=new T.Scene(), dock=group(scene), seaward=group(scene);
  const slice=group(dock),full=group(dock);
  const camera=new T.PerspectiveCamera(86,1,.1,3000);
  const side=new T.OrthographicCamera(-38,38,25,-25,.1,400);
  const close=new T.OrthographicCamera(-4,4,2.5,-2.5,.1,100);
  const light=daylight(scene,renderer,sim);
  const env=port(scene,slice,full,sim,wake), crane=machines(slice,full,sim);
  const bayView=bay(full,scene,renderer,sim,light,wake);
  const far=landmarks(seaward,light,sim);
  const boats=marine(seaward),beacons=portLights(full);
  const chart=planningBackdrop(scene,sim,far,bayView,renderer);
  const night=watch(dock,full,sim);
  const glass=watchGlass(slice,sim),platforms=platformLights(slice,sim);
  const interior=cockpit(renderer,sim,light,crane.outer);
  const target=marker(slice,0xffc039),goal=marker(slice,0x68ffd7,true);
  const monitor=scope(),backdrop=scene.background, cool=new T.Color(0x405c6b);
  let mode='cab',custom,aspect,w,h,pixel,quality=profiles.high;
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;aspect=w/h;
    pixel=Math.min(quality.pixelRatio,devicePixelRatio,Math.sqrt(quality.maxPixels/(w*h)));
    renderer.setPixelRatio(pixel);renderer.setSize(w,h,false);
    camera.aspect=aspect;camera.updateProjectionMatrix();interior.resize(aspect);
  }
  resize();
  function render(cam,section,player,markers,t,time){
    full.visible=seaward.visible=!section;
    glass(cam,section,cam===close,t);
    light.section(cam,cam===close);
    chart(cam===side,t,time);
    crane.frame(player,cam===close);env.section(section,cam===close?cam:null);
    if(!section){
      target(null,time);goal(null,time);
      bayView.update(cam,mode,time,dock);
    }
    target(markers&&!t.o?t.target:null,time,t,player,section,cam===close);
    goal(markers&&((cam!==close&&!sim.state.spot)||t.o)?t.g:null,time,t,player,section,cam===close);
    scene.background=section?(cam===close?monitor(cam,t):cool):backdrop;
    renderer.clear(true,true,true);
    renderer.render(scene,cam);
  }
  function plan(t){
    const h=Math.max(47.8,83.7/aspect);
    Object.assign(side,{top:h*.5,bottom:-h*.5,right:h*aspect*.5,left:-h*aspect*.5});
    const opening=sim.state.moves.some(m=>m.source==='cover');
    const centerX=opening?24.7:14.2+Math.max(0,Math.min(10.1,sim.state.xt-36));
    const centerY=11.64+.06*(h-49);
    side.position.set(centerX,centerY,82);side.lookAt(centerX,centerY,0);side.updateProjectionMatrix();
  }
  function zoom(t,ratio){
    const height=scopeHeight(t);
    Object.assign(close,{top:height*.5,bottom:-height*.5,right:height*ratio*.5,left:-height*ratio*.5});
    const y=t.bottom+scopeOffset(t);
    close.position.set(t.h.x,y+.45,19);
    close.lookAt(t.h.x,y,0);close.updateProjectionMatrix();
  }
  function draw(t,time,dt,rect){
    renderer.info.reset();
    night.update(time);platforms();beacons(time,sim.state.D.sky);
    boats(time);
    t.pose=rigPose(t,sim.state,time);
    env.update(t,time,dt);crane.update(t,time,dt);
    renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);
    const floor=mode==='floor',cab=mode==='cab'||floor,planning=mode==='planning';
    if(planning||mode==='spreader')interior.outside(null,t,time,dt);
    if(planning){
      plan(t);light.pre(side,dt,mode,time);far.update(mode,time);render(side,true,false,true,t,time);
    }else if(mode==='spreader'){
      zoom(t,aspect);light.pre(close,dt,mode,time);far.update(mode,time);render(close,true,false,true,t,time);
    }else{
      camera.up.set(0,1,0);camera.near=.1;camera.filmOffset=0;
      if(floor){
        // The straight-down floor lens is registered to the hoist axis. This
        // keeps the projected ground truth at the centre of the glass.
        const pupil=Math.max(30.57,t.h.z+5.4);
        camera.position.set(sim.state.xt,pupil,0);
        camera.near=pupil-29.3;
        camera.up.set(0,0,-1);camera.lookAt(sim.state.xt,0,0);
        camera.aspect=aspect;
        const depth=pupil-t.h.z;
        camera.fov=T.MathUtils.clamp(360/Math.PI*Math.atan(10.3/depth),50,129);
      }else if(cab){
        const x=sim.state.xt;
        const out=T.MathUtils.smoothstep(-x,-2,10);
        // Look down over the inboard edge on the deep pick. This small
        // change of eye position keeps the pins in view behind row −3.
        camera.position.set(x+9.2-out*3.09,27.45+out*.47,14+out*.87);
        const narrow=1-T.MathUtils.smoothstep(aspect,1.25,1.71);
        const compact=1-T.MathUtils.smoothstep(aspect,1.31,1.795);
        camera.lookAt(x-4-2.43*narrow-.68*compact-2.58*out,15.48-1.57*out-.53*narrow,0);
        camera.fov=104;
        camera.aspect=Math.max(1.127,aspect*.735+.128*compact);
      }else{
        const p=custom||presets.find(p=>p.name===mode);
        camera.aspect=aspect;camera.filmOffset=(p.offset||0)*camera.getFilmWidth();camera.position.fromArray(p.pos);camera.lookAt(...p.look);camera.fov=p.fov||54;
      }
      if(cab&&subject===live&&sim.state.swing.tier===2&&!reduceMotion.matches){
        // Damped cab response. Never offset the monitor or the physics.
        const age=sim.state.t-sim.state.swing.started;
        if(age>=0&&age<.64){
          const pulse=.006*(1-age/.64)**2;
          camera.rotateZ(pulse*Math.sin(age*30));
          camera.rotateX(pulse*.78*Math.sin(age*43));
        }
      }
      camera.updateProjectionMatrix();
      interior.outside(cab?null:camera,t,time,dt);
      light.pre(camera,dt,mode,time);far.update(mode,time);
      render(camera,false,cab,cab,t,time);
      if(cab){night.cab(true);interior.draw(t,time,dt,floor);night.cab(false)}
    }
    if((cab||planning)&&rect&&!sim.state.done){
      const b=[rect.left,h-rect.bottom,rect.width,rect.height].map(Math.round);
      if(b[2]>0&&b[3]>0){
        renderer.setScissorTest(true);renderer.setScissor(...b);renderer.setViewport(...b);
        zoom(t,rect.width/rect.height);render(close,true,false,true,t,time);
        renderer.setScissorTest(false);
      }
    }
    window.__tris=renderer.info.render.triangles;window.__calls=renderer.info.render.calls;
  }
  function setQuality(profile){
    quality=profile;bayView.configure(profile);light.configure(profile);resize();
  }
  let film;
  function departure(seconds){
    night.cab(true);renderer.info.reset();
    film??=passage(renderer,env,bayView.uniforms,wake);
    const pose=film.render(seconds,w,h,quality);
    window.__tris=renderer.info.render.triangles;window.__calls=renderer.info.render.calls;
    light.invalidate();night.cab(false);return pose;
  }
  function take({engine,t,time,info}){
    if(!engine)return departure(time);
    const previous=mode,lens=custom;
    try{
      subject=engine;mode=info.mode;custom=info.camera;
      light.invalidate();bayView.invalidate();
      draw(t,time,0,null);
    }finally{
      subject=live;mode=previous;custom=lens;
      light.invalidate();bayView.invalidate();
    }
  }
  return {presets,software,retire(){renderer.dispose();renderer.forceContextLoss()},resize,draw,setQuality,departure,take,loaded,get detailed(){return interior.detailed},setCamera(name,c,invalidate=true){if(mode!==name||invalidate)light.invalidate();mode=name;custom=c}};
}
