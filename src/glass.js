import {T,rng,mesh,group,line} from './kit.js';
import {paint} from './fabric.js';
import {coating,rounded} from './fittings.js';

function panes(){
  const r=rng(487023);
  return paint(2048,1152,(c,w,h)=>{
    // Traces of dry salt, collected at the edge of the wiper's arc.
    const edge=c.createRadialGradient(w*.48,h*.419,305,w*.48,h*.419,1134);
    edge.addColorStop(0,'#bfd4df03');edge.addColorStop(.56,'#9c83640a');edge.addColorStop(.83,'#85644521');edge.addColorStop(1,'#1813088b');
    c.fillStyle=edge;c.fillRect(0,0,w,h);
    for(let j=0;j<1380;j++){
      const x=r()*w,y=r()*h*.9;
      const rr=Math.hypot(x-w*.47,y-973);
      const outer=(rr>960||x<320||x>1640);
      if(!outer&&r()>.17)continue;
      const size=.19+r()**4*2.8;
      c.fillStyle=r()>.6?'#39251737':'#ffdaae32';
      c.beginPath();c.ellipse(x,y,size*.69,size,-.34,0,6.29);c.fill();
      if(r()<.31){
        const run=4+42*r()**2;
        c.fillStyle='#4033221b';c.fillRect(x,y,size*.39,run);
        c.fillStyle='#ffecc328';c.fillRect(x+size*.47,y,.69,run*.91);
      }
    }
    for(let i=0;i<6300;i++){
      const side=r()>.5?1:-1, y=r()*910;
      const x=w*(side<0?.067:.929)+side*(r()*.16-.068)*w-side*y*.11;
      c.fillStyle=r()<.87?'#130d0b1f':'#ffe8bb27';
      c.fillRect(x,y,r()*3.2,.31+r()**4*6.1);
    }
    for(let j=0;j<88;j++){
      const rad=902+r()*105;
      c.strokeStyle=r()<.47?'#e5e7c612':'#3921170c';
      c.lineWidth=.26+r()*1.02;c.beginPath();
      const a=3.46+r()*.83;c.arc(1018,953,rad,a,a+r()*.68);c.stroke();
    }
    c.fillStyle='#ffebce0a';c.save();c.transform(1,0,-.474,1,490,0);
    for(let j of [411,471,1345])c.fillRect(j,0,18+r()*70,h);c.restore();
    // Soft glancing light along the bevels of the two side panes.
    for(let i of [-1,1]){
      const x=i<0?8:w-8,u=i<0?136:w-174;
      const glint=c.createLinearGradient(x,0,u,0);
      glint.addColorStop(0,'#efd5ad1f');glint.addColorStop(.92,'#efd5ad04');glint.addColorStop(1,'#f7dda721');
      c.save();c.transform(1,0,-.094*i,1,0,0);
      c.fillStyle=glint;c.fillRect(Math.min(x,u)-(i<0?147:0),0,Math.abs(u-x)+147,h);
      c.fillStyle='#ffeebb29';c.fillRect(u,0,2.1,h);c.restore();
    }

  });
}
export function charm(shell){
  const root=group(shell,-.394,.276,-.924),pendant=group(root,0,-.328,0);
  // Double cord, crimp and a die-cut evergreen with a small paper label.
  const cord=coating(0x30291e,.76,.04);
  line(root,cord,[0,0,0],[-.002,-.269,.003],.0029);
  line(root,cord,[0,0,0],[.009,-.263,-.002],.0024);
  line(root,cord,[-.002,-.269,.003],[-.008,-.323,.003],.0021);
  line(root,cord,[.009,-.263,-.002],[.006,-.325,.004],.0024);
  const ring=mesh(pendant,new T.TorusGeometry(.0081,.0021,7,18),coating(0x654024,.43,.55),0,.005,.004);
  ring.rotation.z=.28;
  const profile=new T.Shape();
  const branch=[[.004,.001],[.019,-.021],[.017,-.025],[.011,-.025],[.026,-.044],[.024,-.048],[.016,-.048],[.035,-.066],[.033,-.072],[.022,-.072],[.041,-.087],[.038,-.094],[.027,-.093],[.04,-.105],[.037,-.11],[.009,-.109],[.009,-.125]];
  const pts=branch.concat(branch.slice().reverse().map(([x,y])=>[-x,y]));
  for(let i=0;i<pts.length;i++){
    const p=pts[i],a=pts[(i+pts.length-1)%pts.length],b=pts[(i+1)%pts.length];
    const left=p.map((n,j)=>n+.266*(a[j]-n)),right=p.map((n,j)=>n+.266*(b[j]-n));
    if(!i)profile.moveTo(...left);else profile.lineTo(...left);
    profile.quadraticCurveTo(...p,...right);
  }
  profile.closePath();
  const geo=new T.ExtrudeGeometry(profile,{depth:.003,bevelThickness:.0012,bevelSize:.0013,bevelSegments:3,curveSegments:4});
  // Two sides of pressed paper with a warm, unprinted edge.
  const print=paint(192,288,(c,w,h)=>{
    const r=rng(862);
    const green=c.createLinearGradient(10,198,188,41);
    green.addColorStop(0,'#30441f');green.addColorStop(.5,'#3d5b31');green.addColorStop(1,'#81914b');
    c.fillStyle=green;c.fillRect(0,0,w,h);
    for(let i=0;i<2600;i++){
      c.fillStyle=r()<.49?'#f6edbb1c':'#100e1733';
      c.fillRect(r()*w,r()*h,1+r()*.76,.5+r()*3.1);
    }
  });
  const uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/.088,(uv.getY(i)+.128)/.132);
  const card=new T.Mesh(geo,[coating(0xffffff,.88,0,{map:print,emissive:0x101608}),
    coating(0x7c6735,.71,.07,{emissive:0x271a08})]);
  pendant.add(card);
  mesh(pendant,new T.TorusGeometry(.0034,.0012,6,18),coating(0xab8045,.39,.46),0,-.0021,.0054);
  const tab=rounded(pendant,0x785125,0,-.13,.002,.054,.019,.006,.0022);
  tab.castShadow=false;
  const paper=paint(288,96,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,52);
    g.addColorStop(0,'#675023');g.addColorStop(.65,'#a7813d');g.addColorStop(1,'#cda861');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.strokeStyle='#473016';c.lineWidth=3;c.strokeRect(6,5,w-12,h-10);
    c.fillStyle='#38270f';c.textAlign='center';c.font='900 52px Arial,sans-serif';c.fillText('EAST BAY',144,66,251);
  });
  mesh(pendant,new T.PlaneGeometry(.051,.016),new T.MeshBasicMaterial({map:paper,toneMapped:false}),0,-.13,.0052);
  pendant.rotation.set(-.24,.17,.206);
  return root;
}
export function windows(shell,cam,sim){
  const sheet=mesh(shell,new T.PlaneGeometry(),new T.MeshBasicMaterial({map:panes(),transparent:true,depthWrite:false,toneMapped:false}));
  sheet.renderOrder=-20;
  // The same charm also hangs from the exterior roof rail. Restore its
  // interior depth as well as the aspect-dependent X and Y after a cut.
  const tree=charm(shell),depth=tree.position.z;
  let last=0,angle=.051,rate=0;
  return {
    tree,
    resize(){
      const length=2.3,span=length*Math.tan(cam.fov*Math.PI/360)*2;
      sheet.position.set(0,0,-length).applyQuaternion(cam.quaternion);
      sheet.quaternion.copy(cam.quaternion);sheet.scale.set(span*cam.aspect,span,1);
      const a=cam.aspect/(16/9);
      tree.position.z=depth;tree.position.x=-.402*a;tree.scale.setScalar(T.MathUtils.clamp(a,.82,1.17));
      tree.position.y=-.063+.339*tree.scale.y;
    },
    draw(time,dt,animation){
      const v=sim.state.v;
      const accel=dt?T.MathUtils.clamp((v-last)/dt,-1.5,1.5):0;
      last=v;
      const step=Math.min(.05,dt);
      rate+=step*((.046+.008*Math.sin(time*1.13)-angle)*41-3.69*rate-1.427*accel);
      angle+=step*rate;
      tree.rotation.z=animation?.pine??angle;
      tree.rotation.y=.086*Math.cos(time*.87);
    }
  };
}
