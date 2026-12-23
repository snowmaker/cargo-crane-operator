import {T,mesh,group} from './kit.js';
import {Fabric} from './fabric.js';
import {tug} from './marine.js';
import {enamel} from './enamel.js';
import {rigger} from './crew.js';
import {tugPose} from './voyage.js';

const yawUp=new T.Vector3(0,1,0);
const sternRoller=new T.Vector3(-6.17,2.36,0),bowEye=new T.Vector3(-1.4,7.63,124.76);
export function linePoint(s,a,b,u,out){
  // u=0 at the tug's roller. The ship lets go and the eye hits the
  // water. The tug's winch reels the wet end back aboard as she turns.
  const v=u*(1-s.reel);
  out.lerpVectors(a,b,v);
  out.x-=v*s.drop*(3+2.78*s.reel);
  out.z+=v*s.drop*1.52;
  out.y-=v*s.drop*(b.y-.134);
  out.y-=4*u*(1-u)*(1.016+2.72*s.slack)*(1-s.reel);
  out.y=Math.max(.136,out.y);
  return out;
}
function hawser(parent,deck,hull){
  const count=26,n=new T.CylinderGeometry(1,1,1,8,1,true);
  const rope=new T.InstancedMesh(n,new T.MeshStandardMaterial({roughness:.72}),count);
  rope.name='Escort hawser';rope.frustumCulled=false;parent.add(rope);
  for(let i=0;i<count;i++)rope.setColorAt(i,new T.Color(i===1||i>=count-2?0xf8a333:0x604633));
  const a=new T.Vector3(),b=new T.Vector3(),dim=new T.Vector3();
  const before=new T.Vector3(),after=new T.Vector3(),diff=new T.Vector3();
  const rotation=new T.Quaternion(),matrix=new T.Matrix4();
  return s=>{
    rope.visible=!!s&&s.reel<.975;
    if(!rope.visible)return;
    hull.updateMatrix();deck.updateMatrix();deck.parent.updateMatrix();
    a.copy(sternRoller).applyMatrix4(deck.matrix).applyMatrix4(deck.parent.matrix);
    b.copy(bowEye).applyMatrix4(hull.matrix);
    before.copy(a);
    for(let i=0;i<count;i++){
      linePoint(s,a,b,(i+1)/count,after);
      diff.subVectors(after,before);
      const d=(i>=count-2?.207:.152)*Math.min(1,(1-s.reel)*6.);
      dim.set(d,diff.length()+.025,d);
      rotation.setFromUnitVectors(yawUp,diff.normalize());
      rope.setMatrixAt(i,matrix.compose(before.lerp(after,.5),rotation,dim));
      before.copy(after);
    }
    rope.instanceMatrix.needsUpdate=true;
  };
}

