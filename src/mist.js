import {T,rng,mesh} from './kit.js';

// A travelling break in the fog crosses the Gate, bridge and terminal at
// different times. Clamp values so passing crests never blank the cockpit.
export function layerAt(depth,clock,offset=0){
  const t=clock*.165+offset;
  return depth*(.64+.248*Math.sin(t)+.112*Math.cos(t*2.37+.15));
}

import {bankAt} from './visibility.js';
export {bankAt} from './visibility.js';
export function fogDensity(p,D,t,time){
  return p.density+layerAt(D.fog,time)*.0125+bankAt(D,t)*.104;
}

function noise(){
  const seed=rng(483),n=128,b=new Uint8Array(n*n);
  for(let i=0;i<b.length;i++)b[i]=Math.floor(256*seed());
  const tex=new T.DataTexture(b,n,n,T.RedFormat);
  tex.generateMipmaps=true;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}
export function mistBanks(g,clock,formations=null){
  const random=rng(10452);
  const vertices=[],uv=[],centers=[],flags=[],idx=[];
  function wisp(x,y,z,w,h,strength,warm=0){
    const k=vertices.length/3,id=random()*100;
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      vertices.push(a*w,b*h,0);uv.push(a,b);
      centers.push(x,y,z);flags.push(id,strength,warm);
    }
    idx.push(k,k+1,k+2,k,k+2,k+3);
  }
  const ranges=[];
  if(formations){
    // All five camera setups use one material. Cull entire banks at the cut.
    for(const deck of formations){
      const start=idx.length;
      for(const v of deck)wisp(...v);
      ranges.push([start,idx.length-start]);
    }
  }else{
    // Near wisps are sparse enough for good depth perception. The cold,
    // denser layers on the open Bay occlude the shore at different heights.
    for(const [x,n,w,h] of [[-44,7,54,12],[-110,7,94,21],[-240,9,175,45],[-392,9,208,55]]){
      for(let i=0;i<n;i++)wisp(x+random()*15,4+random()*.52*h,(i-n*.5+.43)*w*1.02,w,h,.67+.24*random(),x>-70?.42:0);
    }
    for(const s of [-1,1]){
      for(let i=0;i<6;i++){
        wisp(i*28-32,10+random()*7,s*(38+random()*17),36,14,.57,.73);
        wisp(i*35-38,16+random()*12,s*(118+random()*31),61,27,.97,.41);
      }
    }
    wisp(-16,9.2,-12,28,10,.43,.64);
    wisp(32,10.6,-22,31,12,.38,.78);
    wisp(12,14.8,22,43,16,.37,.62);
    // Negative strengths identify the close front. Its edges overlap in
    // the trolley plane, alternately catching the LED and sodium work lights.
    wisp(-7.2,19.5,4.8,26,12,-1.26,.81);
    wisp(8.5,17.1,-1.2,32,9,-1.22,.35);
    wisp(26.7,15.3,6.2,27,12,-1.13,.94);
    wisp(13.5,23.2,4.9,46,10,-.88,.13);
  }
  const geo=new T.BufferGeometry();geo.setIndex(idx);
  for(const [name,values,n] of [['position',vertices,3],['uv',uv,2],['origin',centers,3],['params',flags,3]])
    geo.setAttribute(name,new T.Float32BufferAttribute(values,n));
  const night={value:1};
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    defines:formations?{DAYBREAK:1}:{},
    uniforms:{...clock,uNoise:{value:noise()},uNight:night},
    vertexShader:`
      attribute vec3 origin,params;
      varying vec2 vUv;
      varying vec3 vFlags;
      varying float vDepth,vAltitude;
      uniform float uClock,uGate;
      void main(){
        vFlags=params;vUv=uv;
        vec3 p=origin;
        p.x+=9.*sin(uClock*.14+params.x);
        p.y+=.49*cos(uClock*.117+params.x);
        vec4 center=viewMatrix*vec4(p,1.);
        vDepth=-center.z;
        center.xy+=position.xy;
        vAltitude=p.y+viewMatrix[1].x*position.x+viewMatrix[1].y*position.y;
        if(cameraPosition.y<0.||(params.y<0.&&uGate<.001))center.z=10.;
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      varying vec2 vUv;
      varying vec3 vFlags;
      varying float vDepth,vAltitude;
      uniform sampler2D uNoise;
      uniform float uClock,uLayer,uNight,uGate;
      float noise2d(vec2 p){
        vec2 i=floor(p),f=fract(p);
        return texture2D(uNoise,(i+.5+f*f*(3.-2.*f))/128.).r;
      }
      void main(){
        // The inversion caps a coherent sheet. Variation travels along
        // the sheet, with shallow undulations on its top edge. Strong
        // vertical eddies here read as steam coming out of the water.
        float drift=uClock*(.037+2.8/(max(0.,vDepth)+16.));
        vec2 q=vec2(vUv.x*1.72-drift,vFlags.x);
        float cap=noise2d(q)*.65+.35*noise2d(q*2.7+.47*drift);
        float height=vUv.y-(cap-.5)*.34;
        q.y+=height*2.75;
        float f=.55*noise2d(q)+.29*noise2d(q*vec2(1.84,2.1)+.12*drift)
                    +.16*noise2d(q*vec2(4.1,5.4)-.14*drift);
        float density=.36+.6*smoothstep(.08,.92,f);
        float layer=.73+.19*sin(uClock*.137+vFlags.x)+.08*cos(.23*uClock+.11*vFlags.x);
        float width=1.-smoothstep(.09,1.,abs(vUv.x));
        float shape=width*(1.-smoothstep(.05,.948,abs(height)));
        float shore=smoothstep(-.26,1.+.008*vDepth,vAltitude);
        float mask=shore*shape*layer*smoothstep(12.,34.,vDepth)*density;
        vec3 mist=mix(vec3(.78,.81,.83),vec3(.332,.363,.421),uNight);
        mist+=uNight*vec3(.155,.047,-.042)*vFlags.z;
        mist*=.89+.146*density;
        float opacity=mask*vFlags.y*uLayer;
        #ifdef DAYBREAK
          float lifted=smoothstep(.9,7.1,uClock);
          vec3 gold=mix(vec3(.68,.55,.49),vec3(.978,.811,.668),
                        smoothstep(-.922,.88,height+f*.44));
          mist=mix(vec3(.613,.657,.728)*(.9+.148*density),gold,lifted);
          opacity*=.919;
        #endif
        if(vFlags.y<0.){
          opacity=-vFlags.y*uGate*shape*smoothstep(3.6,12.,vDepth)*(.24+.54*density);
          mist=mix(vec3(.252,.314,.382),vec3(.467,.387,.316),vFlags.z)*(.84+.26*density);
        }
        gl_FragColor=vec4(mist,clamp(opacity,0.,.84));
      }`
  });
  const banks=mesh(g,geo,mat);
  banks.frustumCulled=false;banks.renderOrder=1;
  if(formations){
    night.value=0;
    return index=>geo.setDrawRange(...ranges[index]);
  }
  return D=>{
    banks.visible=D.fog>0;
    night.value=D.sky==='night'?1:0;
  };
}

