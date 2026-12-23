// The cuts compress distance across the Bay. World metres within each shot,
// seconds on the film clock, no dependence on the user's shift or frame rate.
export const voyage=[
  {id:'outbound',duration:5.8,place:'Oakland Estuary',speed:5.36,from:-18,
    eye:[-155,42,213],end:[-138,39,221],look:[2,14,49],aim:[1,13,58],fov:[36,35]},
  {id:'west',duration:6.4,place:'Bay Bridge  /  West span',speed:9.13,from:-85,
    eye:[-191,19,205],end:[-156,29.5,223],look:[32,34,9],aim:[25,31,27],fov:[38,35]},
  {id:'rock',duration:5.4,place:'Alcatraz Island',speed:8.27,from:-17,
    eye:[121,31,87],end:[117,27,52],look:[-49,12.6,10],aim:[-55,12.2,6],fov:[30,31]},
  {id:'crossing',duration:6.2,place:'Fort Point  /  Golden Gate',speed:9.83,from:40.64,
    eye:[-155,14.5,245],end:[-184,17.1,267],look:[26.2,26,38],aim:[16,26,37],fov:[31.8,30.46]},
  {id:'ocean',duration:9.8,place:'Golden Gate Strait',speed:8.67,from:-39.015,
    eye:[107,43.8,234],end:[96,43,230],look:[-2,25.85,24],aim:[-.2,25,31],fov:[30.6,30.5]}
];
// From the Pacific, the camera looks inland along the strait. +X on
// the deck runs south toward Fort Point. +inland is east into the Bay.
// Geography stays registered to the south caisson as the lens tracks.
export const oceanGate={x:-18,z:-423,yaw:-.32,rise:1.179};
export const gateHalf=438;
export function oceanSite(south,inland){
  const {x,z,yaw}=oceanGate,c=Math.cos(yaw),s=Math.sin(yaw);
  return [x+c*(south-gateHalf)-s*inland,z-s*(south-gateHalf)-c*inland];
}
export const shores={
  marin:oceanSite(-872,24),battery:oceanSite(521,-7),
  presidio:oceanSite(780,115),rock:oceanSite(-213,158),
  downtown:oceanSite(35,460)
};
// Use the same rotation and station in the render and the camera tests.
// The skyline mesh was originally laid out for an Oakland sightline.
export const cityTurn=Math.PI+oceanGate.yaw+.13,cityScale=.782;
export function citySite(x,z){
  const a=cityTurn,c=Math.cos(a),s=Math.sin(a),[cx,cz]=shores.downtown;
  return [cx+cityScale*((x+315)*c+(z+822)*s),
          cz+cityScale*((z+822)*c-(x+315)*s)];
}
export const filmLength=voyage.reduce((sum,cut)=>{
  cut.start=sum;return sum+cut.duration;
},0);
const lerp=(a,b,u)=>a+(b-a)*u;
const mix=(a,b,u)=>a.map((v,j)=>lerp(v,b[j],u));
export function sailPose(seconds){
  const t=Math.max(0,Math.min(filmLength,seconds));
  const cut=voyage.find(({start,duration})=>t<start+duration)||voyage.at(-1);
  const local=t-cut.start,u=local/cut.duration;
  const z=cut.from+cut.speed*local;
  const pos=mix(cut.eye,cut.end,u),look=mix(cut.look,cut.aim,u);
  pos[2]+=z;look[2]+=z;
  return {cut,index:voyage.indexOf(cut),t,u,local,z,pos,look,fov:lerp(...cut.fov,u)};
}


// An escort on a short hawser leads Cape Lantern until the west span.
// Coordinates are relative to the carrier, with +Z forward. At the cut
// to Alcatraz the escort has returned upriver and leaves the scene.
export const castOff=6.493,lineIn=9.816;
const turning=6.975,rate=.318;
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function tugPose(t){
  if(t>=voyage[2].start)return null;
  const theta=Math.max(0,t-turning)*rate;
  const radius=voyage[1].speed/rate;
  const bob=Math.sin(t*1.289);
  return {
    x:-13.68-.62*Math.sin(t*.534)-radius*(1-Math.cos(theta)),
    y:.027+.093*bob,
    z:155.62+.43*Math.cos(t*.811)+radius*(Math.sin(theta)-theta),
    yaw:-Math.PI*.5-theta-.018*Math.cos(.534*t),
    roll:.027*Math.sin(.81*t+.3)-.068*ease((t-turning)*1.12),
    pitch:.0174*Math.cos(1.23*t),
    attached:t<=castOff,
    slack:ease((t-castOff+.46)/.92),
    drop:Math.min(1,Math.max(0,(t-castOff)/1.286)**2),
    reel:ease((t-castOff-.884)/(lineIn-castOff-.884))
  };
}

