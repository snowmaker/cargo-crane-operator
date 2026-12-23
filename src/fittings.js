// Cab fittings, in metres relative to the operator's eye. Rounded edges have
// geometry so that grazing sunlight and the bay fill can pick them out.
import {T,mesh,group,rng} from './kit.js';
import {paint} from './fabric.js';

export const coating=(color,roughness=.48,metalness=.19,opts={})=>
  new T.MeshStandardMaterial({color,roughness,metalness,...opts});
const rubber=coating(0x191b1c,.63,.026),vinyl=coating(0x292927,.412,.089);
const graphite=coating(0x303030,.32,.56),bakelite=coating(0x292725,.34,.18);
const copper=coating(0x916433,.43,.5);
const scarlet=coating(0xd3341a,.32,.11),pushTop=coating(0xf87121,.26,.04);
const materialCache=new Map();
function stock(c){
  if(c.isMaterial)return c;
  if(!materialCache.has(c))materialCache.set(c,coating(c));
  return materialCache.get(c);
}
export function setSurface(m){
  m.castShadow=m.receiveShadow=true;
  return m;
}
export function rounded(root,color,x,y,z,w,h,d,r=.006,n=2){
  const g=new T.BoxGeometry(1,1,1,n*2+1,n*2+1,n*2+1),p=g.attributes.position,normal=g.attributes.normal;
  const v=new T.Vector3(),u=new T.Vector3(),q=new T.Vector3();
  r=Math.min(r,w*.5,h*.5,d*.5);
  for(let k=0;k<p.count;k++){
    v.fromBufferAttribute(p,k);
    const at=(v,len)=>Math.sign(v)*(len*.5-r)+Math.sign(v)*Math.max(0,(Math.abs(v)*(n*2+1)-.5)/n)*r;
    q.set(at(v.x,w),at(v.y,h),at(v.z,d));
    u.set(Math.sign(v.x)*(w*.5-r),Math.sign(v.y)*(h*.5-r),Math.sign(v.z)*(d*.5-r));
    v.subVectors(q,u).normalize();u.addScaledVector(v,r);
    p.setXYZ(k,u.x,u.y,u.z);normal.setXYZ(k,v.x,v.y,v.z);
  }
  return setSurface(mesh(root,g,stock(color),x,y,z));
}
export function turn(root,color,x,y,z,profile,n=32){
  const pts=profile.map(([r,h])=>new T.Vector2(r,h));
  return setSurface(mesh(root,new T.LatheGeometry(pts,n),stock(color),x,y,z));
}
export function button(root,color,x,y,z,r,h,n=24){
  return setSurface(mesh(root,new T.CylinderGeometry(r,r,h,n),stock(color),x,y,z));
}
export function fastener(root,x,y,z,r=.007,forward=true){
  const g=group(root,x,y,z);if(forward)g.rotation.x=Math.PI*.5;
  turn(g,graphite,0,0,0,[[0,0],[r*1.28,0],[r*1.28,r*.26],[r*1.2,r*.31],[0,r*.31]],16);
  const nut=button(g,0x88735e,0,r*.55,0,r,r*.64,6);nut.rotation.y=.32;
  const slit=rounded(g,0x1a1b19,0,r*.9,0,r*1.42,r*.09,r*.21,r*.04,1);
  slit.rotation.y=(x+y+z)*164;
  return g;
}
function grip(root,side){
  // From a round neck to a flattened palm rest. The crown slopes toward
  // the operator and carries a recessed thumb switch.
  const rings=[
    [.01,.052,.055,0,.007,0,1],[.038,.061,.062,0,0,0,1],[.052,.061,.063,0,0,0,1],
    [.061,.057,.06,.001,0,0,1],[.071,.056,.06,.002,0,0,1],[.086,.052,.054,.006,0,0,.93],
    [.119,.043,.048,.011,0,0,.92],[.163,.039,.044,.018,-.002,0,.89],
    [.2,.041,.048,.022,-.004,.048,.86],[.22,.046,.054,.026,-.005,.092,.82],
    [.241,.054,.067,.033,-.006,.149,.75],[.262,.062,.076,.039,-.007,.261,.68],
    [.278,.065,.08,.042,-.007,.36,.65],[.288,.065,.081,.044,-.009,.39,.64],
    [.298,.061,.078,.045,-.009,.415,.64],[.303,.056,.071,.045,-.009,.43,.64],
    [.306,.049,.065,.045,-.009,.43,.64],[.307,.035,.049,.045,-.009,.43,.64],
    [.307,.006,.006,.045,-.009,.43,.64],[.307,0,0,.045,-.009,.43,.64]
  ];
  const p=[],i=[],N=32;
  for(const [j,[h,rx,rz,lean,z0,slope,power]] of rings.entries()){
    for(let k=0;k<N;k++){
      const a=k*2*Math.PI/N,sq=q=>Math.sign(q)*Math.abs(q)**power;
      const x=rx*sq(Math.cos(a)),z=rz*sq(Math.sin(a));
      p.push(x-side*lean,h-z*slope+.069*side*x,z+z0);
      if(j===rings.length-1)continue;
      const u=j*N+k,v=j*N+(k+1)%N;
      i.push(u,u+N,v+N,u,v+N,v);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();
  setSurface(mesh(root,g,bakelite));
  const socket=group(root,-side*.055,.308,-.012);
  socket.rotation.set(.407,0,.064*side);
  rounded(socket,rubber,0,.001,0,.064,.016,.079,.007);
  turn(socket,graphite,0,.004,0,[[0,0],[.027,0],[.026,.008],[.022,.011],[0,.011]]);
  turn(socket,scarlet,0,.008,0,[[0,0],[.021,0],[.021,.013],[.019,.017],[.015,.018],[0,.018]]);
  button(socket,pushTop,0,.026,0,.0155,.0021);
  return socket;
}
function indexPlate(base,side){
  const plate=paint(512,512,(c,w,h)=>{
    const r=rng(788);
    c.translate(w*.5,h*.5);
    c.fillStyle='#242827';c.beginPath();c.arc(0,0,251,0,Math.PI*2);c.fill();
    c.lineWidth=4;c.strokeStyle='#69523a';c.stroke();
    c.rotate(side<0?0:Math.PI*.5);
    for(let k=0;k<2;k++){
      c.rotate(Math.PI);
      c.strokeStyle='#8e8872';c.lineWidth=3;
      c.beginPath();c.arc(0,0,215,-2.37,-.77);c.stroke();
      for(let i=-6;i<=6;i++){
        c.save();c.rotate(i*.132);
        const wide=i%3===0;
        c.fillStyle=i===0?'#f6af34':'#dad2b8';
        const l=wide?22:13;
        c.fillRect(wide?-6:-2,-215-l,wide?12:4,l);c.restore();
      }
    }
    for(let j=0;j<2500;j++){
      c.fillStyle=r()>.28?'#170e0a45':'#ffe4bb47';
      c.fillRect(w*(r()-.5),h*(r()-.5),r()*2,r()*1.5);
    }
  });
  const face=mesh(base,new T.PlaneGeometry(.274,.274),coating(0xffffff,.58,.21,{map:plate,alphaTest:.46}),0,.0011,0);
  face.rotation.x=-Math.PI*.5;
  face.receiveShadow=true;
  turn(base,copper,0,.0002,0,[[.133,.0004],[.136,.0005],[.136,.0027],[.134,.0029],[.133,.001]],56);
}
export function joystick(root,side){
  const base=group(root);
  rounded(base,0x202627,0,-.139,.013,.292,.198,.529,.051,3);
  rounded(base,graphite,0,-.071,.019,.318,.094,.525,.03,3);
  rounded(base,vinyl,0,-.045,.019,.32,.09,.527,.028,4);
  indexPlate(base,side);
  // The rubber gaiter has alternating lips and grooves.
  const profile=[[0,0],[.105,.002],[.106,.004],[.104,.01],[.101,.013],[.091,.013]];
  for(let k=0;k<4;k++){
    const h=.013+k*.017,r=.093-k*.0091;
    profile.push([r-.009,h],[r,h+.006],[r,h+.011],[r-.002,h+.013],[r-.012,h+.016]);
  }
  profile.push([.052,.083],[0,.083]);
  turn(base,rubber,0,0,0,profile,40);
  turn(base,graphite,0,0,0,[[.108,.001],[.112,.002],[.112,.006],[.11,.009],[.1,.009]],48);
  const pivot=group(base,0,.021,0),switchCap=grip(pivot,side);
  for(let d of [-1,1])fastener(base,d*.117,0,-.166,.0075,false);
  return {base,pivot,switchCap};
}
function coffeeSurface(g){
  const liquid=coating(0x331d0e,.21,.057);
  // The inner lip catches the sky first. A strip of window reflected in
  // the surface travels with its normal as the trolley starts and brakes.
  liquid.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 levelPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n levelPos=position.xz/.064;');
    shader.fragmentShader='varying vec2 levelPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float radial=length(levelPos);
      vec3 refl=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float edge=smoothstep(.86,1.03,radial);
      float horizon=refl.y-refl.x*.21;
      float windowBand=smoothstep(.646,.672,horizon)*(1.-smoothstep(.687,.703,horizon));
      float cloud=windowBand*.38+smoothstep(.627,.756,horizon)*.71;
      float pane=1.-smoothstep(.037,.058,abs(refl.x+.254));
      outgoingLight+=mix(vec3(.034,.014,.002),vec3(.111,.141,.14),pane)*cloud;
      outgoingLight+=edge*vec3(.154,.073,.026)*(.6+.4*cos(4.*levelPos.x-5.*levelPos.y));
      #include <opaque_fragment>
    `);
  };
  const surface=turn(g,liquid,0,.129,0,
    [[.067,.006],[.0645,.004],[.063,.0018],[.061,.0008],[.049,.0005],[.031,.0005],[0,.0005]],56);
  surface.castShadow=false;
  let previous=0,tilt=0,rate=0;
  return function settle(speed,dt,animation){
    const accel=dt>0?T.MathUtils.clamp((speed-previous)/dt,-1.5,1.5):0;
    previous=speed;
    if(dt>.25||dt===0){tilt=rate=0}
    let remain=Math.min(dt,.09);
    while(remain>0){
      const h=Math.min(1/120,remain);
      rate+=h*(-249*tilt-5.25*rate-10.3*accel);
      tilt+=h*rate;remain-=h;
    }
    surface.rotation.z=T.MathUtils.clamp(animation?.tilt??tilt,-.107,.107);
    surface.rotation.x=-.7*surface.rotation.z;
  };
}
// The operator's grease-pencil drawing belongs to the cup. Its curved
// transfer stays attached to the porcelain in both interior and exterior shots.
function dinosaur(g){
  const logo=paint(384,320,(c,w,h)=>{
    const r=rng(8302);
    c.save();c.translate(51,15);c.rotate(.05);c.scale(1.25,1.24);
    c.lineCap='round';c.lineJoin='round';
    function scratch(path){
      const p=new Path2D(path);
      for(let j=0;j<4;j++){
        c.save();c.translate(r()*1.73-1,r()*1.67-.9);
        c.strokeStyle=j===0?'#6650308c':'#1c3935e0';
        c.lineWidth=(j===0?9.5:6.2)+r()*1.13;c.stroke(p);c.restore();
      }
    }
    c.globalAlpha=.94;
    scratch('M-7 197 Q28 219 61 151 L86 74 Q96 33 117 26 L139 12 L161 16 Q196 3 205 17 Q209 27 199 33 L187 30 L184 37 L180 33 L175 38 L168 34 L158 40 L144 40 Q158 54 191 50 Q205 56 187 63 L142 66 L130 101 L147 109 L159 94 L174 98 L181 110 L168 104 L168 111 L159 103 L146 123 L132 119 Q126 162 106 176 L101 217 Q118 217 120 225 L96 226 L87 197 L83 188 L69 219 Q83 222 84 228 L56 228 L52 216 L58 186 Q28 227 -7 197 Z');
    scratch('M 131 65 L145 66 M153 44 L159 39 M156 48 L163 43 L167 48 L171 44 L176 49 L183 46 L188 49 M134 29 Q137 20 145 24 Q151 29 144 33 Q137 34 134 29 M141 26 L142 31 M197 21 l3 1 M87 113 l18 6 l13 -13 l15 6 M56 183 Q93 132 104 170 L85 190');
    scratch('M208 117 l-6 117 M197 136 l35 -2 M195 170 l29 0 M196 202 l36 -3 M217 109 l1 35 m8 -30 l-2 30 m10 -27 l-3 27 m11 -25 l-2 23 M211 143 l37 -24');
    c.restore();
  });
  const ink=coating(0xffffff,.43,.04,{map:logo,transparent:true,depthWrite:false});
  const band=new T.CylinderGeometry(.0715,.06474,.092,28,1,true,-.327,1.57);
  const decal=mesh(g,band,ink,0,.079,0);decal.receiveShadow=true;
  decal.name='Grease pencil on porcelain';
}
export function coffee(root){
  const g=group(root);
  const porcelain=coating(0xc39b64,.31,.025,{flatShading:true});
  const glaze=coating(0xf4d798,.24,.03);
  turn(g,graphite,0,0,0,[[0,0],[.092,0],[.094,.007],[.094,.013],[.09,.016],[.08,.016],[.077,.006],[0,.006]]);
  turn(g,porcelain,0,.009,0,[[0,0],[.056,0],[.059,.004],[.063,.012],[.072,.137],[.073,.148],[.071,.152],[.066,.151],[.065,.141],[.058,.015],[0,.013]],28);
  turn(g,glaze,0,.157,0,[[.073,-.003],[.073,.001],[.072,.004],[.069,.005],[.066,.004],[.065,.001],[.065,-.003]],40);
  const rim=coating(0x38504a,.33,.07);
  turn(g,rim,0,.009,0,[[.07152,.122],[.07189,.127],[.07186,.1274]],28);
  turn(g,rim,0,.009,0,[[.07212,.132],[.07236,.134]],28);
  dinosaur(g);
  const settle=coffeeSurface(g);
  const handle=new T.CatmullRomCurve3([[.062,.129],[.103,.125],[.117,.099],[.112,.062],[.098,.049],[.061,.046]].map(([x,y])=>new T.Vector3(x,y,.002)));
  setSurface(mesh(g,new T.TubeGeometry(handle,24,.0113,9,false),glaze));
  g.rotation.y=-.13;
  return {cup:g,settle};
}
export function surfaceFinish(){
  if(rubber.bumpMap)return;
  const n=128,a=new Uint8Array(n*n),r=rng(541);
  for(let i=0;i<a.length;i++)a[i]=r()*255;
  const map=new T.DataTexture(a,n,n,T.RedFormat);map.wrapT=map.wrapS=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
  for(let material of [vinyl,graphite,rubber]){
    material.bumpMap=map;material.bumpScale=.075;
  }
}

// Each joint is one rigid assembly. Keep pivots independent, but send
// their fixed pieces to WebGL together. Paint colour, specular response,
// bump UVs and the full geometry survive the merge, including in depth.
export function packFittings(roots){
  const boundaries=new Set(roots);
  const p=new T.Vector3(),n=new T.Vector3(),normals=new T.Matrix3(),matrix=new T.Matrix4();
  const materials=new Map();
  for(const root of roots){
    root.updateWorldMatrix(true,true);
    const relative=new T.Matrix4().copy(root.matrixWorld).invert();
    const sets=new Map();
    function collect(o){
      if(boundaries.has(o))return;
      const mat=o.material;
      if(o.isMesh&&o.castShadow&&mat.isMeshStandardMaterial&&!mat.map&&!mat.transparent&&
        !mat.vertexColors&&!mat.flatShading&&!mat.emissive.getHex()){
        if(!sets.has(mat.bumpMap))sets.set(mat.bumpMap,[]);
        sets.get(mat.bumpMap).push(o);
      }
      o.children.forEach(collect);
    }
    root.children.forEach(collect);
    for(const [bumpMap,objects] of sets){
      if(objects.length<2)continue;
      const positions=[],norm=[],rgb=[],indices=[],uv=[],finish=[];
      for(const o of objects){
        const mat=o.material,g=o.geometry,a=g.attributes;
        const first=positions.length/3;
        matrix.multiplyMatrices(relative,o.matrixWorld);
        normals.getNormalMatrix(matrix);
        for(let i=0;i<a.position.count;i++){
          p.fromBufferAttribute(a.position,i).applyMatrix4(matrix);
          n.fromBufferAttribute(a.normal,i).applyNormalMatrix(normals);
          positions.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);
          rgb.push(mat.color.r,mat.color.g,mat.color.b);finish.push(mat.roughness,mat.metalness);
          if(bumpMap)uv.push(a.uv.getX(i),a.uv.getY(i));
        }
        if(g.index)for(const idx of g.index.array)indices.push(first+idx);
        else for(let i=0;i<a.position.count;i++)indices.push(first+i);
        o.removeFromParent();
      }
      const g=new T.BufferGeometry();g.name='cab-fittings';
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setAttribute('finish',new T.Float32BufferAttribute(finish,2));
      if(bumpMap)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(indices);
      if(!materials.has(bumpMap)){
        const m=new T.MeshStandardMaterial({vertexColors:true,bumpMap,bumpScale:objects[0].material.bumpScale});
        m.onBeforeCompile=shader=>{
          shader.vertexShader='attribute vec2 finish; varying vec2 vFinish;\n'+shader.vertexShader
            .replace('#include <begin_vertex>','#include <begin_vertex>\n vFinish=finish;');
          shader.fragmentShader='varying vec2 vFinish;\n'+shader.fragmentShader
            .replace('#include <roughnessmap_fragment>','float roughnessFactor=vFinish.x;')
            .replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.y;');
        };
        materials.set(bumpMap,m);
      }
      setSurface(mesh(root,g,materials.get(bumpMap)));
    }
  }
}
