// The simulation defines positive wind along +X, from the west. Both
// instruments display the direction the load is pushed. A rounded zero
// has no directional arrow.
export function windReading(force){
  const sign=Math.sign(force),speed=Math.round(Math.abs(force)*9);
  const direction=speed>0?sign:0;
  const label=direction>0?'W →':direction<0?'← E':'Calm';
  return {direction,speed,knots:direction*speed,label};
}
// Tangent to the sleeve, measured downwards from horizontal. The bearing
// remains free to turn when the cloth itself hangs almost vertically.
export function sleeveAngle(knots,u){
  // At rest even the mouth droops on its trunnion. Keep a hint of
  // bearing at walking speed and fill smoothly from 3 to 15 knots.
  const k=Math.abs(knots),a=Math.max(0,Math.min(1,(k-2.4)/12.6));
  const fill=a*a*(3-2*a);
  const lift=Math.min(1,k/2.4)*(.126-.065*u);
  return (Math.PI*.5-lift)*(1-fill)+fill*(1-fill)*(u-.5)*.94;
}
