import {enamel} from './enamel.js';
import {T,group,rng} from './kit.js';
import {Fabric,instances,unlit} from './fabric.js';
import {makeStructure} from './gantry.js';
import {weather} from './light.js';
import {bay} from './bay.js';
import {morningBanks} from './sea-mist.js';
import {city,distanceMaterial,ridge as horizon} from './landmarks.js';
import {crossing,gateOffset} from './crossings.js';
import {marin,alcatraz,fortPoint,shale} from './headlands.js';
import {yachtModel} from './yacht.js';
import {sail,shorebirds} from './marine.js';
import {berthHeight} from './decks.js';
import {escort} from './escort.js';
import {shipWash} from './wash.js';
import {sailPose,oceanGate,oceanSite,shores,cityTurn,cityScale,citySite} from './voyage.js';
import {rounds,manifest,TH,BW} from './rounds.js';
import {profiles} from './quality.js';

const {smoothstep,lerp}=T.MathUtils;
const Y=new T.Vector3(0,1,0);

// After the last three discharge moves the opening has a closed lid and
// a rack on the level centre stack. The adjacent bays retain their serials.
export function departingManifest(){
  const dock=manifest(rounds[4]);
  for(const m of dock.moves)dock.deck[m.row].pop();
  // Box numbers in separate jobs are local to each manifest. Preserve
  // the original livery while adding a round tag to the stow record.
  const exports=manifest(rounds[1]).moves.map(({pick})=>({...pick,lot:2}));
  dock.deck[-1].push(exports[0],exports[1],exports[3]);
  dock.deck[0].push(exports[2]);
  return dock.deck;
}
function underway(g,env,lighting,uTime,tile){
  const keel=group(g),hull=env.boat.clone(true);
  const flock=group(keel,38,5,52),glide=shorebirds(flock);
  hull.getObjectByName('mooring').removeFromParent();
  keel.add(hull);hull.rotation.set(0,0,0);hull.position.set(0,0,0);
  const deck=departingManifest(),batch=env.kit.batch(hull,42);
  const metal=new Fabric();
  metal.box(0x82492e,0,5.35,0,7.63,.47,12.79);
  for(let i=-4;i<=4;i++){
    const items=deck[i];
    items.forEach((o,k)=>batch.add(o.id,i*BW,5.6+(k+.5)*TH,0,k===items.length-1?1.04:.77));
  }
  batch.commit();
  const {vessel,painted}=yachtModel(hull);
  const level=5.6+TH*deck[0].length,x=-BW*.5;
  // The cargo is secured to a load-spreading bolster, clear of both stacks.
  metal.box(0xd3893b,x,level+.08,0,4.87,.16,12.08);
  for(const d of [-1,1])for(const s of [-1,1]){
    metal.rod(0x302821,[x+s*1.865,level+.32,6.081*d],[x+s*3.657,10.99,6.445*d],.032);
  }
  vessel.position.set(x,level+.16,0);
  metal.put(hull);
  painted.weather(weather.dawn);
  const wash=shipWash(keel,uTime,tile);
  const tug=escort(keel,hull,uTime,tile);
  return pose=>{
    const {t,z}=pose;
    keel.position.z=z;glide(t+2.4);wash(pose.cut.speed);
    hull.position.y=.109*Math.sin(t*.89)+berthHeight;
    hull.rotation.z=.005*Math.cos(t*.682);
    hull.rotation.x=.00164*Math.sin(t*.512);
    tug(pose);
  };
}
function departingPort(parent,kit){
  const root=group(parent),quay=new Fabric(),queue=kit.batch(root,875,{cast:false});
  const rand=rng(527);
  quay.box(0x9a8776,138,.851,-62,180,4.091,544);
  quay.box(0x58443d,48,1.54,-62,.663,3.04,543.9);
  for(let i=0;i<46;i++)quay.box(0x282326,47.39,1.442,203-11.43*i,.633,2.576,2.347);
  for(const x of [53,69])quay.box(0x454344,x,2.986,-62,.5,.189,543.8);
  for(let i=0;i<34;i++)for(let j=0;j<9;j++){
    const x=80+j*2.62+Math.floor(j/3)*5.124;
    const z=183-13.1*i;
    const h=1+Math.floor(rand()*3);
    for(let k=0;k<h;k++)queue.add(j*101+314+i*4+k,x,3+(k+.5)*2.6,z);
  }
  queue.commit();quay.put(root).castShadow=false;
  const crane=makeStructure(false,1.043),apron=[-255,-172,-94,-16,62,140];
  for(const [key,f] of Object.entries(crane)){
    const transforms=apron.map(z=>key==='arm'?
      new T.Matrix4().makeRotationZ(-1.043).setPosition(51.75,32.8,z):
      new T.Matrix4().makeTranslation(36,0,z));
    instances(root,f.geometry(),transforms,enamel).castShadow=false;
  }
  const bulbs=new Fabric();
  for(const z of apron)for(const q of [-1,1]){
    bulbs.box(0xff6830,56.48,51.812,z+q*4.35,.49,.428,.462);
    bulbs.box(0xffd98a,51.254,29.419,z+(q>0?18.25:-9.6),.434,.371,.728);
  }
  bulbs.put(root,unlit);
  return root;
}

