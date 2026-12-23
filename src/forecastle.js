// Mooring winch controls, forepeak access and the stores davit. All
// dimensions in deck coordinates, with +Z forward, +X to starboard.
const sides=[-1,1],enamel=0xe1ded2,cap=0xf1e7d0,haze=0x95a3a4,steel=0x42525a,
  dark=0x212d36,rubber=0x1c2323,glass=0x265364,ochre=0xe8a239,red=0xd95124;
const top=8.69,front=106.54,rear=101.48,chine=105.64,wall=2.73,brow=1.83;

// A welded six-sided shelter. The raked quarters leave room for the
// mooring crew to get from the capstans to the forward winches.
function profile(extra=0){
  return [[-wall-extra,rear-extra],[-wall-extra,chine+.414*extra],
    [-brow-.414*extra,front+extra],[brow+.414*extra,front+extra],
    [wall+extra,chine+.414*extra],[wall+extra,rear-extra]];
}
function plate(f,paint,low,high,extra){
  const ring=profile(extra);
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,w]=ring[(i+1)%ring.length];
    f.face(paint,[x,low,z],[u,low,w],[u,high,w],[x,high,z]);
    f.tri(paint,[0,high,104],[x,high,z],[u,high,w]);
    f.tri(paint,[0,low,104],[u,low,w],[x,low,z]);
  }
}

function drum(f,color,p,r,thickness){
  const n=16;
  const point=i=>p(r*Math.cos(Math.PI*i/8),r*Math.sin(Math.PI*i/8));
  for(let i=0;i<n;i++)f.rod(Array.isArray(color)?color[i%color.length]:color,
    point(i),point(i+1),thickness,6,thickness,false);
}

function serviceDoor(f,d){
  const p=(y,z=102.78,a=.065)=>[d*(wall+a),y,z];
  f.box(steel,...p(7.218,102.78,.022),.08,2.114,1.06);
  f.box(haze,...p(7.23),.07,2.008,.958);
  f.box(enamel,...p(7.239,102.78,.106),.043,1.879,.836);
  f.rod(dark,p(7.683,102.8,.127),p(7.683,102.8,.17),.221,12);
  f.rod(glass,p(7.683,102.8,.17),p(7.683,102.8,.18),.158,12);
  f.box(haze,...p(8.32,102.78,.17),.38,.067,1.215);
  for(const y of [6.59,7.24,7.929])for(const s of sides){
    const z=102.78+s*.422;
    f.rod(steel,p(y-.075,z,.137),p(y+.075,z,.137),.052,6);
    f.rod(steel,p(y,z,.141),p(y+.093,z-s*.155,.149),.029,5);
  }
  f.pipe(steel,[p(6.88,103.024,.136),p(6.88,103.024,.25),p(7.203,103.024,.25),p(7.203,103.024,.136)],.032);
  for(let j=0;j<2;j++){
    f.box(steel,...p(5.83+j*.21,102.78,.57-j*.19),.642,.153,1.18);
    f.box(ochre,...p(5.901+j*.21,102.78,.865-j*.19),.061,.044,1.124);
  }
  // Exhaust louvres with a projecting storm hood.
  f.box(steel,...p(7.292,104.259,.039),.108,1.243,1.237);
  for(let i=0;i<8;i++)f.box(haze,...p(6.799+.14*i,104.259,.116),.17,.071,1.109);
  f.box(cap,...p(7.939,104.259,.157),.354,.084,1.304);
}
function controls(f){
  // Glazed winch controls. Thick window rubbers, a sun hood, canted
  // panes on both bevels and an armoured cabinet below the sill.
  f.box(dark,0,7.649,front+.023,3.404,1.038,.115);
  for(const side of sides)for(let j=0;j<2;j++){
    const x=side*(.427+j*.826);
    f.box(glass,x,7.66,front+.09,.752,.858,.025);
    f.box(0x487888,x,7.861,front+.109,.745,.413,.024);
    f.beam(rubber,[x-.272,7.196,front+.147],[x+.249,7.909,front+.147],.022);
  }
  f.box(cap,0,8.268,front+.207,3.864,.105,.55);
  f.box(haze,0,7.103,front+.081,3.653,.075,.198);
  f.box(steel,0,6.403,front+.075,1.86,.84,.257);
  for(const d of sides){
    const p=(u,y,a)=>[d*(brow+u+a),y,front-u+a];
    // Use beams for both signs to keep the two faces outward.
    f.beam(dark,p(.04,7.649,.021),p(.86,7.649,.021),.109,1.036,[0,1,0]);
    f.beam(glass,p(.099,7.653,.065),p(.801,7.653,.065),.074,.839,[0,1,0]);
    f.beam(haze,p(-.057,8.267,.136),p(.962,8.267,.136),.399,.11,[0,1,0]);
    f.box(haze,d*.44,6.437,front+.234,.82,.695,.1);
    f.box(dark,d*.114,6.463,front+.308,.042,.229,.07);
    f.rod(steel,[d*1.682,6.03,front+.139],[d*1.682,7.13,front+.139],.051);
    serviceDoor(f,d);
  }
  f.box(0xe8a333,0,6.978,front+.127,1.299,.105,.068);
  const ring=(x,y)=>[x-1.31,6.627+y,front+.232];
  f.box(dark,-1.31,6.627,front+.106,.066,.815,.124);
  drum(f,[cap,red,red,cap],ring,.324,.093);
  drum(f,0xc79866,ring,.467,.016);
  f.box(red,1.276,6.593,front+.11,.479,.702,.223);
  f.box(cap,1.276,6.593,front+.236,.194,.173,.039);
}

