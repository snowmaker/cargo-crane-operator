import {T,mesh} from './kit.js';
import {sectionAt,beamAt,berthHeight} from './decks.js';

// The deformed sheet at the stem and the flat turbulent footprint share
// the loft's waterline, one material and a single clock. Position is local
// to the keel, so passing foam patterns can advect in the opposite direction.
export function washGeometry(){
  const line=sectionAt(.056-berthHeight),front=line.at(-1).z,back=line[0].z;
  const points=[],shape=[],indices=[];
  // Draw the sheet in strips. Limit the shaded area to the diverging arms.
  function strip(n,m,place){
    const first=points.length/3;
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      place(i,j/(m-1));
      if(i+1===n||j+1===m)continue;
      const k=first+i*m+j;
      indices.push(k,k+1,k+m,k+1,k+m+1,k+m);
    }
  }
  const run=[{z:back-224,x:line[0].x},{z:back-76,x:line[0].x},...line,{z:front+3,x:0}];
  strip(run.length,2,(i,u)=>{
    const {z,x}=run[i];
    const beam=Math.min(89,16+.349*(front-z));
    points.push((u*2-1)*beam,.056,z);
    shape.push(x,-1);
  });
  // The crest first rolls out to either side and then settles along
  // the shoulder. Explicit triangles give a silhouette under the sun.
  for(const side of [-1,1])strip(91,11,(i,u)=>{
    const aft=i*.44-1.31,z=front-aft,b=beamAt(line,z);
    const swell=Math.max(0,Math.sin(Math.PI*u));
    const energy=T.MathUtils.smoothstep(aft,-1.31,2.39)*Math.exp(-Math.max(0,aft-5)*.105);
    const span=.93+2.52*energy+.06*aft;
    const x=Math.max(0,b-.58+u*span);
    points.push(x*side,.061+1.06*energy*swell**.71*(1.18-.584*u),z);
    shape.push(b,u);
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('section',new T.Float32BufferAttribute(shape,2));
  geo.setIndex(indices);geo.computeBoundingSphere();
  geo.userData={front,back};return geo;
}
export function shipWash(parent,uTime,tile){
  const geo=washGeometry();
  const uSpeed={value:7.8};
  const {front,back}=geo.userData;
  const surfMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),uTime,uSlope:tile,uSpeed,ends:{value:new T.Vector2(front,back)}},
    vertexShader:`
      #include <fog_pars_vertex>
      varying vec4 vWater;
      attribute vec2 section;
      uniform float uTime,uSpeed;
      void main(){
        vec3 p=position;
        if(section.y>=0.){
          float phase=p.z*2.357+uTime*3.87-3.65*section.y+p.x*.821;
          phase+=1.732*sin(.821*p.z+.93*uTime+1.19*section.y);
          p.y+=(p.y-.06)*(.165*sin(phase)+.097*cos(1.63*phase+4.92*p.x));
          p.y=.06+(p.y-.06)*(.489+.0521*uSpeed);
        }
        vWater=vec4(p.xz,section);
        vec4 mvPosition=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      varying vec4 vWater;
      uniform float uTime,uSpeed;
      uniform vec2 ends;
      uniform sampler2D uSlope;
      void main(){
        if(cameraPosition.y<0.)discard;
        float z=vWater.y,t=uTime,d=ends.x-z,aft=ends.y-z;
        vec2 p=vec2(vWater.x,z+t*uSpeed*.89);
        vec2 a=texture2D(uSlope,p*vec2(.024,.013)).xy;
        vec2 b=texture2D(uSlope,p*vec2(.064,.067)+.137*a+vec2(.271,-.021*t)).xy;
        float c=texture2D(uSlope,p*.183+b*.087+vec2(-.026*t,.003)).x;
        float boil=dot(a,vec2(.28,.16))+dot(b,vec2(.205,.157))+.198*c;
        float filament=smoothstep(.412,.63,.72*boil+.28*c);
        float x=abs(p.x+.69*(a.x-.5)+.64*(b.y-.5));
        float bow=1.-smoothstep(3.,38.,d);
        float foam;
        if(vWater.w>=0.){
          float curl=1.-smoothstep(.43,.95,vWater.w);
          foam=curl*bow*(.67+.31*filament)*smoothstep(-1.31,.89,d);
        }else{
          float beam=vWater.z;
          float onHull=smoothstep(-1.83,.86,d)*(1.-smoothstep(-7.,1.,aft));
          float shoulder=1.-smoothstep(.18,.87+.53*filament+1.52*bow,abs(x-beam-.516));
          float contact=(.062+.198*filament+bow*.87)*shoulder*onHull;
          // Two divergent crests interrupted by patches of clear water.
          float lengthwise=max(0.,d);
          float tip=.94+beam+.214*lengthwise+.95*(a.y-.5);
          float arm=abs(x-tip);
          float push=1.-smoothstep(.07,1.41+.025*lengthwise,arm);
          float ripple=.5+.5*cos(arm*2.71-.193*lengthwise-1.72*t+a.x*2.);
          float second=(1.-smoothstep(.04,1.39,abs(arm-3.16)))*ripple;
          float wave=(push+.47*second)*smoothstep(-.52,6.,d)*exp(-.017*lengthwise);
          // Propeller stream, twin trains of stern waves, cross-ridges
          // and the lingering white trace in the aerated centreline.
          float trail=smoothstep(-12.,3.,aft)*(1.-smoothstep(83.,222.,aft));
          float run=max(0.,aft);
          float width=5.3+.125*run;
          float churn=1.-smoothstep(1.,width+4.3*a.y,x);
          float weave=.52+.48*cos(run*.498-1.53*t-1.77*a.y-.079*x*x);
          float fork=abs(x-6.79-.244*run-2.36*(a.y-.5));
          float stern=1.-smoothstep(.05,2.87+.082*run,fork);
          float wake=trail*(churn*(.519+.274*weave)+stern*(.472+.292*weave));
          foam=contact+(wave*.714+wake)*(.35+.72*filament);
        }
        float opacity=clamp(foam*(.76+.029*uSpeed),0.,.96);
        vec3 pale=mix(vec3(.192,.348,.388),vec3(1.06,1.18,1.236),
                      smoothstep(.303,.642,boil+.154*bow+.211*foam));
        gl_FragColor=vec4(pale,opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  const sheet=mesh(parent,geo,surfMat);
  sheet.renderOrder=2;sheet.name='Bow wave and wake';
  return speed=>{uSpeed.value=speed};
}