function shoreline(parent,kit,light,tile){
  const port=departingPort(parent,kit),west=crossing(parent,'west'),gate=crossing(parent,'gate');
  const land=shale(tile),battery=fortPoint(parent,land);
  const rock=alcatraz(parent,land),ridge=marin(parent,1327,land),slope=marin(parent,9731,land);
  const townPaint=distanceMaterial(light,.316,true);
  const cityscape=city().put(parent,townPaint);
  cityscape.castShadow=cityscape.receiveShadow=false;
  const sailors=[[-141,56,.648],[-191,273,1.12],[113,-82,1.25],[155,-206,.9],[-134,-291,.9],
    [78,-121,.89],[59,-159,.79],[-80,-226,.91]];
  const fleet=instances(parent,sail().geometry(),sailors.map(([x,z,k],i)=>new T.Matrix4().compose(
    new T.Vector3(x,.011,z),new T.Quaternion().setFromAxisAngle(Y,1.064*i),new T.Vector3(k,k,k))));
  fleet.castShadow=fleet.receiveShadow=false;
  // A low coastal silhouette remains visible through the lifting haze.
  const ranges=[0,1,2].map(i=>{
    const paint=distanceMaterial(light,.515+.113*i);
    const mesh=horizon(i).put(parent,paint);
    mesh.receiveShadow=mesh.castShadow=false;
    mesh.scale.set(1.23,.365+.096*i,1.23);
    return {mesh,u:paint.uniforms,base:mesh.scale.y};
  });
  const set=(g,x,z,angle=0,s=1,h=s)=>{g.position.set(x,0,z);g.rotation.y=angle;g.scale.set(s,h,s)};
  let prev=-1;
  return pose=>{
    const i=pose.index;
    townPaint.uniforms.uMist.value.set(light.profile.mist);
    for(const {mesh,u,base} of ranges){
      mesh.scale.y=base*(i===4?.564:1);
      u.uMist.value.set(light.profile.mist);
      u.uFog.value=.27+.75*(1-smoothstep(pose.t,0,9));
    }
    townPaint.uniforms.uFog.value=.136+.327*(1-smoothstep(pose.t,0,9));
    if(i!==prev){
      port.visible=i===0;west.root.visible=i===1;gate.root.visible=i>=3;
      rock.visible=i===2||i===4;fleet.visible=i!==0;battery.visible=i>=3;
      if(i===0){
        set(ridge,645,-184,.529,1.07,.398);
        set(slope,398,414,0,.914,.422);
        set(cityscape,1482,552,0,.97);
      }else if(i===1){
        set(west.root,45,0,0,1.04);
        set(cityscape,737,170,-.186,1.012,.657);
        set(ridge,727,-132,.12,.713,.282);
        set(slope,-697,-204,.512,1.289,.59);
      }else if(i===2){
        set(rock,-155,-41,1.141,1.179);
        set(ridge,-945,82,.14,1.26,.416);
        set(slope,-926,-682,-.39,1.243,.688);
        set(cityscape,-311,-592,1.974,.995);
      }else if(i===3){
        set(gate.root,gateOffset,0);
        set(battery,424,16,-.213,1.129,.978);
        set(ridge,691,-122,.544,.893,.483);
        set(slope,821,-493,-.441,.917,.677);
        set(cityscape,538,-712,-.97,.923,.686);
      }else{
        const {yaw,rise}=oceanGate;
        set(gate.root,...oceanSite(0,0),yaw,1,rise);
        set(rock,...shores.rock,yaw+.15,1.127,.91);
        set(ridge,...shores.marin,yaw+.13,.898,.676);
        set(slope,...shores.presidio,yaw-.22,.958,.512);
        set(battery,...shores.battery,yaw-.14,1.092,.969);
        // Pivot between the Pyramid and Salesforce Tower. Their order
        // reverses when seen from the ocean instead of the East Bay.
        set(cityscape,...citySite(0,0),cityTurn,cityScale,.904);
      }
      prev=i;
    }
    if(i===1)west.drive(pose.t);
    if(i>=3)gate.drive(pose.t,i===3);
  };
}

