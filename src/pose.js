// One visual transform for the reeving, head and all four cargo sockets.
// It is computed after simulation and is never read by the contact model.
// Reduce the very small cross-plane movement as the pins come into view.
export function rigPose(t,r,time){
  const clearance=Math.max(0,Math.hypot(t.dx,t.dz)-.27);
  const aboveRim=r.covers?.[1]?.where==='off'&&Math.abs(t.h.x)<4?
    Math.max(0,Math.min(1,(t.bottom-4.88)/.76)):1;
  const u=r.landed||t.wall?0:Math.min(1,clearance*.45,aboveRim),fade=u*u*(3-2*u);
  const drift=t.wind*(1-(t.shelter||0))*Math.min(1,r.L/20)*fade;
  const ry=drift*.012*Math.cos(time*.72),rz=r.phi*.25*fade;
  const z=drift*.063*Math.sin(time*.77);
  const x=Math.sin(rz),y=-Math.cos(rz);
  return {ry,rz,z,dx:x*Math.cos(ry),dy:y,dz:-x*Math.sin(ry)};
}
export function hang(root,t,depth){
  const rig=t.pose;
  root.rotation.set(0,rig.ry,rig.rz);
  root.position.set(t.h.x+rig.dx*depth,t.h.z+rig.dy*depth,rig.z+rig.dz*depth);
}
