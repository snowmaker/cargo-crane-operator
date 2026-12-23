import {bankAt,layerAt} from './mist.js';
import {T,rng} from './kit.js';
import {resources} from './resources.js';

export function waveTile(){
  const n=256,rand=rng(41),field=new Float32Array(n*n*2),tau=Math.PI*2;
  for(let i=0;i<50;i++){
    const a=rand()*tau,mag=2+39*rand()**2;
    const kx=Math.round(Math.sin(a)*mag),ky=Math.round(Math.cos(a)*mag);
    const phase=rand()*tau,amp=(.55+.45*rand())*(1-.5*mag/50)*.27;
    for(let v=0;v<n;v++){
      let p=(ky*v/n)*tau+phase;
      for(let u=0;u<n;u++,p+=tau*kx/n){
        const f=Math.sin(p)*amp,index=(v*n+u)*2;
        field[index]+=f*kx/mag;field[index+1]+=f*ky/mag;
      }
    }
  }
  const bytes=Uint8Array.from(field,v=>Math.min(255,Math.max(0,128+v*61)));
  const t=new T.DataTexture(bytes,n,n,T.RGFormat);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;
  return t;
}
export const skyGLSL=`
  uniform sampler2D uCloud;
  uniform vec3 uZenith,uHorizon,uBank,uSun,uDir;
  uniform float uTime,uSunPower,uFog,uGate;
  // Interleaved gradient noise is anchored to the screen, not the clock.
  // A single noise value on all three channels avoids chroma speckle.
  float screenGrain(){
    return (fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/172.;
  }
  vec3 skyAt(vec3 ray,float sunDisk){
    float alt=clamp(ray.y,0.,1.);
    float sunCos=max(0.,dot(uDir,ray));
    float az=atan(ray.x,-ray.z)*0.15915494309+.5;
    vec2 uv=vec2(az+uTime*.000105,(asin(alt)+.04)*.849);
    vec3 cloud=texture2D(uCloud,uv,.72).rgb;
    float thickness=smoothstep(.018,.97,cloud.r)*smoothstep(.004,.055,alt)*(1.-smoothstep(.81,.99,uv.y));
    float light=cloud.g;
    float cirrus=cloud.b*(1.-smoothstep(.67,.99,uv.y));
    float glare=pow(sunCos,7.);
    float grad=pow(max(0.,1.-alt),6.8);
    vec3 color=mix(uZenith*.91,uHorizon*1.02,grad);
    // Low sun scatters through the marine layer. Tie its colour to the
    // selected sky, so afternoon visibility and night remain independent.
    float dawn=smoothstep(.25,.85,uSun.r-uSun.b);
    float veil=exp(-abs(alt-.073)*8.6);
    color+=uBank*.162*veil;
    color+=vec3(.487,.235,.047)*veil*dawn*(.86+.58*glare);
    color+=vec3(.066,.052,.042)*cirrus*(.43+grad);
    color+=uSun*uSunPower*(.079*glare+.009*pow(sunCos,1.5));
    #ifdef OPEN_STRAIT
      float clearTop=smoothstep(.036,.265,alt)*(.907-.31*glare);
      color=mix(color,uZenith*vec3(.58,.64,.73)+uSun*.11*glare,clearTop);
    #endif
    vec3 shadow=mix(uZenith*.59+.15*uBank,uBank*.67+vec3(.05,.036,.032),grad);
    vec3 cotton=mix(shadow,uHorizon*1.36+uSun*.145,smoothstep(.14,.91,light));
    cotton+=uSun*(glare*(1.27-.87*thickness)+.24*pow(light,5.));
    color=mix(color,cotton,thickness);
    color+=uSun*uSunPower*(.165*pow(sunCos,47.)+.214*pow(sunCos,383.)+
      sunDisk*1.7*smoothstep(.99977,.99993,sunCos))*(1.-.93*thickness);
    float night=1.-smoothstep(.9,2.,uSunPower);
    color=mix(color,mix(uZenith,uHorizon,grad)+uBank*cirrus*.205+cotton*.049*thickness,night*.957);
    return mix(color,uHorizon*.71,uFog*(.64-.42*night));
  }
`;
const finish=`
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    if(uGate>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.333,.349,.408),.944*uGate);
    gl_FragColor.rgb+=screenGrain();
`;
const cloudsFS=skyGLSL+`
  #include <common>
  varying vec3 vDir;
  void main(){
    gl_FragColor=vec4(skyAt(normalize(vDir),1.),1.);
    ${finish}
  }`;
