import {enamel} from './enamel.js';
import {hang} from './pose.js';
import {T,group,mesh,span} from './kit.js';
import {gantry} from './gantry.js';
import {Fabric,label,paint} from './fabric.js';
import {headblock,carriage,suspension,glazing,flipper} from './lifting.js';
import {TZ} from './rounds.js';

function cableSet(slice){
  const strands=[],segments=5;
  for(const x of [-1,1])for(const z of [-1,1]){
    for(const a of [-1,1])strands.push({x:.916*x+.09*a,z:3.1*z,dx:.884*x+.14*a,dz:3.12*z+.25*a,r:.022});
  }
  strands.push({x:-.34,z:-.16,dx:-1.327,dz:-3.23,r:.039,power:true});
  const mesh=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6,1,true),
    new T.MeshStandardMaterial({color:0x383c3f,metalness:.66,roughness:.37}),strands.length*segments);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
  slice.add(mesh);
  const tmp=new T.Object3D(),end=new T.Vector3();
  return function rigging(r,spreader,t,time){
    let index=0;
    for(const s of strands){
      const start=[r.xt+s.dx,TZ+.32,s.dz];
      end.set(s.x,s.power?.57:.37,s.z).applyQuaternion(spreader.quaternion).add(spreader.position);
      let last=start;
      for(let j=1;j<=segments;j++){
        const u=j/segments;
        const bow=4*u*(1-u)*Math.min(1,r.L/19)*(s.power?.31:.046);
        const next=[start[0]*(1-u)+end.x*u+bow*(s.power?-1:.4*Math.sin(time*.9+s.z)),
          start[1]*(1-u)+end.y*u-bow*.42,
          start[2]*(1-u)+end.z*u+bow*Math.sign(s.z||1)*(s.power?1.49:1+.017*t.wind)];
        span(tmp,last,next,s.r);
        tmp.updateMatrix();mesh.setMatrixAt(index++,tmp.matrix);last=next;
      }
    }
    mesh.instanceMatrix.needsUpdate=true;
  };
}
// Festoon supply on the far rail. The trolleys gather at the backreach;
// at full travel the festoons are pulled shallower by their fixed length.
// This system follows the carriage and never feeds back to gameplay.
function festoons(parent){
  const loops=15, steps=10, depth=-5.17, top=31.51;
  const rail=new Fabric();
  rail.box(0x586164,15.07,31.84,depth,72.12,.105,.206);
  rail.box(0x36424a,15.07,31.71,depth,72.12,.2,.065);
  rail.box(0x999f9b,15.07,31.6,depth,72.12,.08,.206);
  for(let x=-20;x<=50;x+=3.5)rail.box(0x68767a,x,31.96,depth+.17,.094,.32,.49);
  rail.put(parent);
  const cable=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5,1,true),
    new T.MeshStandardMaterial({color:0x292f34,metalness:.31,roughness:.56}),loops*steps);
  const carts=new T.InstancedMesh(new T.BoxGeometry(.187,.24,.37),
    new T.MeshStandardMaterial({color:0xd8963c}),loops+1);
  for(const m of [cable,carts]){
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.boundingSphere=new T.Sphere(new T.Vector3(15,31,depth),37);
    parent.add(m);
  }
  const tmp=new T.Object3D(), holder=new T.Matrix4();
  const path=Array.from({length:steps+1},(_,i)=>{
    const q=i*Math.PI/steps;
    return [(1-Math.cos(q))/2,Math.sin(q)];
  });
  // Tabulate an approximately inextensible cable with elliptical returns.
  const sag=Array.from({length:101},(_,j)=>{
    const width=j*.05;
    let lo=0,hi=3;
    for(let k=0;k<12;k++){
      const drop=(lo+hi)*.5;
      let length=0;
      for(let i=1;i<=steps;i++)
        length+=Math.hypot(width*(path[i][0]-path[i-1][0]),drop*(path[i][1]-path[i-1][1]));
      if(length>5.52)hi=drop;else lo=drop;
    }
    return lo;
  });
  let previous;
  return function update(x){
    if(x===previous)return;
    previous=x;
    const pitch=(51-x)/loops,j=pitch*20,k=Math.floor(j);
    const drop=T.MathUtils.lerp(sag[k],sag[k+1],j-k);
    for(let i=0;i<=loops;i++){
      const u=x+pitch*i;
      carts.setMatrixAt(i,holder.makeTranslation(u,top,depth));
      if(i===loops)break;
      let prev=[u,top,depth];
      for(let v=1;v<=steps;v++){
        const p=[u+pitch*path[v][0],top-drop*path[v][1],depth];
        span(tmp,prev,p,.045,.076);tmp.scale.y+=.02;
        tmp.updateMatrix();cable.setMatrixAt(i*steps+v-1,tmp.matrix);
        prev=p;
      }
    }
    for(const m of [cable,carts])m.instanceMatrix.needsUpdate=true;
  };
}

