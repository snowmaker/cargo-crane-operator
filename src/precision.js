// Shift points are separate from the three reference stars. Measure on the
// first contact that seats the object. Waiting to unlock cannot change it.
export const gradeText=['Seated, sloppy','Good','On the pins'];
export const gradeColor=['#ff9776','#ffd675','#7ff1cb'];
export function precision(offset,limit=.30){
  offset=Math.abs(offset);
  // Subtraction at large world coordinates can differ by a few ulps.
  const grade=offset<=.10+1e-10?2:offset<=.20+1e-10?1:0;
  const accuracy=Math.max(0,1-offset/limit);
  const bonus=grade===2?10:0;
  return {offset,grade,accuracy,bonus,points:Math.round(100*accuracy)+bonus};
}
// The wide coaming / quay tolerances describe where a cover can rest.
// Grade all work against the same 30 cm band, even on those surfaces.
export function landing(type,offset,lateral,down,phi){
  const mark=precision(offset);
  mark.wide=mark.offset>.30+1e-10;
  if(type!=='yacht')return mark;
  // Finesse at the moment of contact. The normal fine command is a full
  // credit descent. Preserve the separate distance grade and pin bonus.
  const credit=(value,full,zero)=>Math.max(0,Math.min(1,(zero-Math.abs(value))/(zero-full)));
  const angle=Math.abs(phi)*180/Math.PI;
  const sway=(credit(lateral,.12,.50)+credit(angle,3,12))*.5;
  const soft=credit(down,.30,.4);
  const handling=.3*mark.accuracy+.35*sway+.35*soft;
  return {...mark,angle,lateral,soft,sway,handling,points:Math.round(30*mark.accuracy)+Math.round(35*sway)+Math.round(35*soft)+mark.bonus};
}
export function shiftPrecision(stops){
  let offset=0,accuracy=0,bonus=0,points=0;
  for(const s of stops){
    offset+=s.offset;accuracy+=s.accuracy;bonus+=s.bonus;points+=s.points;
  }
  const n=stops.length||1;
  return {meanOffset:offset/n,precision:100*accuracy/n,bonus,points};
}
export function centimetres(distance){
  const cm=distance*100;
  if(cm>0&&cm<.05)return '<0.1 cm';
  const value=cm>30+1e-8&&cm<30.05?30.1:cm>20+1e-8&&cm<20.05?20.1:cm>10+1e-8&&cm<10.05?10.1:cm;
  return value.toFixed(1)+' cm';
}

// Saved v1 jobs may predate actual offsets. Never infer a measurement
// from a clipped points score.
export const missText=n=>Number.isFinite(n)?centimetres(n):'—';
