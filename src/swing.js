// Measure excess pendulum motion, independent of steady trolley velocity.
// The tangential speed L·φ′ is measured against sqrt(g·L). That is the
// small-angle speed at the bottom of a swing with one radian of amplitude.
const RAD=180/Math.PI, G=9.81, abs=Math.abs;
export function newSwing(){
  return {tier:0,severity:0,peak:0,lean:0,warn:0,hot:0,high:0,recover:0,
    alarms:0,seconds:0,started:-10,lastWatch:-20};
}

export function watch(r,dt,a,wind,emit){
  const s=r.swing;
  if(!r.carry||r.landed){
    if(s.tier||s.severity||s.lean)Object.assign(s,newSwing(),{
      alarms:s.alarms,seconds:s.seconds,peak:s.peak,lastWatch:s.lastWatch
    });
    return;
  }
  const tilt=r.phi*RAD;
  const speed=Math.atan(r.phiv*Math.sqrt(r.L/G))*RAD;
  // Only give credit for the part of the lean that the current motor
  // effort or crosswind can actually explain. Never waive a large arc.
  s.lean+=(Math.atan((wind-a)/G)*RAD-s.lean)*dt/.43;
  const allowance=Math.max(0,Math.min(3.45,.66*s.lean*Math.sign(tilt)));
  const value=s.severity=Math.hypot(Math.max(0,abs(tilt)-allowance),speed*.72);
  s.peak=Math.max(s.peak,value);
  s.warn=value>6.2?s.warn+dt:0;
  s.hot=value>11.2?s.hot+dt:0;
  s.high=value>8.3?s.high+dt:0;
  if(s.tier!==2&&(s.hot>=.76||s.high>=3.85||value>15.8)){
    s.tier=2;s.started=r.t;s.recover=0;
    r.alarms++;s.alarms++;emit('alarm',r);
  }
  if(s.tier===2){
    s.seconds+=dt;r.alarmSeconds+=dt;
    s.recover=value<8.6?s.recover+dt:0;
    if(s.recover>.4){s.tier=1;s.recover=0}
  }else if(s.tier===0&&s.warn>=1.32){
    s.tier=1;
    if(r.t-s.lastWatch>14){s.lastWatch=r.t;emit('watch',r)}
  }else if(s.tier===1&&value<5.1)s.tier=0;
}

export function swingReport(alarms=0,seconds=0){
  const unsafe=alarms>1||seconds>3+1e-8;
  return {alarms,alarmSeconds:seconds,unsafe,swingGrade:unsafe?'Unsteady':alarms?'Caution':'Steady',
    penalty:alarms?Math.max(1,Math.round(seconds*6)):0};
}
