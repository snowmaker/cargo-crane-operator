import {T,group,mesh} from './kit.js';
import {Fabric,paint} from './fabric.js';

function frame(landing,flat,corners=false){
  const f=new Fabric(),c=0xffffff;
  for(let d of flat?[1]:[-1,1]){
    const z=d*6.17;
    for(let s of [-1,1]){
      const x=s*1.246;
      for(let y of [0,2.6]){
        f.box(c,s*.919,y,z,.77,.092,.098);
        f.box(c,x,y===0?.351:2.249,z,.119,.801,.085);
      }
      if(!corners)f.box(c,x,1.3,z,.054,1.21,.067);
      if(!flat&&!corners){
        const y=landing?0:2.6;
        f.box(c,x,y,z*.888,.124,.12,1.36);
        f.box(c,x,y,0,.065,.075,9.61);
      }
    }
    if(!corners)for(let j of [-1,1])f.box(c,0,j===1?2.6:0,z,.313,.094,.11);
  }
  return f.geometry();
}
export function marker(parent,color,landing=false){
  const root=group(parent),decor=new T.MeshBasicMaterial({color,toneMapped:false,transparent:true,depthWrite:false});
  const geometry=frame(landing,false);
  const hooks=mesh(root,frame(landing,false,true),decor);
  const form=mesh(root,geometry,decor);
  const flat=mesh(root,frame(landing,true),decor);
  const rail=new T.MeshBasicMaterial({color:0x0b3436,toneMapped:false,transparent:true,depthWrite:false,opacity:.77});
  const rim=mesh(root,flat.geometry,rail);
  rim.position.set(0,-.061,-.147);
  rim.scale.x=1.073;rim.renderOrder=3;
  const backing=mesh(root,new T.PlaneGeometry(2.49,2.6),new T.MeshBasicMaterial({color:0x073337,toneMapped:false,transparent:true,depthWrite:false,opacity:.32}),0,1.3,5.88);
  const ghostMat=decor.clone();ghostMat.depthFunc=T.GreaterDepth;
  const ghost=mesh(root,geometry,ghostMat);
  const patch=paint(128,96,c=>{
    c.lineJoin='round';c.lineCap='round';
    c.beginPath();c.moveTo(11,13);c.lineTo(64,38);c.lineTo(117,13);c.lineTo(117,43);c.lineTo(64,85);c.lineTo(11,43);c.closePath();
    c.strokeStyle='rgba(27,22,14,.69)';c.lineWidth=9;c.stroke();c.fillStyle='white';c.fill();
  });
  const arrow=new T.Sprite(new T.SpriteMaterial({color,map:patch,toneMapped:false,transparent:true,depthWrite:false,depthTest:false}));
  root.add(arrow);arrow.renderOrder=9;
  ghost.renderOrder=3;flat.renderOrder=form.renderOrder=4;
  const fill=new T.MeshBasicMaterial({color,toneMapped:false,transparent:true,depthWrite:false,side:T.DoubleSide});
  const plane=mesh(root,new T.PlaneGeometry(2.45,12.06),fill,0,landing?.06:2.66,0);plane.rotation.x=-Math.PI/2;
  return (target,time,t,player,section,pip)=>{
    root.visible=!!target&&(landing||!t.arriving)&&t.markFade!==0;
    if(!target)return;
    const pulse=.5+.5*Math.sin(time*4),primary=landing===!!t.o;
    const visible=(t.markFade??1)*(section?1:1-(t.bank||0)*.986);
    rail.opacity=.77*visible;backing.material.opacity=.32*visible;
    const item=t.m.pick;
    root.scale.set(item.w/2.5,item.h/2.6,1);
    root.position.set(target.x,target.z+.032-(landing?0:item.h),0);
    const wide=item.type==='yacht'||item.type==='cover';
    hooks.visible=!section&&wide;
    ghost.visible=player&&primary&&item.type!=='yacht';
    ghostMat.opacity=(t.ready?.19:.34)*visible;
    const light=t.wide?0xff643e:t.ready&&primary?0x69ffd2:color;
    decor.color.setHex(light);ghostMat.color.setHex(light);fill.color.setHex(light);
    decor.opacity=(primary?.9+pulse*.1:.59+pulse*.09)*visible;
    form.visible=!section&&!wide;flat.visible=section;rim.visible=section;backing.visible=section&&landing;
    arrow.material.opacity=visible;
    arrow.visible=primary&&!pip&&!t.aligned&&Math.abs(t.dx)>1.83;
    const size=player?1.82:1.18;
    arrow.scale.set(size/root.scale.x,size/root.scale.y,size);
    arrow.position.y=2.6+((landing?.48:1)+.18*pulse)/root.scale.y;
    plane.visible=!section&&primary&&(!wide||landing);
    fill.opacity=(landing?.155:.095)*visible;
  };
}