export function passage(renderer,env,shared,wake){
  const scene=new T.Scene(),port=group(scene);
  const camera=new T.PerspectiveCamera(32,16/9,.6,3480);
  const profile={...weather.dawn,sea:0x173346,zenith:0x4a678d,horizon:0xfeb170,bank:0xff7835,mist:0xeeb580};
  const sun=new T.DirectionalLight(0xffbd7a,5.21),hemi=new T.HemisphereLight(0xc9d9ff,0xc5a47d,1.5);
  const edge=new T.DirectionalLight(0xffdfc0,.65);edge.position.set(2,1,1.34);
  const direction=new T.Vector3(.364,.253,-1).normalize();
  const light={sun,profile,direction};
  scene.add(sun,sun.target,hemi,edge);
  scene.fog=new T.FogExp2(profile.mist,.000934);
  sun.castShadow=true;const sh=sun.shadow;
  Object.assign(sh.camera,{near:6,far:520,left:-146,right:146,top:72,bottom:-72});
  sh.camera.updateProjectionMatrix();
  sh.normalBias=.044;sh.bias=-.000249;sh.radius=1.571;
  let quality=profiles.high;
  sh.mapSize.set(2048,2048);
  const sim={state:{D:{sky:'dawn',swell:1.41,fog:.73},t:0}};
  const water=bay(scene,scene,renderer,sim,light,wake,shared);
  const time={value:0},coast=shoreline(port,env.kit,light,shared.uSlope);
  const ship=underway(port,env,light,time,shared.uSlope);
  const fog=morningBanks(scene,time);
  const cold=new T.Color(0x858a9e),sky=new T.Color(0xffb15f);
  const haze=new T.Color(0x9ba3b6),warm=new T.Color(profile.mist);
  const skyKeys=['horizon','zenith','bank'].map((name,i)=>({
    name,dim:new T.Color([0xb1b5c4,0x314762,0x6a738a][i]),full:new T.Color(profile[name])}));
  const mix=new T.Color();
  function render(seconds,w,h,tier){
    if(quality!==tier){
      quality=tier;water.configure(quality);
      sh.map?.dispose();sh.map=null;sh.mapSize.set(quality.shadow,quality.shadow);
    }
    const pose=sailPose(seconds),{t,z,pos,look,fov,index}=pose;
    time.value=t;sim.state.t=t;
    camera.position.fromArray(pos);camera.lookAt(...look);
    camera.aspect=w/h;
    camera.fov=2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,1.684/camera.aspect))*180/Math.PI;
    camera.updateProjectionMatrix();
    const morning=smoothstep(t,.17,7.75);
    sun.color.copy(cold).lerp(sky,morning);
    sun.intensity=index===4?4.88:lerp(.925,5.94,morning);
    edge.intensity=.19+.37*morning;hemi.intensity=1.26+.16*morning;
    sun.target.position.set(0,5,z);
    const horizonDir=[.446,1.39,-1.42,.987,-.706][index];
    if(index>=3){
      edge.position.set(index===3?-1.24:1.56,.714,.766);
      edge.intensity=index===4?1.48:.781;
      edge.color.set(0xffc98e);
    }else{
      edge.position.set(2,1,1.34);edge.color.set(0xffdfc0);
    }
    direction.set(horizonDir,index===4?.159:.211+.064*morning,-1).normalize();
    sun.position.copy(direction).multiplyScalar(269).add(sun.target.position);
    sim.state.D.fog=.859-.793*morning;
    for(const {name,dim,full} of skyKeys)profile[name]=mix.copy(dim).lerp(full,morning).getHex();
    scene.fog.color.copy(haze).lerp(warm,morning);profile.mist=scene.fog.color.getHex();
    scene.fog.density=index===4?.000584:.00089+.00575*(1-morning);
    coast(pose);ship(pose);fog(index,morning);water.uniforms.uKeel.value=z;
    renderer.setViewport(0,0,w,h);renderer.setScissorTest(false);
    renderer.toneMappingExposure=1.075;
    renderer.shadowMap.needsUpdate=true;
    water.update(camera,'custom',t,port);
    renderer.clear(true,true,true);
    renderer.render(scene,camera);
    return pose;
  }
  return {render};
}