const oceanFS=skyGLSL+`
  #include <common>
  uniform sampler2D uSlope,uMirror;
  uniform vec3 uSea;
  uniform float uSwell,uKeel;
  varying vec3 vWorld;
  varying vec4 vReflect;
  vec2 waves(vec2 uv){return texture2D(uSlope,uv).rg*2.-1.;}
  // A reflection of the terminal lights in the physical wave normal.
  // Fade by distance to their footprints so no column spans the Bay.
  float echo(vec3 source,vec3 ray,float spread){
    vec3 v=source-vWorld;
    float d=length(v);
    vec3 target=v/d-ray;
    float a=dot(target,target)*spread;
    return (1.-smoothstep(39.,106.,d))*exp(-a)/(1.+.0007*d*d);
  }
  void main(){
    vec3 eye=cameraPosition-vWorld;
    float dist=length(eye);
    vec3 viewDir=eye/dist;
    vec2 p=vWorld.xz;
    float t=uTime;
    p+=2.3*vec2(sin(p.x*.14+p.y*.073),cos(p.y*.18-p.x*.086));
    vec2 broad=waves(p*.00415+t*.0011);
    vec2 a=waves(p*.018+vec2(t*.0031,-t*.0021));
    vec2 b=waves(p.yx*vec2(.067,.046)+vec2(t*.004,-t*.002));
    vec2 c=waves(p*vec2(.156,.234)+vec2(-t*.015,.006*t));
    // Slope bands share the same travelling wave field as the hull foam.
    // A narrow distribution at a distance avoids aliasing; near the eye
    // capillary waves turn a straight reflection into broken streaks.
    float energy=.86+.41*uSwell;
    float haze=smoothstep(58.,348.,dist);
    vec2 longWave=.020*broad+.032*a;
    vec2 chop=.035*b+.018*c;
    vec2 slope=energy*(longWave+chop*(1.-.53*haze));
    #ifdef OPEN_STRAIT
      slope*=1.12;
    #endif
    vec3 n=normalize(vec3(slope.x,1.,slope.y));
    vec3 ray=reflect(-viewDir,n);
    float along=dot(slope,viewDir.xz);
    float across=dot(slope,vec2(viewMatrix[0].x,viewMatrix[2].x));
    float incidence=clamp(viewDir.y+along*.62,.01,1.);
    float f=pow(1.-incidence,4.45);
    vec2 projected=vReflect.xy/vReflect.w*.5+.5;
    vec2 wander=vec2(-across*(.19+.27*incidence),along*(.56+.185*haze));
    // Let reflected light roll into the border rather than producing an
    // undeformed seam where the bottom of the lens meets the water.
    #ifndef OPEN_STRAIT
      // Resolve the gantry with the longer waves. The short waves
      // still contribute to the specular normal above.
      vec2 objectSlope=energy*(longWave+.021*b*(1.-.53*haze));
      wander=vec2(-dot(objectSlope,vec2(viewMatrix[0].x,viewMatrix[2].x))*(.161+.23*incidence),
                  dot(objectSlope,viewDir.xz)*(.47+.161*haze));
    #endif
    vec2 uv=projected+wander*smoothstep(vec2(-.012),vec2(.034,.071),min(projected,1.-projected));
    float footprint=1.59+.90*incidence+1.23*haze;
    #ifdef OPEN_STRAIT
      footprint=2.95+.72*incidence+.96*haze;
    #endif
    // Hardware-filtered, premultiplied object radiance, one fetch. Bias
    // the footprint in texels with the size of the tier's planar map.
    footprint+=log2(float(textureSize(uMirror,0).x)/640.);
    vec4 reflection=textureLod(uMirror,clamp(uv,.001,.999),max(1.,footprint));
    // Integrate the sky over a wide lobe. An individual cloud edge cannot
    // reflect sharply in rippled salt water. Keep the sun's path separate.
    float alt=max(0.,viewDir.y+.84*along);
    float low=exp(-alt*6.9);
    float facing=max(0.,dot(normalize(ray.xz),normalize(uDir.xz)));
    float warm=smoothstep(.14,.82,uSun.r-uSun.b);
    float day=smoothstep(.78,2.7,uSunPower);
    float band=pow(facing,7.);
    vec3 diffuseSky=mix(uZenith*vec3(.92,.88,.89)+uHorizon*.046,
                        uHorizon*vec3(.87,.983,1.12)+uBank*.058,low);
    diffuseSky+=uSun*band*day*(.047+.39*low);
    vec3 deep=uSea*vec3(1.13,1.03,1.0);
    vec3 water=mix(deep,diffuseSky,.165+.495*f);
    float glimmer=smoothstep(-.31,.39,.58*b.x+.36*c.y+.37*a.y);
    float rough=.97+.09*glimmer+.046*a.x+.046*b.y;
    water*=rough;
    // Subsurface fill persists inside shadows. Blend the premultiplied
    // reflection directly, avoiding black fringes on spars and cables.
    float range=1.-.59*smoothstep(210.,790.,dist);
    float tint=.152+.47*f;
    float opacity=range*(.585+.274*f);
    #ifndef OPEN_STRAIT
      tint=.407+.33*f;
      opacity=range*(.797+.112*f);
    #endif
    float coverage=clamp(reflection.a,0.,1.);
    vec3 mirror=reflection.rgb*tint+coverage*deep*(.86-.44*f);
    water=water*(1.-coverage*opacity)+mirror*opacity*rough;
    float shining=clamp(dot(ray,uDir),0.,1.);
    float glitter=.38+.96*glimmer;
    float fire=(.078*pow(shining,59.)+1.89*pow(shining,884.))*glitter;
    float path=pow(facing,43.);
    float grazing=exp(-abs(alt-.108)*11.);
    vec3 glints=uSun*(uSunPower*fire+day*warm*(
        path*(.083+.18*glimmer)+grazing*(.027+.16*glimmer)*(.46+.54*f)));
    // A soft contact shadow follows the 11.3 m immersed half-beam,
    // the transom at −112 and Cape Lantern's narrowing bow at +120.
    // Use undistorted world coordinates so the shadow stays with the ship.
    float z=vWorld.z-uKeel;
    vec2 ends=clamp((vec2(z,-z)-vec2(86.,90.))/vec2(34.,22.),0.,1.);
    float beam=11.34-dot(ends*ends,vec2(10.31,5.69));
    float outside=length(max(vec2(abs(vWorld.x)-beam,max(z-120.,-112.-z)),0.));
    float shadow=exp(-outside*.243);
    water*=1.-.31*shadow;
    glints*=1.-.91*exp(-outside*.082);
    water+=glints*(1.-.94*smoothstep(.015,1.,coverage));
    water=mix(water,uHorizon*.61,smoothstep(186.,1580.,dist)*.52);
    if(uSunPower<1.&&p.x<0.){
      float light=echo(vec3(-18.4,31.41,4.03),ray,107.)+echo(vec3(-18.4,31.41,-4.03),ray,115.);
      float foam=exp(-length(p-vec2(-17.,3.))*.13);
      float warm=echo(vec3(-11.5,14.08,-6.7),ray,190.)
        +echo(vec3(-11.5,14.08,-20.1),ray,182.)
        +echo(vec3(-11.5,14.08,-33.5),ray,224.);
      water+=vec3(.055,.127,.19)*(light*1.46+foam*(.28+.28*b.x));
      water+=vec3(.47,.17,.042)*warm*(.67+.73*glimmer);
    }
    water=mix(water,uHorizon*.56,uFog*(1.-exp(-.012*dist)));
    gl_FragColor=vec4(water,1.);
    ${finish}
  }`;

