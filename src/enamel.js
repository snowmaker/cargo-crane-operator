import {T,rng} from './kit.js';
import {bakedLight,colorOf} from './fabric.js';

// Two-part marine enamel. The white is shared between the weather deck,
// trolley and operator station. Large plates take their tint from the sky.
export const craneWhite=0xe2e9eb;
export const enamel=bakedLight(new T.MeshStandardMaterial({
  vertexColors:true,roughness:.342,metalness:.136
}));

// Draw a few long translucent water tracks in a repeating 9 by 7 metre
// strip. There is no isotropic grain. Mip levels integrate the thin runs
// when the next crane is only a handful of pixels across.
function rainFilm(){
  const W=1024,H=64,bytes=new Uint8Array(W*H),random=rng(9282);
  for(let j=0;j<72;j++){
    const cx=Math.floor(random()*W),cy=Math.floor(random()*H);
    const w=1.2+random()**3*8,h=5+random()*25,strength=28+random()*152;
    for(let y=-Math.floor(h);y<h;y++){
      const a=Math.sqrt(1-y*y/(h*h)),r=(1+y/h*.45)*w;
      for(let x=-Math.floor(r);x<=r;x++){
        const k=(cx+x+W)%W+W*((cy+y+H)%H);
        bytes[k]=Math.max(bytes[k],strength*a*(1-x*x/(r*r))**2);
      }
    }
  }
  const m=new T.DataTexture(bytes,W,H,T.RedFormat);
  m.generateMipmaps=true;m.needsUpdate=true;
  m.wrapS=m.wrapT=T.RepeatWrapping;
  m.minFilter=T.LinearMipMapLinearFilter;m.magFilter=T.LinearFilter;
  return m;
}
const tracks=rainFilm();
const before=enamel.onBeforeCompile;
enamel.customProgramCacheKey=()=>'marine-enamel-v1';
enamel.onBeforeCompile=function(shader,...args){
  before.call(this,shader,...args);
  shader.uniforms.uRuns={value:tracks};
  const vary='varying vec2 vLip; varying vec3 vPlate; varying float vWall;\n';
  shader.vertexShader=vary+'attribute vec2 rim;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vLip=rim;
    vPlate=position;
    vWall=1.-abs(normal.y);
  `);
  shader.fragmentShader=vary+'uniform sampler2D uRuns;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uv=vec2(vPlate.x+.93*vPlate.z,vPlate.y);
      float bloom=.014*sin(dot(vPlate,vec3(.57,1.04,.87)))+.008*cos(dot(vPlate,vec3(-1.77,1.43,.41)));
      float streak=texture2D(uRuns,uv/vec2(9.,7.)).r*vWall;
      vec2 px=max(fwidth(vLip),vec2(.00005));
      vec2 e=min(vLip,1.-vLip)/px;
      float edge=(1.-smoothstep(0.,1.37,min(e.x,e.y)))*(1.-smoothstep(.12,.6,max(px.x,px.y)));
      diffuseColor.rgb*=1.+bloom-streak*vec3(.107,.132,.157);
      diffuseColor.rgb+=vec3(.87,.96,1.)*edge*(.030+.125*diffuseColor.r);
    `)
    .replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec3 glossRay=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
      float horizon=1.-smoothstep(.0,.45,abs(glossRay.y-.06));
      float glancing=pow(1.-clamp(dot(geometryViewDir,normal),0.,1.),3.);
      reflectedLight.indirectSpecular+=reflectedLight.indirectDiffuse*vec3(.77,.92,1.1)*
        (.024+.104*horizon+.39*glancing);
    `);
};

// A run begins at a specific fastener or weld. Two tapered half-strips
// fade to the base paint on three sides, sharing the assembly's AO buffer.
// P(u,drop) follows a raked panel, with u directed right from the outside.
export function bleed(f,P,paint,width,fall,k=1){
  const base=colorOf(paint),rust=colorOf(0x926445);
  const p=P(0,0),q=P(width,0),b=P(0,fall);
  const normal=new T.Vector3().subVectors(new T.Vector3(...q),new T.Vector3(...p))
    .cross(new T.Vector3().subVectors(new T.Vector3(...p),new T.Vector3(...b))).normalize().toArray();
  const first=f.vertices;
  for(const [t,w,a] of [[0,1,.992],[.23,.74,.54],[1,.22,0]]){
    const c=base.map((v,i)=>v+(rust[i]-v)*a*k);
    for(const side of [-1,0,1])f.vertex(P(width*(side*w+t*.21),fall*t),normal,side?base:c);
  }
  for(let offset of [0,1,3,4]){
    const i=first+offset;
    f.i.push(i,i+3,i+1,i+3,i+4,i+1);
  }
}
