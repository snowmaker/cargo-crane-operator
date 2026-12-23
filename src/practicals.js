// One draw per group of distant lenses. A sub-pixel core and faint halo
// remain occluded by solid scenery, including intervening crane girders.
import {T} from './kit.js';
import {otherCranes,boomTilt,masts} from './layout.js';
const red=0xff4219,pearl=0xffdf97,white=0xffecbf;
function lenses(parent,points){
  const vertices=[],colors=[],params=[];
  for(const [x,y,z,col,dia,level,pulse=0] of points){
    vertices.push(x,y,z);colors.push(...new T.Color(col).toArray());params.push(dia,level,pulse);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('lens',new T.Float32BufferAttribute(params,3));
  const u={pixels:{value:720},elapsed:{value:0},brightness:{value:1},shift:{value:0},layer:{value:0}};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexColors:true,uniforms:u,
    vertexShader:`
      attribute vec3 lens;
      uniform float pixels,elapsed,brightness,shift,layer;
      varying vec3 col;
      varying float gain;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        vec4 clip=projectionMatrix*viewMatrix*p;
        if(shift>.01&&clip.w>150.){
          vec4 base=projectionMatrix*viewMatrix*vec4(p.x,0.,p.z,1.);
          if(base.w>180.)clip.x=mix(clip.x,(base.x/base.w)*clip.w,shift);
        }
        gl_Position=clip;
        float s=lens.x*pixels*.5*projectionMatrix[1][1]/max(.1,clip.w);
        gl_PointSize=clamp(4.2+6.64*s,4.,29.);
        float blink=lens.z==0.?1.:.11+.89*smoothstep(.61,.91,cos(3.78*elapsed+lens.z));
        col=color;
        if(layer>.0)gl_PointSize*=1.19;
        float drift=sin(.246*elapsed+position.x*.014)*.23;
        float fog=clamp(layer*(1.+drift),0.,1.);
        gain=brightness*lens.y*blink*clamp(1.15*s,.24,1.)*(1.-.963*fog*fog)*mix(1.,1.46,smoothstep(0.,.34,layer));
        if(cameraPosition.y<0.)gain*=1.-.82*smoothstep(.09,.69,layer);
      }`,
    fragmentShader:`
      varying vec3 col;
      varying float gain;
      void main(){
        vec2 p=2.*gl_PointCoord-1.;
        float rr=dot(p,p);
        float alpha=min(1.,gain*(.194*exp(-rr*4.8)+.91*exp(-rr*54.)));
        gl_FragColor=vec4(col,alpha);
        #include <colorspace_fragment>
      }`});
  const field=new T.Points(geo,m);
  parent.add(field);
  field.onBeforeRender=renderer=>{u.pixels.value=renderer.getRenderTarget()?.height??renderer.domElement.height};
  return (time,sky,shift=0,fog=0,bank=0)=>{
    u.layer.value=fog;
    u.elapsed.value=time;u.shift.value=shift;
    u.brightness.value=(sky==='night'?3.3:sky==='day'?.15:1)*(1-.994*bank);
  };
}
export function channelLights(parent){
  const pts=[];
  for(let x=-396;x<387;x+=12.7){
    if(x>0&&x<93)continue;
    pts.push([x,x<0?19.33:19.99,x<0?-540:-536,pearl,.79,.69]);
  }
  for(const x of [-343,-231,-137,-25]){
    pts.push([x,54.5,-540.3,red,1.02,1.38,.5],[x,5.18,-537.4,white,.8,.92]);
  }
  pts.push([148,87,-546,red,1.08,1.61,.5],[34,53.1,-551,red,.98,1.27,1.58]);
  for(const [x,z] of [[-287,-540],[-81,-540],[225,-537]])pts.push(
    [x,15.51,z,0x45ffb9,1.1,1.46],[x,18.99,z,white,.98,.69]);
  for(let j=0;j<6;j++)pts.push([10+j*6,4.51,-480,pearl,.86,.9]);
  return lenses(parent,pts);
}
export function portLights(parent){
  const pts=[];
  for(const [z,x] of masts){
    for(const dir of [-1,1])for(let j=-1;j<=1;j++)
      pts.push([x+dir,27.84,z+j*1.24,white,.32,.73]);
    pts.push([x,28.42,z,red,.375,1.6,.5]);
  }
  for(const [index,z] of otherCranes.entries()){
    const angle=index===1?0:boomTilt;
    for(const side of [-1,1]){
      pts.push([20.48,51.82,z+side*4.96,red,.39,1.76,.51]);
      pts.push([15.75-36.88*Math.cos(angle)+1.17*Math.sin(angle),
        32.8+36.88*Math.sin(angle)+1.17*Math.cos(angle),z+4.35*side,red,.38,1.86,1.07]);
      for(let x of [17,33])pts.push([x,12.09,z+(side>0?18.8:-13.4),pearl,.29,.83]);
    }
  }
  return lenses(parent,pts);
}
