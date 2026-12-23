// The same travelling front governs the bay, monitor and signalman.
// Put the clear intervals on simulation time so a paused job stays paused.
export const nightWatch=D=>D.sky==='night'&&D.fog>=.5;
export function fade(start,end,v){
  const a=Math.min(1,Math.max(0,(v-start)/(end-start)));
  return a*a*(3-2*a);
}
export function bankAt(D,t){
  if(!nightWatch(D))return 0;
  const phase=(t-15.525)*.205+.32*Math.sin(t*.085)-.31;
  return fade(-.84,.81,Math.cos(phase))*fade(.24,1,D.fog);
}

// A night scope sees the last few metres around the casting. During
// breaks, the work lights resolve a complete row and its neighbours.
export function sight(D,t){
  const bank=bankAt(D,t);
  if(!nightWatch(D))return {bank,range:Infinity};
  return {bank,range:4.25+1.52*(1-bank)+7.6*(1-fade(.04,.56,bank))};
}
export function resolves(D,t,dx,dz){
  return Math.hypot(dx,dz)<sight(D,t).range;
}
