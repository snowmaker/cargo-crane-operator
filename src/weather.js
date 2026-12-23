import {BW,DR,TH} from './rounds.js';

// Same deterministic forcing as the 2D prototype. The anemometer measures
// unobstructed air. Only the suspended load gets a lee-side reduction.
export function breeze(D,t){
  return D.wind?D.wind*(1.1+.7*Math.sin(t*.31)+.45*Math.sin(t*1.07+1)+.25*Math.sin(t*2.3)):0;
}
const smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
export function shadow(r,x,bottom,wind){
  const o=r.carry;
  if(!o||!wind||Math.abs(x)>25||bottom>19)return 0;
  const sin=Math.sin(r.th),cos=Math.cos(r.th);
  const dir=Math.sign(wind);
  let shade=0;
  for(let c=-4;c<=4;c++){
    const count=r.deck[c].length;
    if(!count)continue;
    const top=10.2-DR+count*TH;
    const dx=(x-c*BW-top*sin)*dir;
    if(dx<.5*BW)continue;
    const gap=dx-(o.w+BW)*.5;
    if(gap>=3.7*BW)continue;
    const buried=top*cos-c*BW*sin-bottom;
    if(buried<=0)continue;
    const cover=smooth(buried/(.84*o.h));
    shade=Math.max(shade,.80*cover*(1-smooth((gap-.48*BW)/(3.22*BW))));
  }
  return shade;
}

// Advance warning for the three main fronts, including the two crests of
// a double gust. No clock outside the simulation or per-frame randomness.
export function forecast(D,t){
  if(!D.wind)return '';
  const speed=Math.abs(breeze(D,t))*9;
  if(speed>=11.5)return 'Gust';
  if(D.wind>=.55){
    for(let n=1;n<=15;n++){
      if(Math.abs(breeze(D,t+n*.2))*9>=11.5)return 'Gust soon';
    }
  }
  return speed<3.5?'Lull':'';
}
