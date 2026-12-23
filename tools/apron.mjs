import {SERVICE} from '../src/rounds.js';
import {bakeArt} from './paint.mjs';

// 3 cm per texel on the apron, with a separate repeat for the yard.
function draw({quality,lanes}){
  const c=document.createElement('canvas');
  c.width=3072;c.height=2048;
  const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true});
  let seed=5451;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const r=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
  function path(col,width,p,loop=false){
    ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();
    ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);
    if(!width){ctx.closePath();ctx.fillStyle=col;ctx.fill()}else ctx.stroke();
  }
  const yellow='#eebe55',cream='#eadcba',fog='#eff3d0',red='#b85b38';
  function stripe(x,width,step,col,edge=true){
    if(edge)for(let s of [0,width-.09])r(col,x+s,-32,.09,64);
    for(let z=-34;z<=32;z+=step)path(col,.17,[[x,z],[x+width,z+width*.67]]);
  }
  function mark(txt,x,z,size,col,width){
    ctx.fillStyle=col;ctx.font='900 '+size+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,x,z,width);
  }
  function arrow(x,z,ink){
    r(ink,x-.125,z-.57,.25,1.86);
    path(ink,0,[[x,z-1.82],[x+.76,z-.28],[x-.76,z-.28]]);
  }
  ctx.scale(32,32);ctx.translate(-12,32);
  r('#8e877b',12,-32,96,64);
  for(let x=12;x<108;x+=4){
    for(let z=-32;z<32;z+=4){
      const light=rand()>.5?'238,227,209':'29,25,20';
      r('rgba('+light+','+rand()*.096+')',x,z,4,4);
      r('#2b262348',x,z,4,.046);r('#fff7ee34',x,z+.052,4,.026);
      r('#312a295a',x,z,.044,4);
      if(rand()<.17)r('#554f493d',x+.33,z+.4,2.53,1.7);
    }
  }
  r('#e1cfac',12,-32,1.24,64);r('#a25036',13.21,-32,.13,64);
  r('#64665f',13.39,-32,1.96,64);r(cream,13.46,-32,.095,64);r(cream,15.13,-32,.08,64);
  for(let z=-32;z<32;z+=8){
    mark('↑',14.31,z+4,1.62,'#ddd6b8',1.7);
    for(let i=0;i<6;i++)r('#5e584e',15.49,z+.096*i,.33,.053);
  }
  r('#62605d',16,-32,18,64);
  for(let x of [17,33]){
    r('#393939',x-.51,-32,1.09,64);
    r('#978c7d',x-.47,-32,.93,64);
    r('#28292b',x-.23,-32,.46,64);
    for(let j of [-1,1]){
      r('#a16340',x+j*.185-.049,-32,.1,64);
      r(yellow,x+j*1.03-.049,-32,.098,64);
    }
    for(let z=-32;z<32;z+=1.6)r('#383b39',x-.44,z,.9,.175);
  }
  for(let x of [18.5,22.5,26.5,30.5]){
    const outer=x===18.5||x===30.5;
    for(let z=-32;z<32;z+=4)r(outer?yellow:cream,x-.081,z+.72,.162,outer?4:2.56);
  }
  const fade=ctx.createLinearGradient(18,0,31,0);
  fade.addColorStop(0,'#2d272144');fade.addColorStop(.5,'#2922220b');fade.addColorStop(1,'#3b25214a');
  r(fade,18,-32,13,64);
  stripe(30.61,1.16,1.23,yellow);stripe(34.17,1.58,1.29,cream);
  for(const [lane,x] of [20.5,24.5,28.5].entries()){
    for(const d of [-1,1]){
      r('#27242262',x+d*1.02-.249,-32,.5,64);r('#23201d4b',x+d*1.02-.347,-32,.69,64);
      for(let j=0;j<109;j++){
        const a=x+d*1.01+rand()*.63-.31,b=rand()*64-32;
        r('#221e1b14',a,b,.031+rand()*.28,rand()*4.06);
      }
    }
    r('#655c5383',x-1.65,-6.6,3.3,13.24);
    for(const d of [-1,1]){
      r(yellow,x-1.56,6.43*d-.066,3.12,.132);
      for(const s of [-1,1]){
        r(cream,x+s*1.47-.092,5.69*d-.54,.184,1.09);
        r(cream,x+s*1.07-.47,6.18*d-.094,.94,.189);
      }
      r('#393c3a87',x-1.18,9*d-1.39,2.36,2.87);
      mark(lane+1,x,9*d+.13,2.78,cream,1.61);
    }
    arrow(x,15.1,cream);arrow(x,-14.5,cream);arrow(x,-25.5,cream);
    for(let k=0;k<16;k++)r(cream,x-1.64+k*.21,21.86,.135,1.59);
  }
  // Keep the pavement between the back rail and the service road free
  // of wheel tracks, arrows and center stripes. It holds the hatch panel.
  r('#827c71',35.9,-32,7.18,64);
  for(let z=-32;z<32;z+=8)r('#28271d77',35.9,z,7.18,.042);
  r('#625e5d',43.14,-32,7.2,64);
  for(let z=-32;z<32;z+=4){
    for(let x of [43.19,50.16])r(cream,x,z,.16,4);
    for(let x of [46.58,46.82])r(yellow,x,z,.111,2.45);
    for(let x of [43.77,45.63,47.28,49.22])r('#3c37342b',x,z,.74,4);
  }
  for(let z=-24;z<=24;z+=16){
    for(const [i,x] of lanes.entries()){
      ctx.save();ctx.translate(x,z);if(i)ctx.rotate(Math.PI);
      ctx.scale(.73,1);arrow(0,0,cream);ctx.restore();
    }
  }
  for(let x of [50.35,64,79,94]){
    stripe(x,1,1.26,yellow);
    for(let z=-32;z<32;z+=12.8)r('#f0d397ba',x+1,z,11.98,.11);
    r('#e0c788b0',x+12.89,-32,.12,64);
  }
  for(let i=0;i<680;i++){
    const x=12+96*rand(),z=64*rand()-32,radius=.08+rand()**3*2.45;
    const g=ctx.createRadialGradient(x,z,.019,x,z,radius);
    g.addColorStop(0,rand()<.45?'#48251435':'#1a18153e');g.addColorStop(1,'#1c140b00');
    r(g,x-radius,z-radius,2*radius,2*radius);
  }
  for(let i=0;i<198;i++){
    const x=rand()*96+12,z=rand()*64-32,p=[[x,z]];
    let k=rand()-.5;
    for(let j=0;j<6;j++)p.push([x+j*k+rand()*.29,z+j*.292+rand()*.2]);
    path('#231d1952',.018+rand()*.035,p);
  }
  for(let j=0;j<19100;j++)r(rand()<.5?'#29231d34':'#e4c99832',12+rand()*96,rand()*64-32,.025+rand()*.096,.027+rand()*.097);
  const d=ctx.getImageData(0,0,c.width,c.height);
  for(let i=0;i<d.data.length;i+=4){
    const n=(rand()-.5)*26;
    d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n;
  }
  ctx.putImageData(d,0,0);
  return c.toDataURL('image/webp',quality);
}
await bakeArt('apron',draw,{lanes:SERVICE},.76);
