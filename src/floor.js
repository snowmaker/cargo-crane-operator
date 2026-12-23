// Laminated floor panel in the near cab lens. +X always points landside.
import {T,group,mesh,rng} from './kit.js';
import {Fabric,paint,label} from './fabric.js';
const rubber=0x171c1d, rim=0x946429, amber=0xf2b53f, steel=0x666b68;
const signs=[-1,1];
function guard(){
  const f=new Fabric('cab-floor');
  for(const d of signs){
    f.box(0x323537,d*1.255,-.026,0,.808,.089,1.66);
    f.box(0x232728,0,-.03,.776*d,2,.083,.311);
    for(const [off,h,w,c] of [[-.045,-.046,.027,0x48777b],[-.027,-.024,.022,rubber],[-.015,-.018,.017,steel],[.009,0,.053,rubber],[.046,.013,.05,rim],[.05,.04,.043,amber],[.088,.04,.035,0x323331]]){
      f.box(c,d*(.845+off),h,0,w,.036,1.25+off*2);
      f.box(c,0,h,d*(.605+off),1.693+off*2,.036,w);
    }
    for(let i=-4;i<=4;i++){
      const x=i*.205;
      for(const [h,c,r] of [[.06,0x764e26,.013],[.062,steel,.0103],[.064,0xaca68c,.0085]]){
        f.rod(c,[x,h,.655*d],[x,h+.004,.655*d],r,6);
        if(Math.abs(i)<4)f.rod(c,[d*.895,h,x*.91],[d*.895,h+.004,x*.91],r,6);
      }
      f.box(0x403b35,x,.069,.655*d,.012,.001,.003);
    }
    // Ribbed rubber heel boards, kick plates and inset striped edging.
    for(let i=0;i<13;i++)f.box(0x4a4c4b,d*(.979+i*.039),.02,-.034,.019,.02,1.546);
    f.box(rubber,d*.979,.044,.316,.143,.085,.47);
    for(let k=0;k<9;k++)f.box(steel,d*.981,.082,.117+.049*k,.133,.023,.014);
    f.box(0x292928,d*1.176,.032,0,.122,.026,1.491);
    f.box(0x4d463e,d*1.237,.043,0,.011,.021,1.491);
    for(let s of signs){
      f.box(0x282723,d*.934,.046,.427*s,.061,.06,.151);
      for(let k of signs)f.rod(0xada187,[d*.934,.076,.427*s+.051*k],[d*.934,.086,.427*s+.051*k],.011,6);
      f.rod(0x282723,[d*.934,.076,.427*s],[d*.934,.155,.427*s],.022,9);
      f.rod(amber,[d*.934,.15,.427*s],[d*1.095,.15,.427*s],.016,9);
      f.rod(rubber,[d*.969,.15,.427*s],[d*1.091,.15,.427*s],.021,9);
    }
    for(let i=-8;i<9;i++){
      f.beam(0xc08327,[d*1.212,.045,i*.078-.03],[d*1.13,.045,i*.078+.016],.004,.035,[0,0,1]);
    }
    for(const s of signs){
      f.beam(rubber,[d*.696,-.027,s*.571],[d*.811,-.027,s*.454],.039,.057,[0,0,1]);
      f.beam(steel,[d*.714,-.017,s*.582],[d*.819,-.017,s*.477],.016,.048,[0,0,1]);
    }
  }
  return f;
}
export function bakeParts(){guard().geometry()}
export function floorPanel(parent){
  const root=group(parent,0,-1.354,.135);
  const marks=paint(1792,1248,(c,w,h)=>{
    const rand=rng(46);
    const g=c.createRadialGradient(w/2,h/2,133,w/2,h/2,1070);
    g.addColorStop(0,'#5fb1d903');g.addColorStop(.64,'#78c7cc13');g.addColorStop(.94,'#1a454a64');g.addColorStop(1,'#122f37ac');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.save();c.transform(1,0,-.58,1,0,0);
    for(const [x,dx] of [[192,541],[772,43],[1808,121],[1955,376]]){
      c.fillStyle='#beddfa11';c.fillRect(x,0,dx,h);
      c.fillStyle='#fef1cf2c';c.fillRect(x,0,2.6,h);
    }
    c.restore();
    for(let i=0;i<3400;i++){
      const x=rand()*w,y=rand()*h;
      if(x>220&&x<w-220&&y>146&&y<h-156&&rand()<.96)continue;
      c.strokeStyle=rand()<.46?'#191e2153':'#eee3d739';c.lineWidth=.38+1.65*rand();
      c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()**7*24,y+rand()*5);c.stroke();
    }
    c.fillStyle='#fff9dfc7';c.font='bold 18px monospace';c.fillText('LAMINATED    •    3 PLY    /    58',176,h-67);
    c.fillStyle='#f6f4d493';c.fillRect(167,h-55,395,2);
    for(let d of signs){
      c.save();c.translate(w/2,h/2);c.scale(d,d);
      for(let j=-2;j<=2;j++)c.fillRect(j*56-2,h*.5-44,4,j?15:33);
      c.fillRect(w*.5-71,-2,46,4);c.restore();
    }
  });
  guard().put(root);
  const layer=mesh(root,new T.PlaneGeometry(1.686,1.191),new T.MeshBasicMaterial({
    map:marks,transparent:true,toneMapped:false,depthWrite:false}),0,-.032,0);
  layer.rotation.x=-Math.PI*.5;
  const legend=paint(640,85,(c,w,h)=>{
    c.fillStyle='#282923';c.fillRect(0,0,w,h);
    c.strokeStyle='#b1ac94';c.lineWidth=2;c.strokeRect(4,4,w-8,h-8);
    c.fillStyle='#ffe4aa';c.font='bold 48px monospace';c.textAlign='center';
    c.fillText('←  BAY       QUAY  →',w/2,59,570);
  });
  label(root,legend,0,.071,.654,.388,.052,0,-Math.PI*.5);
  root.visible=false;
  return root;
}
