import {T,mesh} from './kit.js';
import {BW,TH} from './rounds.js';
import {nightWatch,sight,fade} from './visibility.js';

// Both orthographic views look through the working bay. Their camera z
// is an arbitrary modelling distance, so fog follows distance in the
// trolley plane from the near face of the suspended spreader or cargo.
export function watchGlass(parent,sim){
  const u={
    uSpan:{value:new T.Vector2()},uOrigin:{value:new T.Vector2()},uHead:{value:0},
    uCentre:{value:new T.Vector2()},uPlan:{value:0},uBank:{value:0},uRange:{value:5},uPhase:{value:0}
  };
  const mat=new T.ShaderMaterial({
    uniforms:u,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 vUv;
      void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 vUv;
      uniform vec2 uSpan,uOrigin,uCentre;
      uniform float uPhase,uBank,uRange,uHead,uPlan;
      // Warm/cool pairs sit at the in-world underside lamp positions.
      float spill(vec2 v){
        float depth=max(0.,-v.y);
        float width=1.13+.28*depth;
        vec2 q=vec2(v.x/width,v.y*.047);
        return (.65*exp(-dot(q,q))+.37*exp(-.067*dot(v,v)))*
          (1.-smoothstep(.1,1.8,v.y));
      }
      void main(){
        vec2 d=(vUv-.5)*uSpan+uOrigin;
        // Preserve the outline of the suspended load and spreader. Light
        // is scattered more strongly along rays to the sides and below.
        vec2 p=d;
        p.y-=clamp(p.y,0.,uHead);
        float dist=length(p);
        vec2 berth=(vUv-.5)*uSpan+uCentre;
        vec2 b=mix(d,berth*vec2(.128,.24),uPlan);
        float bend=sin(.62*b.x+uPhase*.163)+.5*sin(1.17*b.y-.137*uPhase);
        float drift=.44*sin(b.y+.31*b.x-uPhase*.39+bend*.42)
                   + .17*sin(1.69*b.y-.69*b.x+uPhase*.28+bend*.75)
                   + .39*sin(b.y*.28-b.x*.45+uPhase*.17+.74*bend);
        float night=uBank*(.935+.065*drift);
        float limit=uRange*mix(1.,1.72,uPlan);
        float beyond=smoothstep(.22,1.,dist/limit+.117*night*drift+.054*night*bend);
        float falloff=smoothstep(.47,1.,dist/limit);
        float mask=mix(.05+.072*night,.995,beyond);
        // Surface reflections back into the lens. Small amber and cool
        // LED lobes leave the central rear lock unobstructed.
        vec2 led=vec2(abs(d.x)-1.14,d.y-uHead-.14);
        float radius=dot(led,led);
        float glare=exp(-radius*.5)+.66*exp(-radius*7.);
        glare+=.14*exp(-13.*abs(led.y)-.59*abs(led.x));
        float halo=(.086+.36*night)*glare;
        float curtain=.5+.5*cos(2.5*vUv.x-.6*vUv.y-uPhase*.18);
        vec3 white=mix(vec3(.50,.59,.67),vec3(.83,.86,.87),night);
        vec3 overcast=mix(vec3(.105,.17,.248),vec3(.346,.412,.493),night);
        vec3 mist=mix(white,overcast,uPlan);
        mist+=(curtain-.5)*vec3(.116,.069,.025)+.046*drift;
        if(uPlan>.5){
          // Cold, shallow fog at the waterline, sodium spill through the
          // bank above it. Leave the high sill, trolley and stays in view.
          float low=1.-smoothstep(14.,34.,berth.y+2.7*drift);
          float deck=smoothstep(-9.,2.,berth.y);
          float dense=smoothstep(.018,.69,uBank);
          mask*=mix(.105,(.40+.515*low+.021*drift)*(.7+.30*deck),dense);
          vec2 v=berth-vec2(0.,31.48);
          float warm=spill(v-vec2(16.65,0.))+spill(v-vec2(5.,0.))+spill(v+vec2(8.,0.));
          float cool=spill(v-vec2(30.3,0.))+spill(v+vec2(18.4,0.));
          vec3 light=warm*vec3(.33,.212,.064)+cool*vec3(.142,.246,.31);
          mist=mix(vec3(.152,.221,.305),vec3(.352,.405,.447),.45+drift*.19);
          mist+=vec3(.075,.039,.023)*bend*.28+light*(.83+.22*drift);
          mist+=.095*smoothstep(2.,21.,berth.y)*(1.-smoothstep(20.,32.,berth.y));
          mist*=.49+.51*deck;
        }
        vec3 glow=mix(vec3(1.,.82,.47),vec3(.78,.925,1.),smoothstep(-.35,.45,d.x));
        mist=mix(mist,glow,min(1.,halo/(.0001+mask+halo)));
        gl_FragColor=vec4(mist,min(.998,mask+halo*(1.-.88*falloff)));
      }`
  });
  const veil=mesh(parent,new T.PlaneGeometry(2,2),mat);
  veil.renderOrder=200;veil.frustumCulled=false;veil.visible=false;
  return (cam,section,close,t)=>{
    const {D,t:clock}=sim.state;
    const enabled=nightWatch(D);
    veil.visible=section&&enabled;
    t.markFade=1;
    if(!enabled)return;
    const {range,bank}=sight(D,clock);
    // Paint the instructional outline only when the observer can
    // resolve the fittings. The searchlight itself is never a waypoint.
    t.markFade=1-fade(2.3,Math.min(4.2,range),Math.hypot(t.dx,t.dz));
    if(!section)return;
    u.uPhase.value=clock;
    u.uSpan.value.set(cam.right-cam.left,cam.top-cam.bottom);
    u.uCentre.value.set(cam.position.x,cam.position.y);
    u.uOrigin.value.set(cam.position.x-t.h.x,cam.position.y-t.bottom-(close?.45+.146:0));
    u.uPlan.value=close?0:1;u.uHead.value=(t.o?.h||0)+.32;
    u.uBank.value=bank;u.uRange.value=range;
  };
}

// Fit every stack, including the wrong ones, with the same small lamps.
// The halo is rendered in one depth-tested draw. It does not reveal which
// cargo is on the card. World locations include the working bay's roll.
export function platformLights(parent,sim){
  const N=64,pos=new T.BufferAttribute(new Float32Array(N*3),3);
  const kind=new T.BufferAttribute(new Float32Array(N),1);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',pos);geo.setAttribute('kind',kind);
  const pixels=new T.Vector4();
  const u={uHeight:{value:720},uGate:{value:0}};
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,
    vertexShader:`
      uniform float uHeight,uGate;
      attribute float kind;
      varying float vFlux,vKind;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        float unit=uHeight*.5*projectionMatrix[1][1]/max(.1,gl_Position.w);
        gl_PointSize=clamp((1.22+2.45*uGate)*unit,3.,146.);
        float density=projectionMatrix[2][3]==0.?0.:(.027+.067*uGate);
        vFlux=(.67+.26*uGate)*exp(-density*max(0.,-mv.z-6.));
        vKind=kind;
      }`,
    fragmentShader:`
      varying float vFlux,vKind;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float d=dot(p,p);
        float amount=.132*exp(-4.5*d)+.42*exp(-44.*d)+1.45*exp(-338.*d);
        vec3 hue=mix(vec3(1.,.564,.154),vec3(.565,.817,1.),vKind);
        gl_FragColor=vec4(hue+.35*exp(-220.*d),amount*vFlux);
      }`
  });
  const lamps=new T.Points(geo,mat);
  lamps.frustumCulled=false;lamps.renderOrder=6;lamps.visible=false;
  lamps.onBeforeRender=renderer=>{u.uHeight.value=renderer.getCurrentViewport(pixels).w};
  parent.add(lamps);
  return ()=>{
    const r=sim.state,{D}=r;
    lamps.visible=nightWatch(D);
    if(!lamps.visible)return;
    u.uGate.value=sight(D,r.t).bank;
    let n=0;
    function add(x,y,z,id){pos.setXYZ(n,x,y,z);kind.setX(n,id);n++}
    for(let c=-4;c<=4;c++){
      const level=r.deck[c].length;
      if(!level&&Math.abs(c)<=1&&r.covers[1].where==='off')continue;
      for(const sign of [-1,1]){
        const p=sim.toW(BW*c+sign*1.03,10.2+TH*level+.066);
        add(p.x,p.z,6.158,0);add(p.x,p.z,-6.13,0);
      }
    }
    for(const s of [-1,1]){
      const p=sim.toW(11.54*s,11.17);
      add(p.x,p.z,6.45,1);add(p.x,p.z,-6.45,1);
    }
    for(const truck of r.trucks){
      if(!truck.present||truck.leaving)continue;
      for(const s of [-1,1])for(const end of [-1,1])
        add(truck.x+1.09*s,4.692+(truck.obj?.h||0),end*6.18,1);
    }
    pos.needsUpdate=kind.needsUpdate=true;geo.setDrawRange(0,n);
  };
}
