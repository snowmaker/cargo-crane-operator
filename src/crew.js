import {T,group} from './kit.js';
import {Fabric,instances,bakedLight,colorOf,tint} from './fabric.js';
import {deckHeight} from './decks.js';

const navy=0x243f58,denim=0x36546b,leather=0x483d32,rubber=0x181f24,
  silver=0xf5f8e6,orange=0xff651a,lemon=0xe5e648,amber=0xffb931,ink=0x202933;
const cloth=bakedLight(new T.MeshStandardMaterial({vertexColors:true,roughness:.763,metalness:.017}));
const sides=[-1,1];
const stride=[.157,.082,-.074,.097];
const sole=(pose,d)=>[d*(pose===1?.172:.141),d*stride[pose]];


// Sections [height, half-width, half-depth, forward, lateral] share
// normals and colour at their join. This keeps the people small enough
// to use the same meshes aboard, in the yard and on the tug.
function loft(f,paint,rings,segments=10,closed=true){
  const start=f.vertices,shade=colorOf(paint);
  for(const [i,[y,w,d,z=0,x=0]] of rings.entries()){
    const low=rings[Math.max(i-1,0)],high=rings[Math.min(i+1,rings.length-1)];
    for(let k=0;k<segments;k++){
      const t=2*Math.PI*k/segments,c=Math.cos(t),s=Math.sin(t);
      const nx=s*d,nz=c*w;
      const rise=((low[1]-high[1])*s*nx+(low[2]-high[2])*c*nz)/(high[0]-low[0]);
      const length=Math.hypot(nx,nz,rise);
      f.vertex([x+w*s,y,z+d*c],[nx/length,rise/length,nz/length],shade);
      const a=start+i*segments+k,b=start+i*segments+(k+1)%segments;
      if(i)f.i.push(a-segments,b-segments,a,b-segments,b,a);
    }
  }
  if(!closed)return;
  const end=start+segments*(rings.length-1);
  for(let i=1;i<segments-1;i++)f.i.push(start,start+i+1,start+i,end,end+i,end+i+1);
}

function hatAndFace(f,pose){
  const skin=[0x8d5137,0xba7856,0xce9269,0xa16645][pose];
  const cap=[0xfff1c7,0xffcd27,0xf8f1dc,0xffba2c][pose],goggles=0x172632;
  const begin=f.vertices;
  loft(f,skin,[
    [1.495,.038,.049,.068],[1.515,.069,.077,.054],[1.565,.09,.104,.034],
    [1.609,.098,.111,.031],[1.681,.099,.111,.024],[1.736,.084,.093,.019]
  ],12);
  // Bridge of the nose, chin and two separate wraparound lenses.
  f.post(tint(skin,.94),[0,1.575,.142],[0,1.635,.137],.032,.044,.018,.018);
  f.rod(tint(skin,.44),[-.026,1.55,.143],[.026,1.551,.143],.0047,5);
  f.beam(goggles,[-.017,1.625,.153],[.017,1.625,.153],.013);
  for(const d of sides){
    f.beam(goggles,[.006*d,1.631,.153],[.09*d,1.63,.112],.024,.056,[0,1,0]);
    f.beam(0x466376,[.014*d,1.642,.166],[.086*d,1.641,.131],.006,.009,[0,1,0]);
    f.rod(rubber,[.09*d,1.639,.123],[.108*d,1.636,.026],.009,5);
    f.rod(rubber,[.097*d,1.692,.021],[.114*d,1.633,.017],.012,5);
    f.rod(rubber,[.086*d,1.609,.012],[.127*d,1.609,.012],.051,8);
    f.rod(pose===3?amber:navy,[.124*d,1.61,.012],[.145*d,1.61,.012],.04,8,.033);
  }
  // Hard-hat peak projects further than the back rim. A raised rib and
  // side ribs catch the sun over the crown, even in the long shot.
  loft(f,cap,[[1.676,.142,.179,.06],[1.693,.146,.181,.058],[1.707,.131,.146,.031]],14);
  loft(f,cap,[[1.701,.127,.143,.025],[1.738,.122,.136,.022],
    [1.776,.103,.112,.016],[1.804,.061,.077,.016],[1.814,.021,.029,.015]],12);
  f.pipe(cap,[[0,1.724,.163],[0,1.782,.119],[0,1.812,.058],
    [0,1.812,-.037],[0,1.765,-.102],[0,1.721,-.116]],.012);
  for(const d of sides)f.rod(cap,[d*.076,1.731,.132],[d*.061,1.797,.059],.009,5);
  if(pose===3){
    f.box(ink,0,1.733,.16,.092,.052,.041);
    f.box([2.68,2.24,1.36],0,1.736,.184,.068,.035,.015);
  }
  const a=[.225,-.167,.374,.14][pose],up=[0,.19,.09,.077][pose];
  const q=new T.Quaternion().setFromEuler(new T.Euler(-up,a,0,'YXZ'));
  const axis=new T.Vector3(0,1.527,.029),v=new T.Vector3();
  for(let i=3*begin;i<f.p.length;i+=3){
    v.fromArray(f.p,i).sub(axis).applyQuaternion(q).add(axis).toArray(f.p,i);
    v.fromArray(f.n,i).applyQuaternion(q).toArray(f.n,i);
  }
}


