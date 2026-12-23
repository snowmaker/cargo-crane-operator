import {T,group,rng,mesh} from './kit.js';
import {Fabric} from './fabric.js';
const dark=0x192a34,red=0xb44329,foam=0xf5e3bb;
export function tug(){
  const f=new Fabric(),steel=0x465763,white=0xe6dbc2,tire=0x25272a;
  f.post(0x142d3c,[0,-.51,0],[0,1.34,0],9.51,3.68,11.95,4.73);
  f.post(red,[0,.87,0],[0,1.63,0],11.53,4.36,12.39,4.87);
  f.post(steel,[0,1.6,0],[0,1.72,0],12.4,4.89,12.42,4.92);
  f.box(foam,.22,2.57,0,5.84,1.79,3.41);
  f.box(dark,1.1,3.55,0,4.72,.34,3.99);
  f.box(white,1.05,4.07,0,3.6,.86,3.2);
  f.post(0x162c39,[1.05,4.44,0],[1.05,5.31,0],3.61,3.21,3.92,3.49);
  f.box(foam,1.05,5.36,0,4.23,.19,3.64);
  f.box(red,1.05,5.489,0,4.25,.079,3.72);
  f.rod(white,[.62,5.46,0],[.62,8.39,0],.115,6,.055);
  f.box(white,.62,6.87,0,.14,.12,2.85);
  f.box(dark,.61,7.72,0,.17,.13,1.57);
  f.rod(white,[2.32,5.5,0],[2.32,5.98,0],.23,7);
  f.box(white,2.32,6.04,0,.16,.14,1.77);
  f.rod(dark,[-4.21,2.16,-.84],[-4.21,2.16,.84],.54,10);
  for(const x of [-6.06,6.06])f.box(tire,x,1.21,0,.59,.98,4.76);
  for(const d of [-1,1]){
    f.box(red,1.04,3.77,d*1.621,3.68,.165,.06);
    f.box(steel,.61,2.38,d*1.722,.887,1.32,.084);
    f.box(0x11232c,.61,2.69,d*1.778,.622,.57,.04);
    for(let i=-1;i<=1;i++){
      f.rod(dark,[1.93+i*.45,2.69,1.67*d],[1.93+i*.45,2.69,1.75*d],.151,9);
      f.beam(white,[1.05+i*.96,4.42,1.601*d],[1.05+i*.97,5.3,1.764*d],.085);
      f.beam(white,[1.05+1.79*d,4.42,i*.81],[1.05+1.97*d,5.3,i*.86],.092);
    }
    f.rail(white,[-1.09,3.64,d*1.991],[3.36,3.64,d*1.991],.63,.042,1.2);
    f.rail(white,[-5.94,1.71,d*2.38],[5.94,1.71,d*2.38],.71,.044,1.41);
    f.rod(dark,[-2.24,2.33,d*1.25],[-2.86,5.24,d*1.25],.457,8,.374);
    f.rod(red,[-2.62,4.11,d*1.25],[-2.74,4.67,d*1.25],.43,8,.41);
    f.rod(tire,[-2.83,5.08,d*1.25],[-2.93,5.41,d*1.25],.442,8);
    f.rod(steel,[-4.21,2.16,.7*d],[-4.21,2.16,.88*d],.68,10);
    f.box(0xdec397,.62,6.99,d*1.367,.17,.21,.19);
    f.box(d<0?0xff5037:0x52a377,2.24,5.61,d*1.72,.39,.18,.21);
    for(let i=-2;i<=2;i++){
      const x=i*2.31;
      const pts=Array.from({length:11},(_,k)=>[x+.634*Math.cos(k*.2*Math.PI),
        1.12+.634*Math.sin(k*.2*Math.PI),d*2.485]);
      f.pipe(tire,pts,.185,5);
      f.rod(steel,[x-.481,1.91,d*2.38],[x,1.74,d*2.64],.044,4);
    }
    for(let x of [-5.33,5.34]){
      f.rod(dark,[x,1.67,d*1.73],[x,2.12,d*1.73],.154,7);
      f.box(tire,x,2.16,d*1.73,.6,.182,.32);
    }
    f.rod(foam,[4.27,1.74,1.78*d],[4.5,2.62,1.78*d],.084,5);
  }
  f.rail(white,[5.92,1.76,-2.34],[5.92,1.76,2.34],.84,.057,1.1);
  return f;
}
function ferry(){
  const f=new Fabric();
  f.post(dark,[0,-.28,0],[0,1.02,0],17.32,4.76,23,5.21);
  f.box(foam,.03,1.38,0,22.63,1.13,5.19);
  f.box(0x194151,0,2.31,0,16.67,1.05,4.74);
  f.box(foam,-1.39,3.06,0,17.56,.57,5.08);
  f.box(0x194151,-.62,3.82,0,12.21,.95,4.76);
  f.box(foam,-1.23,4.45,0,13.94,.32,4.94);
  f.box(dark,0,5.36,0,.13,1.84,.14);
  f.box(red,-7.66,3.24,0,2.14,2.42,4.55);
  f.box(dark,-7.69,4.55,0,2.18,.24,4.6);
  f.box(foam,0,5.97,0,1.95,.16,.33);
  for(const d of [-1,1]){
    for(let i=-6;i<=6;i++){
      f.box(foam,1.11*i,2.34,2.389*d,.125,1.1,.09);
      if(i<5) f.box(foam,1.11*i,3.82,2.38*d,.116,1,.11);
    }
    for(let i=0;i<8;i++)f.box(dark,-8.25+.46*i,1.42,2.605*d,.32,.26,.05);
    f.rail(foam,[-10.7,1.95,2.5*d],[-8.65,1.95,2.5*d],.79,.055,1.2);
    f.rail(foam,[8.3,1.95,2.5*d],[11.06,1.95,2.5*d],.79,.055,1.1);
    f.box(dark,9.92,1.25,2.604*d,2.54,.22,.05);
    f.box(foam,3.8,4.87,1.35*d,.73,.56,.72);
  }
  f.post(dark,[11,.48,0],[12.31,1.01,0],1,4,2.42,3.58);
  f.post(foam,[12.31,1,0],[12.59,1.96,0],2.42,3.58,2.75,3.3);
  f.post(0x1f3e4a,[8,1.94,0],[7.85,2.89,0],1.85,4.66,1.27,4.61);
  return f;
}
export function sail(){
  const f=new Fabric();
  f.post(foam,[0,0,0],[0,.7,0],4.1,1,6.4,1.77);
  f.rod(dark,[0,.57,0],[0,9.81,0],.046,4);
  f.tri(foam,[-.13,1.33,0],[-.07,9.1,0],[-3.45,1.4,.25]);
  f.tri(0xffefc4,[2.67,1.15,0],[.1,7.86,0],[.16,1.16,0]);
  return f;
}
export function marine(full){
  const boats=[],uTime={value:0};
  const gulls=shorebirds(full);
  function vessel(f,x,z,head,speed,size,tailStart=5){
    const root=group(full,x,0,z);root.rotation.y=head* Math.PI/180;
    const body=f.put(root);body.castShadow=body.receiveShadow=false;body.scale.setScalar(size);
    body.material=body.material.clone();body.material.side=T.DoubleSide;
    if(speed){
      wake(root,uTime,speed,size,tailStart);
    }
    boats.push({root,body,x,z,head:root.rotation.y,speed});
  }
  vessel(tug(),-101,-49,93,1.05,.96);
  vessel(ferry(),-185,-121,-88,4.7,1,10.6);
  for(const [x,z,dir,sc] of [[-145,-25,.31,.87],[-218,-28,-.43,1.12],[-148,-203,-1,.83],[-111,65,-1,.84],[-81,-173,-1,.78],[-257,-124,-1,.83]]){
    vessel(sail(),x,z,dir*15,0,sc);
  }
  const f=new Fabric();
  for(let j=0;j<5;j++){
    const x=-53-j*13,z=-119+j*55;
    f.rod(red,[x,-.3,z],[x,1.13,z],1,7,.63);
    f.rod(red,[x,1.09,z],[x,2.44,z],.24,7);
    f.rod(foam,[x,1.61,z],[x,1.92,z],.25,7);
  }
  f.put(full).castShadow=false;
  return time=>{
    uTime.value=time;gulls(time);
    boats.forEach(({root,body,x,z,head,speed},i)=>{
      const dist=i===0?320:435;
      const offset=((time*speed+dist)%(2*dist))-dist;
      root.position.set(x+offset*Math.cos(head),.073*Math.sin(time*1.6+i),z-offset*Math.sin(head));
      body.rotation.x=.031*Math.cos(time*.78+i);
      body.rotation.z=.017*Math.cos(time*1.29+i*2);
    });
  };
}