// Each station follows the transom at its own emission time, in the
// carrier's reference frame. No history buffer, so reverse seeks, pauses
// and single-frame capture reproduce the same curve and propeller phase.
export const washPath={length:88,stations:72,across:16,transom:8.96};
function towWake(parent,uTime,tile){
  const {length,stations,across,transom}=washPath;
  const geo=new T.PlaneGeometry(1,1,across,stations);
  const {position:pos,uv}=geo.attributes;
  pos.setUsage(T.DynamicDrawUsage);
  for(let j=0;j<=stations;j++){
    const aft=length*j/stations;
    for(let k=0;k<=across;k++){
      const beam=(2*k/across-1)*(8.25+.196*aft);
      uv.setXY(j*(across+1)+k,beam,aft);
    }
  }
  const uSpeed={value:0};
  const trail=mesh(parent,geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),uTime,uSlope:tile,uSpeed},
    vertexShader:`
      #include <fog_pars_vertex>
      varying vec2 p;
      uniform float uTime,uSpeed;
      void main(){
        p=uv;
        vec3 v=position;
        float station=p.y-uSpeed*uTime;
        float curl=abs(abs(p.x)-3.76-.175*p.y);
        float crest=(1.-smoothstep(.1,1.72,curl))*(1.-smoothstep(4.,54.,p.y));
        v.y+=crest*(.33+.117*sin(1.14*station+p.x)+.085*cos(.83*p.y-3.2*uTime));
        v.y+=.21*(1.-smoothstep(.4,4.23,abs(p.x)))*(1.-smoothstep(4.,25.,p.y));
        vec4 mvPosition=modelViewMatrix*vec4(v,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader:`
      #include <fog_pars_fragment>
      varying vec2 p;uniform float uTime,uSpeed;uniform sampler2D uSlope;
      void main(){
        if(cameraPosition.y<0.)discard;
        // The wash suppresses the sun's mirror return. Let the cooler
        // trough show between the breaking shoulders and the twin screws.
        float d=p.y;
        vec2 advect=vec2(p.x,d-uSpeed*uTime);
        vec2 a=texture2D(uSlope,advect*vec2(.058,.041)).xy;
        vec2 b=texture2D(uSlope,advect*.169+.141*a).xy;
        vec2 c=texture2D(uSlope,advect*.416+.11*b+vec2(.061*uTime,.023*d)).xy;
        float x=abs(p.x+1.31*(b.x-.5)+1.42*(a.x-.5)+.52*(c.y-.5));
        float noise=dot(a,vec2(.23,.17))+dot(b,vec2(.19,.15))+dot(c,vec2(.11,.15));
        float churn=smoothstep(.372,.64,noise+.077*cos(.33*d-x*.49+1.1*uTime));
        float life=1.-smoothstep(6.,min(87.,uSpeed*10.63),d);
        float boil=sin(.392*advect.y+4.3*b.y+1.32*uTime)*a.x;
        float jets=abs(x-1.44-.027*d-.88*boil);
        float prop=1.-smoothstep(.45,1.98+.078*d,jets);
        float swell=3.88+d*.175+1.68*(a.y-.5)+.52*boil;
        float slope=x-swell;
        float breaker=1.-smoothstep(.18,1.47+.027*d,abs(slope));
        float streak=1.-smoothstep(.08,.72+.023*d,abs(slope-1.97-.014*d));
        float wave=.57+.43*cos(.743*d-1.47*uTime-x*.48+3.71*b.y);
        float speed=smoothstep(4.3,8.99,uSpeed);
        float bubbles=prop*(.22+.45*churn+.36*wave)+breaker*(.41+.64*churn)+.37*streak*wave;
        bubbles*=.79+.21*speed;
        float footprint=1.-smoothstep(.0,3.18+.009*d,slope);
        float opaque=life*((.34+.16*speed)*footprint+.47*bubbles+.21*prop)*smoothstep(-.3,1.3,d);
        vec3 deep=mix(vec3(.034,.092,.126),vec3(.13,.284,.361),noise);
        vec3 froth=mix(vec3(.643,.841,.866),vec3(1.27,1.24,1.1),c.y);
        vec3 color=mix(deep,froth,smoothstep(.08,.93,bubbles*(.54+.72*churn)));
        gl_FragColor=vec4(color,clamp(opaque,0.,.968));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `
  }));
  trail.name='Escort wash';trail.renderOrder=3;trail.frustumCulled=false;
  return pose=>{
    const {index,t,cut}=pose;
    trail.visible=index<2;
    if(!trail.visible)return;
    uSpeed.value=cut.speed;
    for(let j=0;j<=stations;j++){
      const aft=j*length/stations,s=tugPose(t-aft/cut.speed),dx=Math.cos(s.yaw),dz=-Math.sin(s.yaw);
      for(let k=0;k<=across;k++){
        const i=j*(across+1)+k,w=uv.getX(i);
        pos.setXYZ(i,s.x-transom*dx+w*dz,.102,s.z-aft-transom*dz-w*dx);
      }
    }
    pos.needsUpdate=true;
  };
}

export function escort(parent,hull,uTime,tile){
  const root=group(parent),deck=group(root);
  root.name='Outbound escort';
  const setLine=hawser(parent,deck,hull),wake=towWake(parent,uTime,tile);
  const eye=new Fabric();
  eye.rod(0x2a3031,[-1.4,6.995,124.76],[-1.4,7.61,124.76],.19,9);
  eye.rod(0xf0a737,[-1.4,7.61,124.76],[-1.4,7.73,124.76],.237,9);
  eye.put(hull,enamel);
  root.scale.setScalar(1.754);
  tug().put(deck,enamel);
  const detail=new Fabric();
  // Slim running rails, radar, towing fairleads and wheelhouse glazing bars.
  for(const s of [-1,1]){
    detail.pipe(0xe9ce9e,[[.61,7.71,s*.64],[.47,7.71,s*.64],[.47,8.416,s*.64]],.027);
    detail.box(0xd49342,2.84,3.39,s*2,.375,.314,.217);
    detail.rod(0x272526,[5.9,1.218,s*1.941],[6.223,1.218,s*1.941],.51,10);
  }
  for(const side of [-1,1]){
    detail.rail(0xdbcaa9,[-5.825,1.69,-2.356*side],[-5.825,1.69,-.674*side],.61,.035,.935);
    detail.rod(0x2d3443,[-6.09,1.72,side*.438],[-6.09,2.61,side*.438],.166,8);
    detail.rod(0xefa644,[-6.09,2.61,side*.438],[-6.09,2.74,side*.438],.189,8);
  }
  for(const s of [-1,1]){
    detail.box(0x35383c,-4.21,2.114,s*.831,.944,.778,.116);
    detail.rod(0xffb835,[-4.21,2.16,s*.864],[-4.21,2.16,s*.971],.614,10);
    detail.rod(0x403a32,[-4.21,2.16,s*.97],[-4.21,2.16,s*1.088],.214,8);
  }
  detail.rod(0xc6b597,[-6.16,2.19,-.398],[-6.16,2.19,.398],.14,9);
  detail.rod(0x604633,[-4.21,2.51,0],[-6.17,2.36,0],.087);
  const mate=group(deck,-3.99,1.735,1.695);
  mate.rotation.y=-2.21;mate.scale.setScalar(1/1.754);rigger(2).put(mate,enamel);
  for(let j=-2;j<=2;j++)detail.box(0xc2ac8b,3.004,4.87,j*.66,.099,.897,.055);
  detail.put(deck,enamel);
  // White water kicked up just outside the wheel fenders.
  const foam=new T.ShaderMaterial({
    fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),uTime,uSlope:tile},transparent:true,depthWrite:false,
    vertexShader:`
      #include <fog_pars_vertex>
      varying vec2 p;uniform float uTime;
      void main(){
        p=position.xy;
        vec3 v=position;
        float r=length(vec2(1.81*max(p.x-5.,0.),p.y));
        float curl=(1.-smoothstep(.12,.78,abs(r-2.487)))*smoothstep(-2.,5.,p.x);
        v.z+=curl*(.414+.071*sin(6.12*p.y-4.1*uTime));
        vec4 mvPosition=modelViewMatrix*vec4(v,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      varying vec2 p; uniform float uTime;uniform sampler2D uSlope;
      void main(){
        if(cameraPosition.y<0.)discard;
        vec2 flow=vec2(p.x+uTime*3.2,p.y);
        vec2 a=texture2D(uSlope,flow*vec2(.137,.191)).xy;
        vec2 b=texture2D(uSlope,flow*.51+.091*a).xy;
        float bubbles=.41*a.x+.24*b.y+.35*b.x;
        float nose=length(vec2(max(p.x-5.,0.)*1.81,p.y));
        float arm=nose-2.36-.19*(5.7-p.x)-.713*(bubbles-.5);
        float face=1.-smoothstep(.11,.87+.34*a.y,abs(arm));
        float fall=smoothstep(-8.47,4.,p.x);
        float line=1.-smoothstep(.04,.41,abs(arm-1.02));
        float foam=clamp((face+.52*line*b.x)*(.42+.92*bubbles)*(.23+.77*fall),0.,.96);
        vec3 color=mix(vec3(.114,.307,.38),vec3(1.18,1.23,1.29),smoothstep(.24,.52,bubbles+.14*fall));
        gl_FragColor=vec4(color,foam*smoothstep(-8.65,-5.,p.x));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  const water=mesh(root,new T.PlaneGeometry(17.584,15,24,24),foam,0,.097,0);
  water.rotation.x=-Math.PI/2;water.renderOrder=4;
  return pose=>{
    const s=tugPose(pose.t);
    root.visible=!!s;
    if(s){
      root.position.set(s.x,s.y,s.z);
      root.rotation.y=s.yaw;
      deck.rotation.x=s.roll;deck.rotation.z=s.pitch;
    }
    setLine(s);wake(pose);
  };
}