// The water samples a lower-resolution, perspective-correct reflection.
// The sky and the wave normals stay animated independently of its refresh.
export function bay(full,scene,renderer,sim,light,wake,shared){
  const clouds=shared?.uCloud.value??new T.TextureLoader().load(resources.sky,wake);
  clouds.wrapS=T.RepeatWrapping;clouds.flipY=false;
  const mirror=new T.PerspectiveCamera(),mvp=new T.Matrix4();
  const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType;
  const target=new T.WebGLRenderTarget(640,360,{type,generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter,magFilter:T.LinearFilter});
  const uniforms={
    uTime:{value:0},uCloud:{value:clouds},uSlope:{value:shared?.uSlope.value??waveTile()},uSun:{value:light.sun.color},
    uSunPower:{value:light.sun.intensity},uDir:{value:light.direction},uZenith:{value:new T.Color()},
    uHorizon:{value:new T.Color()},uBank:{value:new T.Color()},uSea:{value:new T.Color()},
    uGate:{value:0},uFog:{value:0},uSwell:{value:.25},uKeel:{value:0},uMVP:{value:mvp},uMirror:{value:target.texture}
  };
  const sky=new T.Mesh(new T.SphereGeometry(1,32,18),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 vDir;
      void main(){
        vDir=position;
        vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=clip.xyww;
      }`,defines:shared?{OPEN_STRAIT:1}:{},fragmentShader:cloudsFS}));
  sky.frustumCulled=false;sky.renderOrder=50;full.add(sky);
  const sea=new T.Mesh(new T.PlaneGeometry(4100,4100),new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec3 vWorld; varying vec4 vReflect;uniform mat4 uMVP;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        vWorld=p.xyz; vReflect=uMVP*p;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,defines:shared?{OPEN_STRAIT:1}:{},fragmentShader:oceanFS}));
  sea.rotation.x=-Math.PI/2;full.add(sea);sea.renderOrder=11;
  const v=new T.Vector3(),lastPos=new T.Vector3(1e4,0,0);
  let job,updated=-10,oldMode,refresh=.34;
  return {
    uniforms,
    invalidate(){oldMode=null},
    configure(profile){
      refresh=profile.refresh;
      target.setSize(profile.mirror,profile.mirror*9/16);
      oldMode=null;
    },
    sync(time){
      const p=light.profile;
      uniforms.uTime.value=time;uniforms.uSunPower.value=light.sun.intensity;
      uniforms.uZenith.value.set(p.zenith);uniforms.uHorizon.value.set(p.horizon);
      uniforms.uBank.value.set(p.bank);uniforms.uSea.value.set(p.sea);
      uniforms.uGate.value=bankAt(sim.state.D,sim.state.t);
      uniforms.uFog.value=layerAt(sim.state.D.fog,time,1.59);uniforms.uSwell.value=sim.state.D.swell;
      if(job!==sim.state.D){job=sim.state.D;oldMode=null}
    },
    update(cam,mode,time,dock){
      this.sync(time);
      if(mode===oldMode&&cam.position.distanceToSquared(lastPos)<.18&&Math.abs(time-updated)<refresh&&mode!=='custom')return;
      if(mode==='spreader-detail'||mode==='floor')return;
      oldMode=mode;updated=time;lastPos.copy(cam.position);
      mirror.position.copy(cam.position);mirror.position.y*=-1;
      mirror.up.set(0,-1,0);
      cam.getWorldDirection(v);v.y*=-1;
      mirror.lookAt(v.add(mirror.position));mirror.updateMatrixWorld();
      mirror.projectionMatrix.copy(cam.projectionMatrix);
      mirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
      mvp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
      const bg=scene.background;
      sea.visible=sky.visible=false;scene.background=null;
      renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear();
      // In the cab the visible water is on the far side of the hull.
      // Only the island, shore, city, bridge and passing vessels can be
      // reflected in it. External lenses still reflect the entire berth.
      const bayOnly=mode==='cab'&&cam.position.x>-11;
      const shadow=renderer.shadowMap,dirty=shadow.needsUpdate;
      if(bayOnly){dock.visible=false;shadow.needsUpdate=false}
      renderer.render(scene,mirror);
      if(bayOnly){dock.visible=true;shadow.needsUpdate=dirty}
      renderer.setRenderTarget(null);
      sea.visible=sky.visible=true;scene.background=bg;
    }
  };
}