function legs(f,pose){
  for(const d of sides){
    const [x,forward]=sole(pose,d);
    const knee=[.504,.095,.098,forward*.45+.034,x*.882];
    const shin=(y,r)=>{
      const u=(y-.098)/(.504-.098);
      return [y,r,r,forward*(1-u)+knee[3]*u,x*(1-u)+knee[4]*u];
    };
    loft(f,navy,[shin(.108,.071),shin(.45,.09),knee,[.553,.093,.091,knee[3],knee[4]],
      [.914,.119,.119,.003,.102*d]],8,false);
    loft(f,silver,[shin(.244,.084),shin(.303,.088)],8,false);
    loft(f,rubber,[[0,.084,.161,forward+.046,x],[.04,.087,.164,forward+.047,x]],8);
    loft(f,leather,[[.039,.086,.16,forward+.047,x],[.091,.084,.146,forward+.043,x],
      [.144,.077,.092,forward,x],[.192,.077,.091,forward,x]],8);
  }
  loft(f,navy,[[.805,.182,.13],[.91,.201,.143],[1.017,.179,.122]]);
  loft(f,rubber,[[.944,.192,.139],[1.008,.199,.144]]);
}
function jacket(f,coat){
  const suit=[[.985,.202,.147,0],[1.065,.193,.146,.007],[1.128,.201,.151,.011],
    [1.29,.221,.156,.018],[1.404,.231,.146,.024],[1.469,.158,.109,.022]];
  loft(f,coat,suit,12);
  // Make the tape follow the changing cross section so it can't
  // disappear into the chest or cut across the zip at eye level.
  loft(f,silver,[[1.066,.199,.152,.007],[1.126,.207,.157,.011]],12,false);
  for(const sign of sides){
    const tape=([y,w,h,z],d,a)=>[(w+.004)*Math.sin(a)*d,y,z+sign*(h+.005)*Math.cos(a)];
    for(let j=2;j<5;j++){
      const a=suit[j],b=suit[j+1];
      for(const d of sides){
        const pts=[tape(a,d,.425),tape(a,d,.667),tape(b,d,.667),tape(b,d,.425)];
        f.face(silver,...(sign===d?pts:pts.reverse()));
      }
    }
  }
  for(let j=0;j<5;j++){
    const zip=([y,w,h,z])=>[0,y,z+h+.007];
    f.beam(navy,zip(suit[j]),zip(suit[j+1]),.021,.012);
  }
  f.box(tint(coat,.66),-.061,1.229,.171,.073,.109,.026);
  f.box(silver,-.061,1.24,.186,.058,.038,.01);
  loft(f,navy,[[1.417,.106,.114,.023],[1.476,.143,.137,.024],[1.502,.107,.103,.022]]);
  f.rod(0x92583c,[0,1.491,.024],[0,1.589,.024],.075,9,.074);
}
function arms(f,pose,coat){
  for(const d of sides){
    const shoulder=[.212*d,1.395,.021],raise=d===1&&pose===1,radio=d===-1&&pose===3;
    const elbow=raise?[.441,1.567,.062]:radio?[-.308,1.212,.243]:
      pose===2&&d===1?[.374,1.102,.024]:[.289*d,1.119,.068];
    const hand=raise?[.448,1.86,.089]:radio?[-.09,1.46,.249]:
      pose===2&&d===1?[.182,1.028,.198]:pose===3?[.306,1.133,.369]:
      [d*.301,.862,.072-(pose===0?d*.146:-.02)];
    // Rounded sleeve head follows the deltoid through a raised arm.
    loft(f,coat,[[1.322,.071,.075,.014,.209*d],[1.395,.103,.101,.019,.207*d],
      [1.451,.076,.086,.017,.196*d],[1.477,.028,.06,.016,.168*d]],8);
    loft(f,navy,[[-.063,.032],[0,.073],[.063,.032]].map(([dy,r])=>
      [dy+elbow[1],r,r,elbow[2],elbow[0]]),7);
    f.rod(denim,shoulder,elbow,.093,8,.067);
    f.rod(coat,shoulder,shoulder.map((x,i)=>x+.52*(elbow[i]-x)),.097,8,.091);
    f.rod(navy,elbow,hand,.072,7,.046);
    const at=u=>elbow.map((x,i)=>x+(hand[i]-x)*u);
    f.rod(silver,at(.565),at(.703),.062,7,.059,false);
    f.rod(rubber,at(.88),at(1.046),.056,7,.048,false);
    // Reinforced gauntlet and offset thumb. The raised palm is open.
    if(raise){
      loft(f,amber,[[1.842,.049,.036,.088,.448],[1.917,.059,.03,.094,.45],
        [1.952,.055,.026,.096,.452]],8);
      for(let k=0;k<4;k++){
        const x=.414+.025*k;
        f.rod(amber,[x,1.933,.099],[x+.009*(k-2),2.022-(k-1)**2*.008,.087],.016,6,.011);
      }
    }else f.rod(leather,hand,at(1.303),.06,7,.048);
    const palm=at(1.14);
    f.rod(raise?amber:leather,palm,[palm[0]-.074*d,palm[1]+.031,palm[2]+.029],.029,5,.023);
    if(radio){
      f.box(ink,-.061,1.538,.237,.094,.165,.064);
      f.rod(rubber,[-.093,1.613,.237],[-.093,1.738,.236],.009,6);
      f.box([.664,1.83,.43],-.061,1.576,.273,.056,.025,.007);
      for(let i=0;i<3;i++)f.box(0x545d59,-.061,1.523+i*.011,.272,.053,.005,.006);
    }
  }
}
export function rigger(pose=0){
  const f=new Fabric('crew-'+pose),coat=pose===2||pose===3?lemon:orange;
  legs(f,pose);jacket(f,coat);arms(f,pose,coat);hatAndFace(f,pose);
  return f;
}
export function bakeParts(){
  for(let pose=0;pose<4;pose++)
    Object.assign(rigger(pose).geometry().userData,{range:.174,curved:true});
}

