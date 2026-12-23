import {rng} from './kit.js';
export const otherCranes=[-158,-99,-49,61,122];
export const boomTilt=1.053;
export const masts=[[-184,50.55],[-127,50.55],[-75,50.55],[-28,50.55],[28,50.55],[83,50.55],[141,50.55],[198,50.55],[-114,95.3],[-40,95.3],[43,95.3],[120,95.3]];
export function yardLayout(){
  const r=rng(9661),piles=[];
  for(const x0 of [52.6,66.4,81.4,96.4,113.4,145.4,160.4,193.4]){
    for(let i=-17;i<=16;i++){
      const z=12.8*(i+.5);
      if(Math.abs(z+12)<13&&x0===52.6)continue;
      if(i===-8||i===8||i===6||r()<.095)continue;
      const top=1+Math.floor(r()**.65*(x0===52.6?3:4));
      const span=2+Math.floor(3*r());
      for(let j=0;j<span;j++){
        const n=Math.max(1,top-(r()>.65));
        piles.push([x0+j*2.64,z,n]);
      }
    }
  }
  return piles;
}
