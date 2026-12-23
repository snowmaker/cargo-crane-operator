import {windReading,sleeveAngle} from './breeze.js';
import {T,group,mesh} from './kit.js';
import {Fabric,paint} from './fabric.js';
import {rounded,fastener} from './fittings.js';

// A short, banded nylon wind indicator on the outside of the port mullion.
// Its five rings follow the same instantaneous gust as the cab anemometer.
export const windPivot=[-.956,-.228,-1.543];
export const windDial=[-.917,-.482,-1.199];
export function windCone(parent){
  // Match the inclined pane. Perspective at the left mullion otherwise
  // biases a hanging hem to the right even in a weak easterly.
  parent.rotation.x=-.36;
  const N=12,M=15,geo=new T.BufferGeometry(),verts=[],colors=[],ix=[];
  const orange=new T.Color(0xff5316),white=new T.Color(0xfff3cb);
  const stride=(N+1)*2;
  for(let j=0;j<M;j++){
    const col=(Math.floor(j/3)%2===0?orange:white);
    for(let a=0;a<=N;a++)for(let v=0;v<2;v++){
      verts.push(0,0,0);
      const k=a===0||a===N?.86:1;
      colors.push(col.r*k,col.g*k,col.b*k);
    }
    for(let a=0;a<N;a++){
      const i=j*stride+2*a;
      ix.push(i,i+1,i+2,i+2,i+1,i+3);
    }
  }
  const pos=new T.Float32BufferAttribute(verts,3);pos.setUsage(T.DynamicDrawUsage);
  geo.setIndex(ix);geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const cloth=mesh(parent,geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:.72,emissive:0xcb6033,emissiveIntensity:.115}));
  cloth.frustumCulled=false;
  const rim=mesh(parent,new T.TorusGeometry(.0285,.0014,6,24),0xdbb381);
  rim.rotation.order='ZXY';rim.rotation.y=Math.PI/2;
  const rows=Array.from({length:M+1},(_,j)=>j/M);
  return (time,wind)=>{
    const {direction}=windReading(wind);
    const strength=Math.min(1,Math.abs(wind)*9/15);
    parent.rotation.y=direction<0?Math.PI:0;
    // Integrate an inextensible centreline and rotate every cloth ring
    // perpendicular to its local tangent. Fixed at the mast, loose at the hem.
    let x=0,y=0;
    for(const [j,u] of rows.entries()){
      const wave=time*(4.6+4*strength)-u*6.2;
      const theta=sleeveAngle(direction?Math.abs(wind)*9:0,u)+(.012+.076*strength)*u*Math.sin(wave);
      if(!j)rim.rotation.z=-theta;
      const sin=Math.sin(theta),cos=Math.cos(theta);
      const radius=(.0281-.0169*u)*(1+.037*Math.cos(17*u+wave));
      const width=radius*(1-.51*(1-strength)*u);
      if(j>0){x+=cos*.184/M;y-=sin*.184/M}
      const z=(.001+.018*strength)*u*Math.sin(wave*.72);
      for(let a=0;a<=N;a++){
        const phi=a/N*Math.PI*2;
        const fold=1+.18*(1-strength)*u*Math.sin(4*phi+.76*Math.sin(6*u+wave));
        const dy=width*fold*Math.sin(phi);
        const p=[x+dy*sin,y+dy*cos,z+Math.cos(phi)*radius*fold];
        if(j<M)pos.setXYZ(j*stride+a*2,...p);
        if(j>0)pos.setXYZ((j-1)*stride+a*2+1,...p);
      }
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
  };
}
export function anemometer(shell){
  const unit=group(shell),frame=group(unit,...windDial),pipe=new Fabric();
  frame.rotation.order='YXZ';frame.rotation.y=.51;frame.rotation.x=-.29;
  rounded(frame,0x404543,0,0,0,.208,.113,.044,.01);
  rounded(frame,0x151d1e,0,0,.023,.191,.097,.011,.008);
  for(const s of [-1,1])for(const d of [-1,1])fastener(frame,s*.094,d*.044,.024,.006);
  pipe.beam(0x353431,[-1.093,-.52,-1.28],[-.95,-.49,-1.23],.035,.042);
  pipe.rod(0xd3d1ae,[-1.12,-.656,-1.543],[-1.12,-.157,-1.543],.0066);
  pipe.rod(0x393834,[-1.12,-.645,-1.543],[-1.12,-.569,-1.543],.0101);
  pipe.rod(0x4d5150,[-1.12,-.542,-1.543],[-1.074,-.517,-1.256],.007);
  pipe.rod(0x303e43,[-1.12,-.55,-1.543],[-1.12,-.529,-1.543],.0111);
  // Stand the swivel off the glass. Leave a clear strip of daylight
  // between the loose hem and the top edge of the dial in a calm.
  const [x,y,z]=windPivot;
  pipe.rod(0x2a3237,[-1.12,-.184,z],[-1.12,-.155,z],.011);
  pipe.rod(0xecaa2f,[-1.12,-.161,z],[-1.12,-.151,z],.0115);
  pipe.rod(0x879391,[-1.12,-.167,z],[x,-.167,z],.0048);
  pipe.rod(0x373b3c,[x,-.161,z],[x,-.19,z],.0076);
  pipe.rod(0xffaa22,[x,-.186,z],[x,-.195,z],.0081);
  for(const s of [-1,1]){
    pipe.rod(0x454547,[x,-.192,z],[x,y,z+.028*s],.0026,5);
    pipe.rod(0x34322c,[x,y,z+.026*s],[x,y,z+.034*s],.0047,7);
  }
  pipe.put(unit);
  const sock=windCone(group(unit,...windPivot));
  const tex=paint(384,164,()=>{}),c=tex.image.getContext('2d');
  tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
  mesh(frame,new T.PlaneGeometry(.174,.081),new T.MeshBasicMaterial({map:tex,toneMapped:false}),0,0,.0293);
  let last;
  function update(t,time,enabled){
    unit.visible=!!enabled;
    if(!enabled)return;
    sock(time,t.wind);
    const {knots:w,speed}=windReading(t.wind);
    if(w===last)return;
    last=w;
    c.fillStyle='#101a1e';c.fillRect(0,0,384,164);
    const accent=speed>14?'#ffb84e':'#a0ffd6';
    c.font='bold 37px Arial';c.fillStyle='#cfdcd1';c.fillText(w<0?'E  WIND':w?'W  WIND':'CALM',12,42);
    c.fillStyle=accent;c.font='bold 104px monospace';c.fillText(String(speed).padStart(2,'0'),10,146);
    c.font='bold 62px Arial';c.fillText('kt',151,144);
    if(!speed){tex.needsUpdate=true;return}
    c.save();c.translate(301,84);if(w<0)c.rotate(Math.PI);
    c.beginPath();c.moveTo(-43,0);c.lineTo(44,0);c.moveTo(10,-32);c.lineTo(44,0);c.lineTo(10,32);
    c.strokeStyle=accent;c.lineWidth=14;c.lineJoin='round';c.lineCap='round';c.stroke();c.restore();
    tex.needsUpdate=true;
  }
  return {update,resize(scale){unit.scale.x=scale}};
}

