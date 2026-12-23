import {offsetText,station} from './readout.js';
import {T,mesh,group,rng} from './kit.js';
import {paint} from './fabric.js';
import {button,turn,rounded,coating} from './fittings.js';
const deg=Math.PI/180;
const scaleMark=5.76; // 40 degrees of swing on a 230.4 degree sweep.
function paper(){
  return paint(512,512,(c,w,h)=>{
    const r=rng(687);
    const card=c.createRadialGradient(295,268,12,256,256,257);
    card.addColorStop(0,'#fbe4a9');card.addColorStop(.68,'#e1c08a');
    card.addColorStop(.86,'#d4ae73');card.addColorStop(.959,'#b98d52');card.addColorStop(1,'#614a37');
    c.fillStyle=card;c.fillRect(0,0,w,h);
    for(let i=0;i<14290;i++){
      c.fillStyle=r()>.5?'#f9e6a722':'#3c1b0e16';
      c.fillRect(w*r(),h*r(),1+r(),1+r());
    }
    c.translate(256,256);
    const ink='#281e17';
    function arc(a,b,r,w,col){
      c.beginPath();c.arc(0,0,r,a*scaleMark*deg-Math.PI/2,b*scaleMark*deg-Math.PI/2);
      c.strokeStyle=col;c.lineWidth=w;c.stroke();
    }
    arc(-20,20,222,3,ink);
    arc(-20,-11.2,231,15,'#a6371c');arc(11.2,20,231,15,'#a6371c');
    arc(-11,-6.2,231,15,'#cb740b');arc(6.2,11,231,15,'#cb740b');
    arc(-6,6,231,15,'#295948');
    for(let k=-20;k<=20;k++){
      c.save();c.rotate(k*scaleMark*deg);
      c.fillStyle=ink;
      const major=k%5===0;
      const width=major?8:4;
      c.fillRect(-width/2,-221,width,major?36:19);c.restore();
      if(major){
        c.font='900 40px Arial';c.textAlign='center';c.textBaseline='middle';
        if(Math.abs(k)>=15)c.fillStyle='#6b2b18';else c.fillStyle=ink;
        c.fillText(Math.abs(k),Math.sin(k*scaleMark*deg)*151,-Math.cos(k*scaleMark*deg)*151+3);
      }
    }
    c.fillStyle=ink;c.font='900 42px Arial';
    c.fillText('SWAY',0,114);c.font='bold 34px Arial';c.fillText('L     °     R',0,158);
    c.fillStyle='#284338';c.fillRect(-5,-249,10,48);
  });
}
function needle(g){
  const fixed=new T.MeshBasicMaterial({map:paper(),toneMapped:false});
  mesh(g,new T.CircleGeometry(.0691,72),fixed,0,0,.0269);
  const hub=group(g,0,0,.03);
  const blade=new T.Shape();
  blade.moveTo(-.002,0);blade.lineTo(-.00125,.061);blade.lineTo(0,.065);
  blade.lineTo(.00125,.061);blade.lineTo(.002,0);blade.lineTo(.0036,-.014);blade.lineTo(-.0036,-.014);
  blade.closePath();
  const geo=new T.ShapeGeometry(blade);
  const shade=mesh(hub,geo,new T.MeshBasicMaterial({color:0x32160a,transparent:true,opacity:.32,depthWrite:false}),-.0028,-.002,-.0019);
  const ink=new T.MeshBasicMaterial({color:0x1d1a15,toneMapped:false});
  mesh(hub,geo,ink);
  // The moving blade has a dark rim so the amber enamel stays legible
  // against the original cream gauge. A separate lens sits below SWAY.
  const light=new T.MeshBasicMaterial({toneMapped:false});
  mesh(hub,geo,light,0,0,.00048).scale.set(.72,.966,1);
  const lensRing=new T.MeshBasicMaterial({color:0x331f17,toneMapped:false});
  mesh(g,new T.CircleGeometry(.0073,28),lensRing,0,-.055,.0278);
  const bulb=new T.MeshBasicMaterial({toneMapped:false});
  mesh(g,new T.CircleGeometry(.0056,28),bulb,0,-.055,.0281);
  const bloom=paint(64,64,c=>{
    const core=c.createRadialGradient(32,32,0,32,32,32);
    core.addColorStop(0,'#fffffffa');core.addColorStop(.27,'#ffffffc9');
    core.addColorStop(.54,'#ffffff52');core.addColorStop(1,'#ffffff00');
    c.fillStyle=core;c.fillRect(0,0,64,64);
  });
  const flare=mesh(g,new T.PlaneGeometry(.047,.047),new T.MeshBasicMaterial({
    map:bloom,transparent:true,depthWrite:false,toneMapped:false
  }),0,-.055,.038);
  flare.renderOrder=11;
  const buttonHub=turn(g,coating(0x302e2a,.2,.67),0,0,.03,
    [[0,-.001],[.0099,-.001],[.01,.002],[.008,.005],[.004,.006],[0,.006]],32);
  buttonHub.rotation.x=Math.PI/2;
  const lens=paint(256,256,c=>{
    const w=c.createLinearGradient(145,0,107,237);
    w.addColorStop(0,'#fff4c056');w.addColorStop(.39,'#fff0b40b');
    w.addColorStop(.43,'#ffe9b80b');w.addColorStop(.44,'#ffffff00');w.addColorStop(1,'#e5853920');
    c.fillStyle=w;c.fillRect(0,0,256,256);
  });
  const front=mesh(g,new T.CircleGeometry(.0691,64),new T.MeshBasicMaterial({map:lens,toneMapped:false,transparent:true,depthWrite:false}),0,0,.037);
  front.renderOrder=10;
  let previous=-1;
  return (phi,tier)=>{
    hub.rotation.z=T.MathUtils.clamp(-phi*scaleMark,-2.074,2.074);
    if(tier===previous)return;
    previous=tier;
    ink.color.setHex([0x1d1a15,0x633109,0x671006][tier]);
    light.color.setHex([0x292620,0xffa000,0xff2414][tier]);
    bulb.color.setHex([0x563123,0xffcc25,0xff1006][tier]);
    flare.visible=tier>0;
    flare.material.color.setHex(tier===2?0xff2112:0xfba512);
    flare.material.opacity=tier===2?.86:.55;
  };
}
function lcd(pedestal){
  const texture=paint(448,276,()=>{}),c=texture.image.getContext('2d');
  texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  const panel=mesh(pedestal,new T.PlaneGeometry(.161,.101),new T.MeshBasicMaterial({map:texture,toneMapped:false}),0,.001,.02947);
  const background=c.createLinearGradient(0,0,63,276);
  background.addColorStop(0,'#0d1718');background.addColorStop(.54,'#243537');background.addColorStop(1,'#0b1718');
  let last;
  function text(str,x,y,size,color,font='Arial',align='left',width=388){
    c.font='bold '+size+'px '+font;c.textAlign=align;c.fillStyle=color;
    c.fillText(str,x,y,width);
  }
  return (t,r)=>{
    const msg=t.metres?offsetText(t):station(r.xt).tag.toUpperCase();
    const weight=t.o?.wt??0;
    const id=[msg,weight,t.metres,t.aligned,t.ready,t.wide,r.swing.tier].join(',');
    if(id===last)return;
    last=id;
    const amber=t.wide?'#ff8867':(t.ready||t.metres&&t.aligned)?'#88ffca':'#ffd16a',writing='#cad7ca';
    c.fillStyle=background;c.fillRect(0,0,448,276);
    text(t.metres?'Δx   TO TARGET':'TROLLEY',22,53,40,writing);
    const led=[amber,'#ffad18','#ff301c'][r.swing.tier];
    c.shadowColor=led;c.shadowBlur=r.swing.tier?24:0;
    c.fillStyle=led;c.beginPath();c.arc(410,37,r.swing.tier?17:12,0,Math.PI*2);c.fill();
    c.shadowBlur=9;c.shadowColor=amber+'44';
    if(t.metres){
      text(msg,352,152,94,amber,'monospace','right',340);
      text('m',371,151,62,amber);
    }else text(msg,23,151,90,amber,'monospace','left',397);
    c.shadowBlur=0;c.fillStyle='#91a696';c.fillRect(23,178,402,2);
    text('LOAD',22,242,46,writing);
    text(String(weight)+' t',423,245,69,t.o?'#a3ffdd':'#f5eed0','monospace','right',226);
    texture.needsUpdate=true;
  };
}
export function instruments({g,pedestal}){
  const swing=needle(g),readout=lcd(pedestal);
  return (sim,t)=>{swing(sim.state.phi,sim.state.swing.tier);readout(t,sim.state)};
}
