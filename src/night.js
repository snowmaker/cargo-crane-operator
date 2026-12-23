// The night watch. A single 3D irradiance texture lights the cranes,
// painted steel, cargo and concrete. Each stationary lamp contributes one
// soft footprint at each height. The moving head has its own live spot.
import {T,group,mesh} from './kit.js';
import {Fabric} from './fabric.js';
import {masts,otherCranes} from './layout.js';
import {bankAt,mistBanks} from './mist.js';

const sodium=0xffa043,halogen=0xffbb65,led=0x91ccff;
export function lights(){
  const list=[];
  function lamp(c,x,y,z,tx,ty,tz,r,power=1,haze=1,core=.39){
    list.push({c,x,y,z,tx,ty,tz,r,power,haze,core});
  }
  for(let [z,x] of masts){
    for(const s of [-1,1])lamp(s===1?halogen:sodium,x+s,27.75,z,x+s*14,2.7,z,16.4,1.11,1.36,.73);
  }
  for(const z of [0,...otherCranes]){
    for(const s of [-1,1]){
      const on=z+s*4.29,mid=z+s*6.23;
      lamp(led,30.3,31.52,on,28.1,3,mid,9.6,1.04,.95);
      lamp(halogen,16.65,31.53,on,19.6,3,mid,9.9,1.32,1.10);
      if(!z||z===-99){
        for(const x of [-18.4,-8,5]){
          lamp(x===5?halogen:x===-8?sodium:led,x,31.41,z+s*4.03,
            x+1.6,x<-14?.07:5.7,mid,x<-14?10.7:8.1,x===-8?1.84:1.14,1.19,.486);
        }
      }
      const y=z+(s>0?18.8:-13.4);
      lamp(sodium,17.72,11.78,y,20,3,y,4.69,.84,.56,.27);
      lamp(led,32.48,11.78,y,30,3,y,4.69,.63,.42,.26);
    }
  }
  // Sodium working lamps along the lashing bridges. The lights face
  // outboard and never project hardware into the lifting aperture.
  for(let j=-4;j<=6;j++){
    const z=(j-.5)*13.4;
    for(let s of [-1,1]){
      const x=s*11.5,y=j===1?10.78:14.08;
      lamp(halogen,x,y,z,s*11.8,4.71,z,4.63,1.04,.58,.325);
    }
  }
  for(let s of [-1,1]){
    lamp(halogen,s*10.36,29.94,-74.2,s*6,8,-61.23,12.3,1.75,1.47,.59);
    lamp(led,s*10.36,29.64,-82,s*9,5.5,-99.96,10.4,1.22,1.03);
    lamp(sodium,s*7.45,12.4,98,s*3.7,5.64,108,7.4,1.5,1,.34);
  }
  return list;
}
const nx=150,nz=448,ny=14;
export function bakeFloods(emitters){
  // Trilinear filtering gives a continuous wash even for travelling cargo.
  const data=new Uint8Array(nx*nz*ny*4);
  for(const {c,x,y,z,tx,ty,tz,r,power} of emitters){
    const rgb=new T.Color(c).toArray();
    for(let k=0;k<ny;k++){
      const Y=(k+.5)*3;
      if(Y>y+5.5)continue;
      const t=Math.min(1.27,Math.max(0,(y-Y)/(y-ty)));
      const cx=x+(tx-x)*t+25.5,cz=z+(tz-z)*t+223.5;
      const cone=r*t+1.44,w=cone*1.51;
      const gain=55*power*(.47+.86/(.45+t))*Math.max(0,Math.min(1,(y-Y+5.5)/5.5));
      for(let j=Math.max(0,Math.floor(cz-w));j<=Math.min(nz-1,cz+w);j++){
        const dv=(j-cz)/cone;
        for(let i=Math.max(0,Math.floor(cx-w));i<=Math.min(nx-1,cx+w);i++){
          const du=(i-cx)/cone,d=du*du+dv*dv;
          if(d>2.25)continue;
          const a=gain*(Math.exp(-2.33*d)*.64+.36*(1-T.MathUtils.smoothstep(d,.17,1.3)));
          const idx=4*((k*nz+j)*nx+i);
          for(let m=0;m<3;m++)data[idx+m]=Math.min(255,data[idx+m]+Math.round(a*rgb[m]));
        }
      }
    }
  }
  const tex=new T.Data3DTexture(data,nx,nz,ny);
  tex.format=T.RGBAFormat;tex.magFilter=tex.minFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

function reflectors(objects,states){
  const seen=new Set();
  objects.traverse(o=>{
    const m=o.material;
    if(!m?.isMeshStandardMaterial||seen.has(m))return;
    seen.add(m);
    const before=m.onBeforeCompile,cache=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>cache+'-berth-lights';
    m.onBeforeCompile=function(shader,...args){
      before.call(this,shader,...args);
      if(shader.uniforms.uFlood)return;
      Object.assign(shader.uniforms,states);
      const frag='varying vec3 vBerth;\n';
      shader.vertexShader=frag+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec4 floorPos=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          floorPos=instanceMatrix*floorPos;
        #endif
        vBerth=(modelMatrix*floorPos).xyz;
      `);
      shader.fragmentShader=frag+'uniform highp sampler3D uFlood;uniform float uWorkLight;\n'+
        shader.fragmentShader.replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          if(uWorkLight>0.){
            vec3 uv=(vBerth.xzy+vec3(26.,224.,0.))/vec3(150.,448.,42.);
            vec3 glow=texture(uFlood,uv).rgb*uWorkLight;
            vec3 n=inverseTransformDirection(normal,viewMatrix);
            float lit=.49+.8*max(0.,n.y)-.31*max(0.,-n.y);
            float glint=pow(max(0.,1.-abs(dot(normal,geometryViewDir))),3.);
            reflectedLight.indirectDiffuse+=glow*lit*(diffuseColor.rgb*1.9+.013);
            reflectedLight.directSpecular+=glow*(.007+glint*.113);
          }
        `);
    };
  });
}


