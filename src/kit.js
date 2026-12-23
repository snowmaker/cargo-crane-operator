import * as T from './vendor/three.js';
export {T};
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
const cube=new T.BoxGeometry(), shaft=new T.CylinderGeometry(1,1,1,8), materials=new Map();
export function matte(color){
  if(color?.isMaterial)return color;
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.78}));
  return materials.get(color);
}
export function mesh(g,geometry,material,x=0,y=0,z=0){
  const m=new T.Mesh(geometry,matte(material));g.add(m);m.position.set(x,y,z);return m;
}
export function box(g,color,x,y,z,w,h,d){
  const m=mesh(g,cube,color,x,y,z);m.scale.set(w,h,d);return m;
}
const dir=new T.Vector3(), up=new T.Vector3(0,1,0);
export function span(m,a,b,w,d=w){
  dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  m.position.set(...a).addScaledVector(dir,.5);m.scale.set(w,dir.length(),d);
  m.quaternion.setFromUnitVectors(up,dir.normalize());return m;
}
export const line=(g,c,a,b,r)=>span(mesh(g,shaft,c),a,b,r);
export const beam=(g,c,a,b,w,d)=>span(mesh(g,cube,c),a,b,w,d);
export function blocks(g,items){
  const batch=new T.InstancedMesh(cube,matte(0xffffff),items.length);
  const m=new T.Matrix4(),col=new T.Color();
  items.forEach(([color,x,y,z,w,h,d],i)=>{
    batch.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z));batch.setColorAt(i,col.set(color));
  });g.add(batch);return batch;
}
export function rng(seed=1337){return ()=>((seed=seed*16807%2147483647)/2147483647)}
