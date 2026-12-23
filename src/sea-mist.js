import {mistBanks} from './mist.js';
import {oceanSite} from './voyage.js';
import {rng} from './kit.js';

// Fog along the Oakland docks, shallow banks above the water, and a
// shallow stream pouring over the saddle into the strait. Coordinates
// are fixed in each setup. Camera translation reveals the layers.
export function morningBanks(scene,uClock){
  const formations=[[],[],[],[],[]],rand=rng(3117);
  function bank(shot,x,y,z,dx,dy,dz,n,w,h,k){
    for(let j=0;j<n;j++){
      const u=(j+.54*rand()-.24)/(n-1);
      formations[shot].push([x+u*dx,y+u*dy+h*.37*(rand()-.5),z+u*dz,
        w*(.997+.565*rand()),h*(.574+.318*rand()),k*(.805+.356*rand())]);
    }
  }
  bank(0,36,17,-161,5,2,307,6,91,31,1.19);
  bank(0,-59,12,-69,10,-2,172,5,69,25,.99);
  bank(0,102,22,-249,0,6,335,6,122,44,1.24);
  bank(1,14,15,-260,482,5,389,7,124,35,.687);
  bank(1,45,39,-497,546,-25,14,5,227,48,.724);
  bank(2,-257,17,-339,-95,28,422,6,149,33,1.21);
  bank(2,-192,15,29,143,-11,53,4,57,12,.55);
  bank(3,573,41,24,47,-21,-252,7,95,29,.98);
  bank(3,712,21,-376,-612,13,-305,8,171,31,.88);
  bank(3,505,16,-307,-279,0,-195,5,155,26,.71);
  // The inversion rolls over the Marin saddle and thins across the
  // channel. A second, lower layer drifts along the city waterfront.
  function stratus(a,b,y,dy,n,w,h,k){
    const [x,z]=oceanSite(...a),[x2,z2]=oceanSite(...b);
    bank(4,x,y,z,x2-x,dy,z2-z,n,w,h,k);
  }
  stratus([-827,-92],[-501,-54],54,-32,5,146,36,.747);
  stratus([-891,66],[-228,257],19,-14,6,196,21,.621);
  stratus([-348,425],[518,342],8,16,7,259,23,.931);
  stratus([-71,635],[712,562],37,7,5,306,41,.8);
  const layer={value:1},select=mistBanks(scene,{uLayer:layer,uClock,uGate:{value:0}},formations);
  return (i,day)=>{
    layer.value=i===0?1.071-.74*day:.924;
    select(i);
  };
}
