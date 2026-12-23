import {rowCode,BW,LANES,LAYDOWN} from './rounds.js';
// Use an extra decimal only if rounding would put an in-range reading on a
// strict limit. The instrument and the monitor use the same measured offset.
export function magnitude(value,limit){
  const n=Math.abs(value);
  if(n<limit&&n>=limit-.005)return (Math.floor(n*1000)/1000).toFixed(3);
  return n.toFixed(2);
}
export function offsetText({dx,limit}){
  if(Math.abs(dx)<.005)return '0.00';
  const n=Math.abs(dx),sign=dx<0?'−':'+';
  for(const bound of [.1,.2]){
    if(n>bound+1e-10&&n<bound+.005)return sign+(Math.ceil(n*1000)/1000).toFixed(3);
  }
  return sign+magnitude(dx,limit);
}



// The lit shoe reads the trolley's station, independent of load swing.
// Keep the lamp physically discrete even when close to a target.
export const rail=[
  ...Array.from({length:9},(_,i)=>({x:(i-4)*BW,code:rowCode(i-4),tag:'Row '+rowCode(i-4)})),
  {x:14.8,code:'APRON',tag:'Apron'},
  ...LANES.map((x,i)=>({x,code:'L'+(i+1),tag:'Lane '+(i+1)})),
  {x:33.6,code:'YARD',tag:'Yard'},
  {x:LAYDOWN,code:'PAD',tag:'Laydown'}
];
export function station(x){
  if(x<rail[0].x-1.25||x>LAYDOWN+3)return {code:'OUT',tag:'Beyond',index:-1};
  const index=rail.findIndex((stop,i)=>i===rail.length-1||x<(stop.x+rail[i+1].x)/2);
  return {...rail[index],index};
}
export const tutorial=D=>D.number===1&&!D.daily;
const strips=new Map();
export function lampStrip(x){
  const p=station(x);
  if(strips.has(p.index))return strips.get(p.index);
  const line='<b>'+p.tag+'</b><span class="stations" aria-hidden="true">'+
    rail.map(({code},i)=>'<i class="'+(i===p.index?' lit':'')+'" title="'+code+'"></i>').join('')+'</span>';
  strips.set(p.index,line);return line;
}