function companionway(f){
  // Starboard landing with an opening in the rail for the upper tread.
  f.box(steel,3.32,top-.121,104.73,1.334,.222,1.607);
  f.box(haze,3.34,top,104.73,1.298,.046,1.572);
  f.rail(haze,[3.936,top,104.016],[3.936,top,105.47],.966,.029,1.624);
  f.rail(haze,[2.771,top,104.016],[3.936,top,104.016],.966,.029);
  for(let i=0;i<10;i++){
    const y=top-.24*(i+1),z=105.66+i*.294;
    f.box(steel,3.365,y,z,.974,.086,.307);
    f.box(ochre,3.365,y+.034,z+.141,.952,.042,.061);
  }
  for(const d of sides){
    const x=3.365+.509*d;
    f.beam(steel,[x,8.549,105.37],[x,5.935,108.452],.081,.147,[0,1,0]);
    f.rail(haze,[x,8.644,105.421],[x,6.049,108.512],.966,.036,1.637);
    f.beam(steel,[3.907,top-.23,104.737+.57*d],[2.701,7.929,104.737+.57*d],.109);
  }
}
function storesDavit(f){
  const base=[-1.886,top,102.486],pin=[-1.886,10.261,102.486];
  const end=[-4.819,11.23,104.668];
  f.rod(steel,base,[-1.886,top+.173,102.486],.536,12);
  f.rod(ochre,base,pin,.327,10,.208);
  f.beam(ochre,pin,end,.284,.338,[0,1,0]);
  f.rod(steel,[-1.886,9.127,102.486],[-3.575,10.823,103.742],.093,8);
  f.rod(haze,[-2.794,10.047,103.168],[-3.575,10.823,103.742],.062,8);
  f.rod(dark,[-4.934,11.217,104.51],[-4.705,11.217,104.824],.194,10);
  f.rod(steel,end,[-4.819,9.23,104.668],.023,5);
  f.box(ochre,-4.819,9.167,104.668,.204,.283,.208);
  f.pipe(dark,[[-4.819,9.146,104.668],[-4.819,8.95,104.668],
    [-4.947,8.865,104.616],[-5.006,8.965,104.576]],.044);
  f.box(steel,-1.381,9.476,102.386,.483,.557,.659);
  f.rod(dark,[-1.373,9.545,102.52],[-1.373,9.545,102.957],.212,9);
}

export function forecastle(f){
  plate(f,enamel,5.451,8.42,0);
  plate(f,steel,5.423,6.173,.043);
  plate(f,haze,8.42,8.561,.094);
  plate(f,0x754941,8.561,top,.139);
  plate(f,cap,8.441,8.485,.15);
  controls(f);
  companionway(f);
  storesDavit(f);

  const edge=profile(.031);
  for(let j=0;j<edge.length;j++){
    const [x,z]=edge[j],[u,w]=edge[(j+1)%edge.length];
    if(j===4){
      f.rail(haze,[x,top,103.982],[u,top,w],.96,.032,1.43);
      continue;
    }
    f.rail(haze,[x,top,z],[u,top,w],.96,.032,1.43);
  }
  // Deck hatch with port and starboard securing wheels.
  f.box(steel,-.47,8.812,104.198,1.59,.241,1.739);
  f.box(haze,-.47,8.961,104.198,1.678,.092,1.829);
  for(let j=0;j<4;j++)f.box(enamel,-.996+j*.349,9.041,104.198,.078,.065,1.782);
  for(const d of sides){
    const x=d*1.237,z=105.704;
    f.rod(haze,[x,top,z],[x,9.423,z],.217,9);
    f.rod(dark,[x,9.21,z],[x,9.376,z],.263,10);
    f.rod(enamel,[x,9.377,z],[x,9.536,z],.334,10,.25);
    const u=-.47+.906*d;
    f.rod(steel,[u,8.733,104.211],[u,9.105,104.211],.043,6);
    const grip=(a,b)=>[u+a,9.105,104.211+b];
    drum(f,red,grip,.146,.023);
    f.beam(red,grip(.146,0),grip(-.146,0),.025);
  }
  f.rod(enamel,[1.914,top,102.761],[1.914,10.041,102.761],.114,8);
  f.box(steel,1.914,10.052,102.761,.406,.354,.289);
  f.box(0xffd48c,1.914,10.063,102.903,.328,.23,.041);
  f.pipe(haze,[[.992,top,102.58],[.992,9.283,102.58],
    [1.162,9.468,102.58],[1.316,9.468,102.58],[1.438,9.294,102.58]],.108,9);
}