// Distances in this shader are relative to the boat, in metres. The bow
// waves open out as the turbulent strip behind the propeller dies away.
export function wake(root,uTime,speed,size,half){
  const long=22+speed*6.8,beam=10+.97*speed;
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{uTime,rate:{value:speed},run:{value:long},bow:{value:half}},
    vertexShader:`varying vec2 point;
      void main(){point=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float uTime,rate,run,bow;
      varying vec2 point;
      float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.441,.3231,.554));a+=dot(a,a.yzx+12.21);return fract((a.x+a.y)*a.z);}
      float sea(vec2 p){
        vec2 i=floor(p),uv=fract(p);uv=uv*uv*(3.-2.*uv);
        return mix(mix(hash(i),hash(i+vec2(1,0)),uv.x),mix(hash(i+vec2(0,1)),hash(i+1.),uv.x),uv.y);
      }
      void main(){
        float aft=run*.5-point.y-bow;
        float hull=bow*2.;
        float d=aft+hull;
        vec2 p=vec2(point.x,d-uTime*rate);
        float wash=.64*sea(p*.67)+.36*sea(p*2.8);
        float rough=.7*wash+.3*hash(floor(p*8.));
        float x=abs(point.x+.4*wash-.2);
        float width=1.8+.179*d;
        float ridge=(1.-smoothstep(0.,1.45,abs(width-x)))*smoothstep(0.,3.,d)*exp(-max(d,0.)*.049);
        float side=1.-smoothstep(.02,1.08,abs(x-2.23));
        float spray=side*(1.-smoothstep(0.,hull+3.,d))*smoothstep(-1.,.23,d);
        float drive=exp(-abs(aft)*2.69/run)*smoothstep(-1.,1.,aft)*(1.-smoothstep(.36,1.21,x/(1.81+.11*max(aft,0.))));
        float foam=clamp(rough*(.86*drive+.59*spray+.32*ridge)+smoothstep(.49,.89,rough)*(.4*drive+.31*ridge+.55*spray),0.,.94);
        foam*=1.-smoothstep(.59*run,run,aft);
        gl_FragColor=vec4(mix(vec3(.37,.61,.68),vec3(1.32,1.22,1.01),rough),foam);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const tail=mesh(root,new T.PlaneGeometry(2*beam,long+2*half+3),mat,-long*.5,.061,0);
  tail.scale.setScalar(size);tail.rotation.order='YXZ';tail.rotation.set(-Math.PI/2,-Math.PI/2,0);
}
export function shorebirds(parent){
  const white=0xf4e6c5,grey=0x927c69,tip=0x313236;
  const f=new Fabric();
  f.post(white,[0,-.066,0],[0,.064,0],.45,.092,.56,.142);
  f.box(white,.276,.079,0,.15,.09,.112);
  f.tri(0xffbc51,[.33,.079,0],[.43,.059,0],[.31,.046,0]);
  for(const s of [-1,1]){
    const strip=[
      [.074,0,.117,-.216],[.392,.13,.16,-.153],[.699,.088,.066,-.144],
      [.821,.062,-.02,-.181],[.967,-.007,-.232,-.246]];
    for(let j=1;j<strip.length;j++){
      const [x,h,a,b]=strip[j-1],[y,v,c,d]=strip[j];
      f.face(j>=3?tip:j===2?grey:white,[a,h,x*s],[c,v,y*s],[d,v,y*s],[b,h,x*s]);
    }
    f.tri(white,[-.18,0,0],[-.42,.03,s*.182],[-.38,.04,0]);
  }
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const clock={value:0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.birdTime=clock;
    shader.vertexShader='uniform float birdTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phase=instanceMatrix[3].x*.28;
      float span=abs(transformed.z);
      float gliding=.13+.87*smoothstep(.17,.75,cos(phase+birdTime*.91));
      transformed.y+=span*span*gliding*sin(birdTime*10.52+phase)*.279;`);
  };
  const flight=new T.InstancedMesh(f.geometry(),material,9);
  flight.frustumCulled=false;parent.add(flight);
  const temp=new T.Object3D(),random=rng(9331);
  const gliders=Array.from({length:9},(_,j)=>({
    radius:24+random()*29,altitude:13+random()*17,phase:.71+(j%3)*.22+Math.floor(j/3)*2,
    speed:5.8+random()*1.6,size:.78+random()*.42
  }));
  return time=>{
    clock.value=time;
    gliders.forEach(({radius,altitude,phase,speed,size},i)=>{
      const a=time*speed/radius+phase;
      temp.position.set(-87+radius*Math.cos(a),altitude+3.64*Math.sin(a*2),-76+radius*Math.sin(a));
      temp.rotation.set(-.21,-a-Math.PI/2,.084*Math.cos(a*2),'YZX');
      temp.scale.setScalar(size);temp.updateMatrix();flight.setMatrixAt(i,temp.matrix);
    });
    flight.instanceMatrix.needsUpdate=true;
  };
}
