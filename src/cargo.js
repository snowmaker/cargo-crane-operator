import {T} from './kit.js';
import {Fabric,bakedLight,shadowHull} from './fabric.js';
import {resources} from './resources.js';
import {lines,design} from './lines.js';
import {BW,TH,DR} from './rounds.js';

// Atlas UVs are in the first row. One instance attribute chooses a line,
// freeing all three instanceColor channels for paint variation and deck AO.
function panels(close){
  const f=new Fabric(),uv=[],shell=[];
  function sheet(x,w,p,count=0){
    const first=f.vertices,points=[[0,0]];
    if(close&&count){
      const margin=.013,pitch=(1-margin*2)/count;
      for(let i=0;i<count;i++){
        const u=i*pitch+margin;
        points.push([u,0],[u+.175*pitch,-.022],[u+.54*pitch,-.022],[u+.68*pitch,0]);
      }
    }
    points.push([1,0]);
    for(let i=1;i<points.length;i++){
      const [u,a]=points[i-1],[v,b]=points[i];
      f.face(0xffffff,p(u,0,a),p(v,0,b),p(v,1,b),p(u,1,a));
      for(let s of [u,v,v,u])uv.push((x+7+(w-14)*s)/2560,0);
      uv[uv.length-7]=uv[uv.length-5]=1-249/(256*lines.length);
      uv[uv.length-3]=uv[uv.length-1]=1-7/(256*lines.length);
    }
    const end=f.vertices;
    shell.push(first,end-3,end-2,first,end-2,first+3);
  }
  const w=close?1.198:1.217,h=close?1.275:1.283,d=close?6.02:6.075;
  sheet(2048,256,(u,v)=>[w*(2*u-1),h*(2*v-1),d]);
  sheet(2304,256,(u,v,a)=>[w*(1-2*u),h*(2*v-1),-d-a],9);
  for(const s of [-1,1]){
    sheet(0,1024,(u,v,a)=>[s*(w+a),h*(2*v-1),d*s*(1-2*u)],40);
    sheet(1024,1024,(u,v,a)=>[w*s*(1-2*v),s*(h+a),d*(1-2*u)],s===1?29:0);
  }
  const g=f.geometry();
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.deleteAttribute('color');g.deleteAttribute('bounce');
  if(close){
    // A corrugation is shallower than half of a sun-shadow texel. Join
    // each wall's four corners for the depth map to avoid crawling shadows.
    // The original index range is used for every visible lens.
    const surface=g.index.count;
    g.setIndex(f.i.concat(shell));g.setDrawRange(0,surface);
    g.userData.shadowIndex=surface;
  }
  g.name=close?'profiled cargo':'cargo';
  return g;
}
function fittings(){
  const f=new Fabric('deck-twistlock'),iron=0x555455,pin=0xb3aca0;
  for(let s of [-1,1]){
    for(let d of [-1,1]){
      for(let t of [-1,1]){
        f.box(0x857768,s*1.124,t*1.226,d*5.982,.188,.133,.206);
        f.box(0x242428,s*1.124,t*1.293,d*5.982,.071,.007,.134);
        f.box(0x202125,s*1.116,t*1.226,d*6.086,.092,.062,.006);
      }
      f.box(0x70645b,s*1.157,0,d*5.984,.108,2.326,.113);
    }
    for(let t of [-1,1])f.box(0x575254,s*1.175,t*1.247,0,.073,.079,11.87);
    for(let x of [.28,.907]){
      f.rod(pin,[s*x,-1.11,6.044],[s*x,1.092,6.044],.024,6);
      for(let y of [-.935,-.36,.945])f.box(iron,s*x,y,6.058,.083,.067,.069);
      f.box(0xb7ac9d,s*x,-.38,6.101,.277,.045,.022);
    }
    f.box(iron,0,s*1.21,6.025,2.04,.052,.032);
  }
  return f;
}
export function bakeParts(){fittings().geometry()}
export function cargoKit(wake,source=resources.atlas){
  const tex=new T.TextureLoader().load(source,wake);
  tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshStandardMaterial({map:tex,roughness:.66,metalness:.084});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float atlasY;\n'+shader.vertexShader.replace(
      '#include <uv_vertex>','#include <uv_vertex>\n vMapUv.y-=atlasY;');
  };
  // Two rows of caged work lights shine across the ends of the cells.
  // Evaluate only on cargo in the hold. The local coordinates roll with it.
  const holdMat=mat.clone();
  holdMat.customProgramCacheKey=()=>'hold-work-lights';
  holdMat.onBeforeCompile=shader=>{
    mat.onBeforeCompile(shader);
    shader.vertexShader='varying vec3 vCell;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vCell=(instanceMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='varying vec3 vCell;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      float side=abs(vCell.x);
      float at=abs(mod(vCell.x+1.25,2.5)-1.25);
      float endDist=max(.0,6.07-abs(vCell.z));
      float fall=max(0.,4.56-vCell.y);
      float spill=exp(-endDist*1.35-.37*fall)*(.14+.86*smoothstep(.036,.15,endDist));
      float cone=spill*(1.-smoothstep(.42,1.24+.07*fall,at));
      float shade=mix(.46,1.,smoothstep(-1.5,4.4,vCell.y));
      reflectedLight.indirectDiffuse*=shade;
      reflectedLight.directDiffuse*=.77;
      vec3 lamps=mix(vec3(1.,.64,.32),vec3(.43,.78,.92),smoothstep(.24,1.04,at));
      reflectedLight.indirectDiffuse+=lamps*(.118+diffuseColor.rgb*1.85)*(.34*spill+1.32*cone)*(1.-smoothstep(3.61,4.06,side));
    `);
  };
  const metal=bakedLight(new T.MeshStandardMaterial({vertexColors:true,roughness:.51,metalness:.52}));
  const basic=panels(false),detailed=panels(true),hardware=fittings().geometry();
  const mat4=new T.Matrix4(),q=new T.Quaternion(),pos=new T.Vector3(),scale=new T.Vector3(1,1,1),angle=new T.Euler(),tone=new T.Color();
  function batch(parent,capacity,{close=false,live=false,cast=true,hold=false}={}){
    const geom=(close?detailed:basic).clone();
    const ofs=new T.InstancedBufferAttribute(new Float32Array(capacity),1);
    geom.setAttribute('atlasY',ofs);
    const bodies=new T.InstancedMesh(geom,hold?holdMat:mat,capacity),parts=[bodies];
    if(close){
      parts.push(new T.InstancedMesh(hardware,metal,capacity));
      const surface=geom.userData.shadowIndex;
      bodies.onBeforeShadow=()=>geom.setDrawRange(surface,36);
      bodies.onAfterShadow=()=>geom.setDrawRange(0,surface);
    }
    for(const m of parts){
      parent.add(m);m.castShadow=cast;m.receiveShadow=true;
      if(live){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}
    }
    let i=0;
    return {
      add(id,x,y,z,brightness=1,rz=0,ry=0,variant=design(id)){
        if(i>=capacity)throw Error('Container batch overflow');
        mat4.compose(pos.set(x,y,z),q.setFromEuler(angle.set(0,ry,rz)),scale);
        ofs.setX(i,variant/lines.length);
        for(const m of parts)m.setMatrixAt(i,mat4);
        bodies.setColorAt(i,tone.setRGB(brightness*1.02,brightness,brightness*.971));
        i++;
      },
      commit(){
        for(const m of parts){
          m.count=i;m.instanceMatrix.needsUpdate=true;
          if(!live)m.computeBoundingSphere();
        }
        if(bodies.instanceColor)bodies.instanceColor.needsUpdate=true;
        ofs.needsUpdate=true;i=0;
      },parts
    };
  }
  return {batch};
}
export function workingCargo(kit,slice,sim,visible=null){
  // The handheld lens is the only view on a phone. Use the second batch
  // for visible profiled boxes, and six faces per box for the sunlight.
  const moving=kit.batch(slice,64,{close:!visible,live:true});
  const feed=kit.batch(slice,64,{close:true,live:true,cast:false});
  if(visible)shadowHull(moving.parts[0]);
  // Cache the very same transforms for the orthographic alignment camera.
  // The 2 m margin bounds half the diagonal of the rotated cross section
  // plus the monitor's small vertical parallax over a forty-foot container.
  const records=Array.from({length:64},()=>new Array(7));
  let count=0,activeCount=0;
  function add(id,x,y,z,brightness=1,rz=0,ry=0){
    const a=records[count++];
    a[0]=id;a[1]=x;a[2]=y;a[3]=z;a[4]=brightness;a[5]=rz;a[6]=ry;
    moving.add(id,x,y,z,brightness,rz,ry);
    if(visible?.(x,y,z))feed.add(id,x,y,z,brightness,rz,ry);
  }
  const update=(t,time)=>{
    const r=sim.state,c=Math.cos(r.th),s=Math.sin(r.th);
    count=0;
    for(let row=-4;row<=4;row++){
      const col=r.deck[row];
      for(let i=0;i<col.length;i++){
        if(col[i].type!=='box')continue;
        const x=row*BW,y=10.2-DR+TH*(i+.5),id=col[i].id;
        const ao=i===col.length-1?1.07:.8;
        add(id,x*c+y*s,y*c-x*s,0,ao*(.93+(id%6)*.039),-r.th);
      }
    }
    if(t.o?.type==='box'){
      const q=t.pose,d=TH/2+.3;
      add(t.o.id,t.h.x+q.dx*d,t.h.z+q.dy*d,q.z+q.dz*d,1.08,q.rz,q.ry);
    }
    for(const v of r.trucks)if(v.obj?.type==='box'&&v.present&&!v.leaving)add(v.obj.id,v.x,4.6+TH/2,-v.off);
    activeCount=count;
    for(const v of r.trucks)if(v.obj?.type==='box'&&(v.leaving||v.arriving))add(v.obj.id,v.x,4.6+TH/2,-v.off);
    moving.commit();
    if(visible)feed.commit();
  };
  update.section=(cut,cam)=>{
    for(const m of moving.parts){m.visible=!cam;m.count=cut?activeCount:count}
    if(cam){
      const x=cam.position.x,y=cam.position.y-.45;
      for(let i=0;i<activeCount;i++){
        const a=records[i];
        if(Math.abs(a[1]-x)<cam.right+2&&Math.abs(a[2]-y)<cam.top+2)feed.add(...a);
      }
      feed.commit();
    }
    for(const m of feed.parts)m.visible=!!cam&&m.count>0;
  };
  return update;
}

// Four tapered cones mark a receiving slot. Keep them registered to the
// rolled deck even as the spreader itself swings past the target.
export function deckCones(parent){
  const steel=new Fabric();
  for(const x of [-1.09,1.09])for(const z of [-5.88,5.88]){
    steel.box(0x34383a,x,.019,z,.26,.048,.283);
    steel.box(0xe89622,x,.058,z,.22,.048,.22);
    steel.rod(0xffbf32,[x,.072,z],[x,.189,z],.098,7,.051);
    steel.rod(0xffde73,[x,.178,z],[x,.211,z],.058,7,.019);
  }
  const cones=steel.put(parent);
  return (t,r)=>{
    cones.visible=t.m?.goal.k==='deck'&&t.m.pick.type==='box'&&!r.landed;
    if(!cones.visible)return;
    cones.position.set(t.g.x,t.g.z,0);cones.rotation.z=-r.th;
  };
}