// The full crane shadow is several centimetres per texel. A small
// analytic contact shadow under each boot also works on shaded pavement.
function contacts(){
  const n=32,rgba=new Uint8Array(4*n*n);
  for(let i=0;i<n*n;i++){
    const x=(i%n+.5)/n*2-1,z=(Math.floor(i/n)+.5)/n*2-1;
    const m=Math.max(0,1-x*x-z*z);
    rgba.set([255,255,255,Math.round(179*m*m*m)],4*i);
  }
  const map=new T.DataTexture(rgba,n,n);
  map.magFilter=T.LinearFilter;map.generateMipmaps=true;
  map.minFilter=T.LinearMipMapLinearFilter;map.needsUpdate=true;
  const mat=new T.MeshBasicMaterial({map,color:0x130f0c,transparent:true,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const patch=new T.PlaneGeometry(1,1).rotateX(-Math.PI*.5);
  return (parent,list)=>{
    const matrices=[];
    for(const [x,y,z,yaw,pose] of list){
      const grade=z>100&&y>5?deckHeight(z+.5)-deckHeight(z-.5):0;
      const site=new T.Matrix4().makeTranslation(x,y+(y===10.824?.026:.006),z)
        .multiply(new T.Matrix4().makeRotationX(-Math.atan(grade)))
        .multiply(new T.Matrix4().makeRotationY(yaw));
      for(const d of sides){
        const [lateral,forward]=sole(pose,d);
        matrices.push(site.clone().multiply(new T.Matrix4().makeScale(.54,1,.704)
          .setPosition(lateral,0,forward+.038)));
      }
    }
    const soles=instances(parent,patch,matrices,mat);
    soles.name='Crew footing';soles.castShadow=soles.receiveShadow=false;
  };
}

// Standing back from the active lane and the cover landing. Keep the
// same clothing, hand signals and boot shadows as in the aerial views.
export function apronCrew(parent){
  const list=[[14.27,3,-5.46,1.17,0],[35.13,3,-4.15,.89,1],[44.26,3,-5.14,-.82,0]];
  contacts()(parent,list);
  const models=[rigger(0).geometry(),rigger(1).geometry()];
  for(const [x,y,z,yaw,pose] of list){
    const person=new T.Mesh(models[pose],cloth);
    person.position.set(x,y,z);person.rotation.y=yaw;
    person.receiveShadow=true;parent.add(person);
  }
}
export function dockCrew(full,boat){
  const feet=contacts();
  const bodies=Array.from({length:4},(_,i)=>rigger(i).geometry());
  function people(parent,list){
    feet(parent,list);
    for(let i=0;i<bodies.length;i++){
      const transforms=[];
      for(const [x,y,z,angle,pose] of list)if(pose===i)
        transforms.push(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z));
      if(transforms.length){
        const batch=instances(parent,bodies[i],transforms,cloth);
        batch.name=i===3?'Waterside signalman':'Dock crew '+i;
      }
    }
  }
  people(full,[
    [14.09,3,8.06,1.75,1],[14.65,3,9.54,2.92,2],[14.02,3,-8.81,1.08,0],
    [35.09,3,-5.33,-.91,1],[35.36,3,-7.06,-.74,2],[34.88,3,11.19,-2.17,0],
    [14.86,3,-53.8,1,1],[14.11,3,-35.51,2,2],[51.54,3,-20.75,1.57,0],
    [35.35,3,-28.61,-1.97,2],[14.25,3,51.4,1.1,0],[35,3,60.56,-.75,0]
  ]);
  people(boat,[
    [9.88,10.824,6.7,-2.53,0],[8.6,10.824,6.64,-2.31,2],
    [-3.04,10.824,-6.7,.61,1],[-9.44,10.824,-6.69,1.24,3],
    [8.57,deckHeight(105.9),105.9,-.83,0],[-3.57,deckHeight(112.29),112.29,.31,2],
    [3.94,deckHeight(118.73),118.73,.934,1],[3.25,deckHeight(120.16),120.16,.758,2],[-11.84,28.645,-76.15,-1.13,0]
  ]);
  const onlookers=group(full);
  people(onlookers,[
    [14.35,3,11.84,1.903,0],[15.21,3,10.64,2.16,2],
    [15.21,3,-8.91,1.4,0],[14.48,3,-10.46,.84,2],
    [35.76,3,-3.78,-1.12,0],[35.41,3,-2.25,-1.09,2],
    [35.24,3,4.69,-1.71,1],[35.74,3,3.529,-1.46,0]
  ]);
  return r=>{onlookers.visible=r.moves.some(m=>m.pick.type==='yacht')};
}
