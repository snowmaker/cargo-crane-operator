import {bakeArt} from './paint.mjs';
import {makeStructure} from '../src/gantry.js';
import {otherCranes,boomTilt,masts,yardLayout} from '../src/layout.js';
import {weather} from '../src/light.js';
const [x,y,z]=weather.dawn.direction,sx=-x/y,sz=-z/y;
function shadowGeometry(tilt){
  const pieces=makeStructure(false,tilt),tris=[];
  for(const key of Object.keys(pieces)){
    const {p,i}=pieces[key],v=[];
    for(let q=0;q<p.length;q+=3){
      let X=p[q],Y=p[q+1],Z=p[q+2];
      if(key==='arm'){
        const c=Math.cos(tilt),s=Math.sin(tilt),a=X;
        X=15.75+c*a+s*Y;Y=32.8-s*a+c*Y;
      }
      v.push([X+sx*(Y-3),Z+sz*(Y-3)]);
    }
    for(let k=0;k<i.length;k+=3){
      if(i.slice(k,k+3).every(idx=>v[idx][0]<12))continue;
      tris.push([...v[i[k]],...v[i[k+1]],...v[i[k+2]]]);
    }
  }
  return tris;
}
const down=shadowGeometry(0),up=shadowGeometry(boomTilt);
function draw({up,down,loc,masts,yard,sx,sz,quality}){
  const c=document.createElement('canvas');c.width=1536;c.height=3072;
  const ctx=c.getContext('2d',{alpha:false});
  ctx.fillStyle='white';ctx.fillRect(0,0,1536,3072);
  ctx.scale(8,6);ctx.translate(-12,256);
  const polygon=(color,...pts)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
    for(let j=2;j<pts.length;j+=2)ctx.lineTo(pts[j],pts[j+1]);ctx.fill();
  };
  for(const [x,z,h] of yard){
    const a=x-1.224,b=x+1.224,t=z-6.06,e=z+6.06,dx=sx*h*2.6,dz=sz*h*2.6;
    polygon('#202020',a+dx,t+dz,a,t,b,t,b,e,b+dx,e+dz,a+dx,e+dz);
  }
  for(const [z,x] of masts){
    const h=25;polygon('#494949',x-.19,z,x+.19,z,x+.12+h*sx,z+h*sz,x-.12+h*sx,z+h*sz);
    ctx.fillStyle='#333';ctx.fillRect(x+h*sx-2,z+h*sz-.6,4,1.2);
  }
  for(let i=0;i<loc.length;i++){
    ctx.save();ctx.translate(0,loc[i]);
    for(let p of (i===1?down:up))polygon('#202020',...p);
    ctx.restore();
  }
  return c.toDataURL('image/webp',quality);
}
await bakeArt('yard-shadows',draw,{up,down,sx,sz,loc:otherCranes,masts,yard:yardLayout()},.93);