function housings(parent,emitters){
  const f=new Fabric(),lit=new Fabric();
  for(const {x,y,z,c,core:a} of emitters){
    f.box(0x382c25,x,y+.18,z,a*1.39,.264,a*1.44);
    lit.box(c,x,y+.016,z,a*1.26,.096,a*1.34);
    if(Math.abs(Math.abs(x)-11.5)<.01){
      f.post(0x726c60,[x,5.26,z],[x,y+.3,z],.149,.149,.112,.112);
      f.box(0x865b21,x,y+.353,z,.167,.09,.148);
    }
    if(z===98)f.box(0x88786f,x,9.03,z,.159,7.17,.185);
    if(y>31)f.box(0x8a8176,x,y+.38,z,.263,.47,.21);
  }
  f.put(parent).castShadow=false;
  lit.put(parent,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})).castShadow=false;
}
function ribbons(parent,emitters,clock){
  // Rasterise a bounded shell per beam. Integrate the brightest part of
  // the line of sight analytically to soften both edges without marching.
  const data=[],starts=[],ends=[],colors=[],ids=[];
  const put=(p,lamp)=>{
    const {x,y,z,power,c,tx,ty,tz,r,haze}=lamp;
    starts.push(x,y,z,haze);ends.push(tx,ty,tz,r);
    colors.push(...new T.Color(c).toArray().map(v=>Math.sqrt(v)*power**.24));
    data.push(...p);
  };
  const sides=12;
  for(const lamp of emitters){
    const {x,y,z,tx,ty,tz,r}=lamp,base=data.length/3;
    for(let i=0;i<sides;i++){
      const angle=2*Math.PI*i/sides,s=Math.sin(angle),c=Math.cos(angle);
      const j=base+2*i,k=base+2*((i+1)%sides);
      put([x+.39*c,y,z+s*.39],lamp);put([tx+c*r,ty,tz+s*r],lamp);
      ids.push(j,k,j+1,k,k+1,j+1);
    }
  }
  const geo=new T.BufferGeometry();geo.setIndex(ids);
  for(const [name,a,n] of [['position',data,3],['startLamp',starts,4],['endLamp',ends,4],['lightRGB',colors,3]])
    geo.setAttribute(name,new T.Float32BufferAttribute(a,n));
  const shader=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,uniforms:clock,
    vertexShader:`
      attribute vec4 startLamp,endLamp;
      attribute vec3 lightRGB;
      varying vec3 vP,vLamp;
      varying vec4 vA,vB;
      void main(){
        vP=position;vA=startLamp;vB=endLamp;vLamp=lightRGB;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float uClock,uLayer,uGate;
      varying vec3 vP,vLamp;
      varying vec4 vA,vB;
      void main(){
        vec3 ray=normalize(vP-cameraPosition);
        vec3 axis=vB.xyz-vA.xyz,R=cameraPosition-vA.xyz;
        float h=dot(axis,ray);
        float t=clamp((dot(R,axis)-dot(R,ray)*h)/max(.001,dot(axis,axis)-h*h),0.,1.);
        vec3 P=vA.xyz+axis*t;
        vec3 d=cross(P-cameraPosition,ray);
        float width=.378+t*vB.w;
        float r=dot(d,d)/(width*width);
        float softness=pow(1.-smoothstep(.02,.95,r),2.);
        float fade=exp(-2.7*t)*(1.-smoothstep(.55,1.,t));
        float shift=.93+.07*sin(P.x*.66+uClock*1.08+P.z*.73+sin(P.z*.52+uClock));
        float smoke=1.-smoothstep(80.,285.,length(R));
        float a=softness*fade*shift*vA.w*smoke*(.084+.226*uLayer);
        gl_FragColor=vec4(vLamp,a*(1.-uGate*smoothstep(13.,75.,length(R))));
      }`
  });
  const beams=mesh(parent,geo,shader);
  beams.renderOrder=3;
}
function bloom(parent,emitters,clock){
  const pos=[],colors=[],size=[];
  for(const {x,y,z,c,core} of emitters){
    pos.push(x,y-.088,z);
    colors.push(...new T.Color(c).toArray().map(v=>v**.46));
    size.push(core);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('lampColor',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('diameter',new T.Float32BufferAttribute(size,1));
  const u={...clock,uPixels:{value:720}};
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:u,vertexShader:`
      attribute vec3 lampColor;
      attribute float diameter;
      uniform float uPixels,uLayer,uGate;
      varying vec3 vColor;
      varying float vFlux;
      void main(){
        vec4 p=viewMatrix*vec4(position,1.);
        vec4 clip=projectionMatrix*p;
        // Bring just the glow in front of its own lens surround.
        gl_Position=projectionMatrix*vec4(p.xyz-normalize(p.xyz)*.55,1.);
        float w=max(.01,clip.w);
        float d=diameter*uPixels*.5*projectionMatrix[1][1]/w;
        gl_PointSize=clamp(11.+d*(16.+14.*uLayer),9.,219.);
        vFlux=(1.-smoothstep(110.,315.,w))*clamp(d*1.64,.48,1.);
        vFlux*=1.-uGate*smoothstep(11.,68.,w);
        vColor=lampColor;
      }`,
    fragmentShader:`
      varying vec3 vColor;
      varying float vFlux;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float r=length(p);
        float a=.21*exp(-3.6*r*r)+.32*exp(-60.*r*r)+1.56*exp(-670.*r*r);
        float flare=.112*exp(-r*4.)*(exp(-133.*abs(p.y))+exp(-214.*abs(p.x)));
        gl_FragColor=vec4(vColor+vec3(.39*exp(-750.*r*r)),min(1.,vFlux*(a+flare)));
      }`});
  const glows=new T.Points(geo,mat);glows.renderOrder=5;parent.add(glows);
  glows.onBeforeRender=renderer=>{u.uPixels.value=renderer.getRenderTarget()?.height??renderer.domElement.height};
}
export function watch(dock,full,sim){
  const states={uFlood:{value:null},uWorkLight:{value:0}};
  const clock={uClock:{value:0},uLayer:{value:0},uGate:{value:0}};
  reflectors(dock,states);
  const outside=group(full),mist=mistBanks(full,clock);
  function update(time){
    const D=sim.state.D;
    clock.uClock.value=time;clock.uLayer.value=D.fog||0;
    clock.uGate.value=bankAt(D,sim.state.t);
    outside.visible=D.sky==='night';
    if(outside.visible&&!states.uFlood.value){
      const emitters=lights();
      states.uFlood.value=bakeFloods(emitters);
      housings(outside,emitters);
      bloom(outside,emitters,clock);
      ribbons(outside,emitters,clock);
    }
    states.uWorkLight.value=outside.visible?1:0;
    mist(D,time);
  }
  // The cockpit uses this same enamel material in its own light rig.
  function cab(active){states.uWorkLight.value=!active&&outside.visible?1:0}
  return {update,cab};
}

