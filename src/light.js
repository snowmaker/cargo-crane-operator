import {bankAt,fogDensity} from './mist.js';
import {T} from './kit.js';

// Linear-light presets control the whole berth. Future rounds can swap sky
// conditions without changing any of the simulation or mesh definitions.
export const weather={
  dawn:{direction:[.49,.281,-.873],sun:0xffb367,power:6.38,sky:0xc3d9ff,ground:0xcca07c,ambient:1.52,
    mist:0xe2ac86,density:.00212,exposure:1.14,zenith:0x426994,horizon:0xffae5e,bank:0xff802a,sea:0x244256},
  day:{direction:[.5,.96,.21],sun:0xfff1d2,power:4.6,sky:0xc6e9ff,ground:0xbab1a5,ambient:1.62,
    mist:0xb6d0df,density:.0017,exposure:1,zenith:0x386eaa,horizon:0xc3e1f3,bank:0x8aa4b7,sea:0x164961},
  gold:{direction:[-.78,.21,-.69],sun:0xff9e52,power:5,sky:0xacbff9,ground:0xb17b63,ambient:1.16,
    mist:0xeaa275,density:.0034,exposure:1.18,zenith:0x49609a,horizon:0xffab63,bank:0xf85c32,sea:0x202f46},
  night:{direction:[-.47,.63,.68],sun:0x91c0ff,power:.58,sky:0x8ea8cd,ground:0x6a6f8c,ambient:.58,
    mist:0x313949,density:.0045,exposure:1.32,zenith:0x081126,horizon:0x303442,bank:0x574644,sea:0x0f1627}
};
export function daylight(scene,renderer,sim){
  const sun=new T.DirectionalLight(),sky=new T.HemisphereLight(),edge=new T.DirectionalLight(0xffdcba,.42);
  // Collimated work lights follow the trolley. They brighten a chassis in
  // deep portal shade without washing the colour out of the rest of the dock.
  const work=new T.SpotLight(0xfff1d8,1.31,37,.374,.66,0);
  scene.add(work,work.target);
  const bankColor=new T.Color(0x555968);
  const direction=new T.Vector3(), point=new T.Vector3();
  edge.position.set(-4,3.5,7);
  scene.add(sun,sun.target,sky,edge);
  sun.castShadow=true;
  const shadow=sun.shadow,sc=shadow.camera;
  Object.assign(sc,{near:25,far:255,left:-58,right:58,top:53,bottom:-53});
  sc.updateProjectionMatrix();
  shadow.mapSize.set(2048,2048);
  shadow.bias=-.00015;shadow.normalBias=.028;shadow.radius=2.65;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  let job,last=-1,profile,adapted,period=0,lastShaded;
  function select(){
    const D=sim.state.D,p=weather[D.sky]||weather.dawn;
    job=D;profile=p;direction.fromArray(p.direction).normalize();
    sun.position.copy(direction).multiplyScalar(135).add(point.set(10,10,0));
    sun.target.position.copy(point);sun.color.set(p.sun);sun.intensity=p.power;
    sky.color.set(p.sky);sky.groundColor.set(p.ground);sky.intensity=p.ambient;
    scene.fog=new T.FogExp2(p.mist,p.density+Number(D.fog)*.012);
    edge.intensity=p.power*.11;
    adapted=p.exposure;
    last=-1;
  }
  select();
  function pre(cam,dt,mode,time=0){
    const s=sim.state,hook=sim.hook();
    work.position.set(s.xt+1.62,30.48,3.7);work.target.position.set(hook.x,Math.min(hook.z,24),0);
    if(job!==s.D||profile!==weather[s.D.sky]&&weather[s.D.sky])select();
    // Reuse the same shadow map for an exterior inspection of the bow.
    // Cab, berth, title and spreader lenses always keep the working bay.
    const bow=mode==='custom'&&Math.abs(cam.position.x)<38&&cam.position.z>82&&cam.position.y<34;
    if(bow!==(sun.target.position.z>0)){
      sun.target.position.set(bow?0:10,10,bow?105:0);
      sun.position.copy(direction).multiplyScalar(135).add(sun.target.position);
      last=-1;
    }
    const p=profile;
    const fog=bankAt(s.D,s.t),night=p===weather.night;
    scene.fog.density=fogDensity(p,s.D,s.t,time);
    scene.fog.color.setHex(p.mist).lerp(bankColor,fog);
    work.intensity=night?2.47:1.31;
    work.color.setHex(night?0xffdd99:0xfff1d8);
    sky.intensity=p.ambient;
    edge.intensity=p.power*(mode==='planning'?.155:.094);
    const view=cam.getWorldDirection(point);
    // Adapt from the illuminated fraction of sky and the azimuth of the key.
    const sunFacing=Math.pow(Math.max(0,direction.dot(view)),6);
    const skyFraction=Math.max(.01,.5+view.y*.75);
    const auto=mode==='planning'?1.06:1.055-.17*skyFraction-.16*sunFacing;
    const target=p.exposure*auto;
    adapted=T.MathUtils.lerp(adapted,target,dt>0?1-Math.exp(-2.4*Math.min(.2,dt)):1);
    renderer.toneMappingExposure=adapted;
    // The phone's assisted transit accelerates the motors independently
    // of real time. Keep the requested shadow budget in display seconds.
    const stamp=s.D.touch?time*1.5:s.t;
    const due=last!==stamp&&Math.abs(stamp-last)>=period||s.flash>.94;
    if(last===-1||due&&(!s.D.touch||lastShaded!==s.t)){
      renderer.shadowMap.needsUpdate=true;last=stamp;lastShaded=s.t;
    }
  }
  function section(cam,close){
    const p=profile;
    if(cam.isOrthographicCamera){
      scene.fog.color.setHex(p.mist);
      scene.fog.density=close?.00178:.00242;
      if(p===weather.night){
        sky.intensity=close?2.01:1.18;
        edge.intensity=close?.82:.55;
      }
    }
  }
  function configure(p){
    period=p.shadowHz>60?0:1.5/p.shadowHz;
    if(shadow.mapSize.x!==p.shadow){
      shadow.map?.dispose();shadow.map=null;
      shadow.mapSize.set(p.shadow,p.shadow);
      shadow.normalBias=.028*(2048/p.shadow);
      shadow.radius=2.65*p.shadow/2048;
    }
    last=-1;
  }
  return {sun,sky,edge,direction,pre,section,configure,get profile(){return profile},get exposure(){return adapted},
    invalidate(){last=-1}};
}