export function machines(slice,full,sim){
  const structure=gantry(slice,full);
  const trolley=group(slice),spreader=group(slice),outer=group(trolley);
  carriage().put(trolley,enamel);suspension().put(outer,enamel);glazing(outer);
  headblock().put(spreader);
  const fins=[],locks=[],arm=flipper().geometry();
  const amber=new T.MeshBasicMaterial({color:0xffb12e,toneMapped:false});
  const stateLamp=new T.MeshBasicMaterial({color:0xff4532,toneMapped:false});
  const armMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.62});
  const lamps=new Fabric();
  const lockGeo=new T.BoxGeometry(.105,.051,.185);
  for(const d of [-1,1]){
    for(const s of [-1,1]){
      const x=s*1.18,z=d*5.66;
      const g=group(spreader,x,.012,z);
      if(s<0)g.rotation.y=Math.PI;
      const f=mesh(g,arm,armMat);fins.push(f);
      const lock=mesh(spreader,lockGeo,0x383e46,s*1.086,-.404,d*5.92);locks.push(lock);
      lamps.box(0xffffff,s*.681,.35,d*5.94,.264,.084,.215);
      lamps.box(0xffffff,s*1.062,.031,d*6.17,.123,.106,.033);
    }
  }
  lamps.put(spreader,stateLamp).castShadow=false;
  const service=new Fabric();
  for(const d of [-1,1])for(const s of [-1,1])service.box(0xffffff,s*1.71,30.935,1.56*d,.272,.041,.362);
  service.put(trolley,amber).castShadow=false;
  const plate=paint(384,112,(c,w,h)=>{
    c.fillStyle='#242d31';c.fillRect(0,0,w,h);
    c.fillStyle='#fff5cd';c.textAlign='center';c.font='900 67px Arial,sans-serif';c.fillText('CRANE 58',w*.5,81,358);
  });
  label(spreader,plate,0,.021,6.185,.771,.22);
  const rig=cableSet(slice),feed=festoons(structure.portal);
  let fold=1,twist=0;
  return {
    outer,
    frame(cab,monitor){
      // The alignment feed is a transverse slice. Preserve sight of the
      // carriage, hoist, load and receiving surface at every trolley height.
      outer.visible=!cab&&!monitor;
      structure.front.visible=!cab;
      structure.portal.visible=!monitor;
    },
    update(t,time,dt){
      const r=sim.state;
      trolley.position.x=r.xt;
      hang(spreader,t,0);
      const near=t.aligned&&Math.abs(t.dz)<2.6;
      const u=dt>0?1-Math.exp(-Math.min(.2,dt)*13):1;
      fold+=((near&&!t.o?0:1)-fold)*u;
      twist+=((t.o?1:0)-twist)*u;
      if(t.animation)({fold,twist}=t.animation);
      for(const f of fins)f.rotation.z=fold*1.82;
      for(const m of locks)m.rotation.y=twist*Math.PI/2;
      stateLamp.color.setHex(t.ready?0x6bff9d:t.o?0x43ddfa:0xff5b2d);
      rig(r,spreader,t,time);feed(r.xt);
    }
  };
}
