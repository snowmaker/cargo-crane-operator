import {SERVICE} from './rounds.js';
import {T,group,mesh} from './kit.js';
import {Fabric,instances,label,paint,shadowHull} from './fabric.js';
import {axles,chassis,tractor} from './drayage.js';
const warm=0xe2dcc7,signs=[-1,1];
export function bakeParts(){
  tractor(0xf5e5c5).geometry();chassis().geometry();
}
export function shadowPad(){
  const map=paint(96,224,(c,w,h)=>{
    const gradient=c.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.5);
    gradient.addColorStop(0,'#180e09ab');gradient.addColorStop(.67,'#1c120ea0');gradient.addColorStop(.88,'#1c130e50');gradient.addColorStop(1,'#24191000');
    c.scale(1,h/w);c.translate(0,w*.5-h*.5);c.fillStyle=gradient;c.fillRect(0,0,w,h);
  });
  return new T.MeshBasicMaterial({map,transparent:true,opacity:.84,depthWrite:false});
}
export const parked=[[-110,24.5],[-94,20.5],[-74,28.5],[-64,24.5],[62,20.5],[75,28.5],[95,28.5],[151,24.5]];
export function fleet(kit,slice,full,sim){
  const paintwork=[0x328082,0xdf6426,0xeee7d5],trim=[0xe9b44c,0x243f53,0xb83826];
  const bed=chassis().geometry();
  const simple=full?null:[tractor(warm,false).geometry(),chassis(false).geometry()];
  const lamps=new Fabric(),signal=new Fabric();
  for(const s of signs){
    for(let j=0;j<2;j++)lamps.rod(0xffffff,[s*(.676+.24*j),1.31,6.127],[s*(.676+.24*j),1.31,6.168],.078,8);
    signal.box(0xffffff,s*.93,3.248,-9.146,.117,.064,.039);
    signal.box(0xffffff,s*.82,3.161,-7.25,.112,.066,.047);
  }
  const rear=new T.MeshBasicMaterial({color:0xff4620,toneMapped:false}),amber=new T.MeshBasicMaterial({color:0xffbd4e,toneMapped:false});
  const ao=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(104,480,(c,w,h)=>{
    // Wheel contacts follow both tandems even on tiers without shadow maps.
    c.scale(w/4.6,h/21);c.translate(2.3,13.1);
    const oval=(x,z,a,b,alpha)=>{
      c.save();c.translate(x,z);c.scale(a,b);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba(18,12,17,'+alpha+')');g.addColorStop(.55,'rgba(18,12,17,'+alpha*.84+')');g.addColorStop(1,'rgba(20,13,11,0)');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    };
    oval(0,-2.6,1.98,9.74,.51);
    for(const z of [-9,-4.75,4.57])oval(0,z,2,3.68,.43);
    for(const z of axles)for(const s of signs)oval(s*.997,z,.57,.62,.93);
  })});
  const contact=(g,y)=>{
    const m=mesh(g,new T.PlaneGeometry(4.6,21),ao,0,y,-2.6);
    m.rotation.x=-Math.PI/2;
  };
  const trucks=sim.state.trucks.map((t,i)=>{
    const root=group(slice,t.x,3,0),driver=group(root);
    const undercarriage=instances(root,bed,[new T.Matrix4()]);
    const cab=tractor(paintwork[i],true,trim[i]).put(driver);
    if(simple){
      // The lane's depth map cannot resolve hub nuts and mirror stalks.
      undercarriage.castShadow=cab.castShadow=false;
      for(const g of simple)shadowHull(mesh(root,g,cab.material));
    }
    lamps.put(root,rear).castShadow=signal.put(driver,amber).castShadow=false;
    const door=paint(256,128,(c,w,h)=>{
      c.fillStyle=i===2?'#182e37':'#ffefcf';c.textAlign='center';c.font='900 48px Arial';c.fillText('TIDELINE',w/2,53,238);
      c.font='bold 31px monospace';c.fillText('DRAYAGE  /  '+(31+i),w/2,92,226);
      c.fillRect(26,105,204,5);
    });
    for(const s of signs)label(driver,door,s*1.101,1.982,-8.353,.767,.37,s*Math.PI/2);
    const tag=paint(192,64,(c,w,h)=>{
      c.fillStyle='#ecdfa3';c.fillRect(0,0,w,h);
      c.fillStyle='#263133';c.font='bold 52px monospace';c.fillText('OAK '+(31+i),4,52,w-8);
    });
    label(root,tag,0,1.285,6.18,.456,.157);
    label(driver,tag,0,.492,-11.477,.444,.157,Math.PI);
    contact(driver,.025);
    return {root,driver};
  });
  if(!full)return {
    update(){
      trucks.forEach(({root},i)=>{
        const t=sim.state.trucks[i];
        root.visible=t.present||t.arriving;
        root.position.z=-t.off;
      });
    }
  };
  // Distant waiting tractors and lane traffic use the same chassis stations.
  const road=group(full,0,3,0),mobile=[];
  const resting=parked.map(([z,x])=>new T.Matrix4().makeTranslation(x,0,z));
  const lightCab=tractor(warm,false).geometry(),lightBed=chassis(false).geometry();
  for(let geo of [lightCab,lightBed])instances(road,geo,resting).castShadow=false;
  const freight=kit.batch(road,parked.length,{cast:false});
  for(let j=0;j<parked.length;j++){
    const [z,x]=parked[j];if(j%3!==2)freight.add(671+j,x,2.9,z);
  }
  freight.commit();
  for(const [x,start,dir,load] of [[SERVICE[0],42,-1,1],[SERVICE[0],-122,-1,0],[SERVICE[1],-31,1,1],[SERVICE[1],133,1,1]]){
    const g=group(road,x,0,start);
    if(dir>0)g.rotation.y=Math.PI;
    for(const geo of [lightCab,lightBed])instances(g,geo,[new T.Matrix4()]);
    if(load){
      const freight=kit.batch(g,1);freight.add(791+start,0,2.9,0);freight.commit();
    }
    contact(g,.026);
    mobile.push({g,start,dir});
  }

  return {
    section(cut){

      trucks.forEach(({root,driver},i)=>{
        const t=sim.state.trucks[i];
        driver.visible=!cut;
        root.visible=cut?t.present&&!t.leaving:t.present||t.arriving;
      });
    },
    update(time){
      trucks.forEach(({root},i)=>{root.position.z=-sim.state.trucks[i].off});
      // Both service lanes pass outside the protected laydown pad.
      for(const {g,start,dir} of mobile){
        g.position.z=((start+time*dir*5.44+640)%432+432)%432-208;
      }
      amber.color.setHex(Math.sin(time*8.137)>.14?0xffcf73:0x9f4921);
    }
  };
}
