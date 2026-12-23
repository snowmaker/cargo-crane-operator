// Small geometry compiler for the steelwork. Surfaces share buffers per
// assembly, keeping the draw count independent of the number of bolts.
import {T,mesh,rng} from './kit.js';
import {resources} from './resources.js';
const TAU=Math.PI*2, col=new T.Color(), cache=new Map();
export const colorOf=c=>{
  if(Array.isArray(c))return c;
  let a=cache.get(c);
  if(!a){a=col.set(c).toArray();cache.set(c,a)}
  return a;
};
export const tint=(c,k)=>colorOf(c).map(v=>v*k);
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mult=(v,k)=>[v[0]*k,v[1]*k,v[2]*k];
const unit=v=>mult(v,1/(Math.hypot(...v)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const axis=(y,up)=>unit(cross(y,up||(Math.abs(y[2])>.98?[1,0,0]:[0,0,1])));
const ids=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]];
const norms=[[0,0,1],[0,0,-1],[-1,0,0],[1,0,0],[0,1,0],[0,-1,0]];
const std=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.13});
export function bakedLight(material){
  const hook=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
    hook.call(this,shader,renderer);
    shader.vertexShader='attribute vec3 bounce; varying vec3 vBounce;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBounce=bounce;');
    shader.fragmentShader='varying vec3 vBounce;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.indirectDiffuse *= vBounce;
      reflectedLight.indirectSpecular *= vBounce;
      reflectedLight.directDiffuse *= mix(vec3(1.0), vBounce, 0.31);
    `);
  };
  return material;
}
// Steelwork keeps its crisp geometry at long range. At close range a
// filtered wear map catches the light on edges and breaks up large panels.
function weatherSteel(m){
  const random=rng(23474),bytes=new Uint8Array(256*256);
  for(let i=0;i<bytes.length;i++)bytes[i]=random()*256;
  const noise=new T.DataTexture(bytes,256,256,T.RedFormat);
  noise.generateMipmaps=true;noise.needsUpdate=true;
  noise.wrapS=noise.wrapT=T.RepeatWrapping;
  noise.minFilter=T.LinearMipMapLinearFilter;noise.magFilter=T.LinearFilter;
  const before=m.onBeforeCompile;
  m.customProgramCacheKey=()=>'powder-coated-5';
  m.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer);
    shader.uniforms.uScuff={value:noise};
    const vary='varying vec2 vRim;varying vec3 vObject;\n';
    shader.vertexShader=vary+'attribute vec2 rim;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vRim=rim; vObject=position;');
    shader.fragmentShader=vary+'uniform sampler2D uScuff;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 st=vec2(vObject.x+.54*vObject.z+.15*vObject.y,vObject.y+.44*vObject.z-.16*vObject.x);
      float grain=texture2D(uScuff,st*.177).r;
      float rust=texture2D(uScuff,st*.017).r;

      vec2 e=min(vRim,1.-vRim);
      vec2 px=max(fwidth(vRim),vec2(.00005));
      float rimLight=(1.-smoothstep(.0,1.52,min(e.x/px.x,e.y/px.y)))*(1.-smoothstep(.13,.66,max(px.x,px.y)));
      diffuseColor.rgb*=.89+.107*grain+.107*rust;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.103,.059,.036),smoothstep(.69,.969,grain*.52+rust*.48)*.473);
      diffuseColor.rgb+=vec3(.86,.73,.51)*rimLight*(.12+.21*grain)*(.12+min(.58,diffuseColor.r));
    `);
  };
}
weatherSteel(bakedLight(std));
export const unlit=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
export const recorded=new Map();
export class Fabric {
  constructor(name=''){
    this.name=name;
    this.faces=[];this.p=[];this.n=[];this.c=[];this.i=[];
  }
  get vertices(){return this.p.length/3}
  vertex(pos,n,rgb){this.p.push(...pos);this.n.push(...n);this.c.push(...rgb)}
  tri(c,a,b,d,n){
    const k=this.vertices, rgb=colorOf(c);
    n??=unit(cross(minus(b,a),minus(d,a)));
    this.vertex(a,n,rgb);this.vertex(b,n,rgb);this.vertex(d,n,rgb);this.i.push(k,k+1,k+2);
  }
  face(c,a,b,d,e,n){
    this.faces.push(this.vertices);
    const k=this.vertices, rgb=colorOf(c);
    n??=unit(cross(minus(b,a),minus(d,a)));
    this.vertex(a,n,rgb);this.vertex(b,n,rgb);this.vertex(d,n,rgb);this.vertex(e,n,rgb);
    this.i.push(k,k+1,k+2,k,k+2,k+3);
  }
  solid(c,p,aligned=false){
    for(let j=0;j<6;j++){
      const [a,b,d,e]=ids[j];
      this.face(c,p[a],p[b],p[d],p[e],aligned?norms[j]:undefined);
    }
  }
  box(c,x,y,z,w,h,d){
    const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,f=z+d*.5,s=z-d*.5;
    this.solid(c,[[l,b,f],[r,b,f],[r,t,f],[l,t,f],[l,b,s],[r,b,s],[r,t,s],[l,t,s]],true);
  }
  // Horizontal rectangular sections, including tapered or offset supports.
  post(c,a,b,w,d,wt=w,dt=d){
    const [x,y,z]=a,[u,v,s]=b;
    this.solid(c,[[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[u+wt/2,v,s+dt/2],[u-wt/2,v,s+dt/2],
                  [x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[u+wt/2,v,s-dt/2],[u-wt/2,v,s-dt/2]]);
  }
  beam(c,a,b,w,d=w,up){
    const y=unit(minus(b,a)),x=axis(y,up),z=cross(x,y);
    const hw=mult(x,w*.5),hd=mult(z,d*.5),p=plus(hw,hd),m=minus(hw,hd);
    this.solid(c,[minus(a,m),plus(a,p),plus(b,p),minus(b,m),minus(a,p),plus(a,m),plus(b,m),minus(b,p)]);
  }
  rod(c,a,b,r,sides=8,top=r,caps=true){
    const y=unit(minus(b,a)),x=axis(y),z=cross(x,y);
    const slope=(r-top)/Math.max(1e-6,Math.hypot(...minus(b,a))),rgb=colorOf(c);
    const k=this.vertices;
    for(let j=0;j<sides;j++){
      const q=TAU*j/sides,dir=plus(mult(x,Math.cos(q)),mult(z,Math.sin(q)));
      const n=slope?unit(plus(dir,mult(y,slope))):dir;
      this.vertex(plus(a,mult(dir,r)),n,rgb);this.vertex(plus(b,mult(dir,top)),n,rgb);
      const u=k+2*j,v=k+2*((j+1)%sides);
      this.i.push(u,u+1,v+1,u,v+1,v);
    }
    if(caps){
      const base=this.vertices,neg=mult(y,-1);
      for(let j=0;j<2*sides;j++){
        const i=(k+j)*3;this.vertex([this.p[i],this.p[i+1],this.p[i+2]],j%2?y:neg,rgb);
      }
      for(let j=1;j<sides-1;j++){
        const u=base+j*2;this.i.push(base,u,u+2,base+1,u+3,u+1);
      }
    }
  }
  pipe(c,points,r,sides=6){
    for(let i=1;i<points.length;i++)this.rod(c,points[i-1],points[i],r,sides,r,false);
  }
  rail(c,a,b,h=.92,r=.028,pitch=1.65){
    const diff=minus(b,a),count=Math.ceil(Math.hypot(...diff)/pitch);
    if(!count)return;
    for(let j=0;j<=count;j++){
      const p=plus(a,mult(diff,j/count));this.beam(c,p,plus(p,[0,h,0]),2*r);
    }
    for(const j of [.51,1]){
      const dy=[0,h*j,0];this.beam(c,plus(a,dy),plus(b,dy),r*2.1);
    }
  }
  geometry(){
    const g=new T.BufferGeometry();
    g.name=this.name;
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    g.setIndex(this.i);
    const rim=new Uint8Array(this.vertices*2);rim.fill(128);
    const edge=[0,0,255,0,255,255,0,255];
    for(let k of this.faces)rim.set(edge,k*2);
    g.setAttribute('rim',new T.Uint8BufferAttribute(rim,2,true));
    if(this.name&&typeof window==='undefined')recorded.set(this.name,g);
    const data=resources.bakes[this.name];
    let indirect=new Uint8Array(3*this.vertices);
    if(data&&data.n===this.vertices&&typeof window!=='undefined'){
      const a=atob(data.blob);
      for(let i=0;i<indirect.length;i++)indirect[i]=a.charCodeAt(i);
    }else indirect.fill(255);
    g.setAttribute('bounce',new T.Uint8BufferAttribute(indirect,3,true));
    g.computeBoundingSphere();
    return g;
  }
  put(parent,m=std){
    const o=mesh(parent,this.geometry(),m);
    o.castShadow=m!==unlit;o.receiveShadow=true;return o;
  }
}

export function instances(parent,geometry,transforms,material=std){
  const m=new T.InstancedMesh(geometry,material,transforms.length);
  transforms.forEach((t,i)=>m.setMatrixAt(i,t));parent.add(m);m.receiveShadow=true;m.castShadow=true;return m;
}
// A dedicated caster shares its index buffer only with other casters.
// Keep the profile for the light while the camera draws the detailed mesh.
export function shadowHull(obj){
  const g=obj.geometry;
  obj.castShadow=true;obj.receiveShadow=false;
  g.setDrawRange(0,0);
  obj.onBeforeShadow=()=>g.setDrawRange(0,g.index.count);
  obj.onAfterShadow=()=>g.setDrawRange(0,0);
}
export function label(parent,texture,x,y,z,w,h,ry=0,rx=0,light=false){
  const material=light?new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false})
    :new T.MeshStandardMaterial({map:texture,roughness:.78,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const m=mesh(parent,new T.PlaneGeometry(w,h),material,x,y,z);
  m.rotation.order='YXZ';m.rotation.set(rx,ry,0);return m;
}
export function paint(w,h,fn){
  const surface=document.createElement('canvas');surface.width=w;surface.height=h;
  const c=surface.getContext('2d');
  fn(c,w,h);
  const t=new T.CanvasTexture(surface);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
