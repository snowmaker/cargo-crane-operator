// Units in metres. Origin on the pavement directly under the ISO midpoint.
// Drive axles and the fifth wheel stay with the tractor. In the section
// camera the receiving frame is split off for a clear view of its pins.
import {Fabric,tint} from './fabric.js';
const ink=0x1d2326,tyre=0x242329,rubber=0x13161a,glass=0x183444,sky=0x426574,
  rim=0xdcd7bd,nickel=0xa6b0b1,chrome=0xe5e3d6,iron=0x454749,steel=0x606260,
  ochre=0xe49829,red=0xcf4229,ivory=0xefe4cc,rail=0xad5027;
const sides=[-1,1];
export const axles=[-10.19,-5.36,-4.12,3.85,5.09];
export const fifth=-4.78;

function axle(f,z,detail,single=false){
  f.rod(iron,[-1,.522,z],[1,.522,z],.112,6);
  for(const s of sides){
    const wheel=(c,x,w,r,n=detail?20:10,r2=r,caps=true)=>
      f.rod(c,[s*(x-w/2),.522,z],[s*(x+w/2),.522,z],r,n,r2,caps);
    if(!single){
      f.box(ink,.559*s,.695,z,.14,.218,1.19);
      if(detail)wheel(tyre,.79,.247,.522,14);
    }
    if(!detail){
      wheel(tyre,single?1.049:.94,single?.312:.535,.522);
      wheel(nickel,1.224,.065,.281,9);
      continue;
    }
    // Paired casings, raised sidewall, rim lip, dish, lug ring and hub.
    wheel(rubber,1.057,.255,.522);
    wheel(tyre,1.21,.067,.522,20,.453,false);
    wheel(tyre,1.245,.018,.457);
    wheel(rubber,1.256,.013,.377);
    wheel(tyre,1.264,.01,.342);
    wheel(chrome,1.269,.031,.288);
    wheel(steel,1.284,.009,.251);
    wheel(nickel,1.297,.035,.182,14,single?.167:.138);
    wheel(single?chrome:iron,1.318,.041,.105,12,.093);
    for(let j=0;j<8;j++){
      const a=j*Math.PI*.25;
      const disk=(r,x,w,color,size)=>{
        const y=.522+r*Math.sin(a),d=z+r*Math.cos(a);
        f.rod(color,[s*x,y,d],[s*(x+w),y,d],size,6);
      };
      disk(.213,1.287,.008,rubber,.039);
      disk(.134,1.314,.02,chrome,.021);
    }
  }
}
function flaps(f,z){
  for(const s of sides){
    f.box(ink,s*.95,.672,z,.641,.84,.06);
    f.box(steel,s*.95,1.067,z,.661,.065,.077);
    f.box(0xbdb9aa,s*.95,.323,z,.541,.046,.067);
  }
}

export function chassis(detail=true){
  const f=new Fabric(detail?'yard-chassis':'');
  for(const z of axles.slice(3))axle(f,z,detail);
  if(detail)flaps(f,5.715);
  // The deep frame steps up over the fifth wheel. Cross members tie
  // the two beams to the end bolsters directly under the corner castings.
  f.box(iron,0,1.248,fifth,1.34,.085,2.3);
  for(const z of [-5.98,-3.43,-1.51,0,1.71,3.22,4.46,5.98]){
    f.box(rail,0,1.392,z,Math.abs(z)>5.9?2.452:1.075,.304,.23);
    if(detail)f.box(0xe48449,0,1.526,z,Math.abs(z)>5.9?2.494:1.251,.05,.276);
  }
  for(const s of sides){
    const x=.548*s;
    f.box(0x763b28,x,1.364,.01,.109,.305,12.03);
    f.box(rail,x,1.506,.01,.203,.083,12.05);
    f.box(rail,x,1.216,.01,.192,.052,12.06);
    f.box(0x80402d,x,1.148,1.312,.096,.18,8.992);
    f.box(rail,x,1.064,1.312,.188,.066,8.992);
    f.box(ink,s*.922,.859,5.91,.125,.65,.116);
    f.box(steel,s*.767,.962,-2.42,.221,.741,.201);
    f.box(ink,s*.767,.552,-2.42,.337,.093,.321);
    for(const d of sides){
      const end=d*5.92;
      f.beam(rail,[x,1.347,d*5.018],[s*1.1,1.347,end],.167,.147);
      f.box(ink,s*1.087,1.536,end,.325,.127,.302);
      f.post(0xe7c482,[s*1.087,1.598,end],[s*1.087,1.687,end],.137,.154,.084,.073);
      f.box(ochre,s*1.244,1.424,d*5.99,.069,.167,.243);
      if(detail){
        f.box(steel,s*1.089,1.369,end,.118,.154,.106);
        f.beam(rim,[s*1.089,1.361,end],[s*1.232,1.259,d*5.765],.033);
        f.box(red,s*1.255,1.412,d*6.101,.074,.108,.039);
      }
    }
    if(!detail)continue;
    f.box(steel,x,1.096,4.469,1.143,.073,2.43);
    f.box(0x8a4126,s*.709,1.134,-2.42,.424,.393,.367);
    f.box(nickel,s*.769,.725,-2.42,.186,.304,.211);
    for(const d of sides){
      f.beam(iron,[x,1.243,-2.42+d*.978],[s*.764,.796,-2.42],.076);
      f.rod(nickel,[x,1.396,2.78+.365*d],[x,.898,2.78+.365*d],.076);
    }
    f.beam(rail,[s*.053,1.316,-2.42],[s*.771,.746,-2.42],.067);
    f.beam(iron,[s*.882,1.18,5.433],[s*.922,.56,5.913],.083);
    f.box(rail,s*1.015,.793,.285,.078,.139,4.257);
    for(let j=0;j<8;j++)f.box(j%2?ivory:red,s*1.057,.798,j*.528-1.552,.014,.078,.487);
    for(const d of [-1.76,.28,2.32])f.beam(rail,[x,1.326,d],[s*1.019,.8,d],.072);
    for(let j=0;j<5;j++)f.box(j%2?red:ivory,s*(.12+j*.231),.571,6.064,.225,.099,.03);
  }
  f.box(ink,0,1.321,6.114,2.303,.256,.051);
  f.box(nickel,0,.571,5.963,2.416,.17,.169);
  if(detail){
    f.box(rim,0,1.296,6.153,.516,.209,.018);
    for(let i=0;i<7;i++)f.box(i%2?red:ivory,(i-3)*.317,1.497,6.132,.297,.068,.045);
    f.rod(ink,[-.52,.918,.083],[.52,.918,.083],.168,10);
    f.pipe(ink,[[.45,1.123,-5.951],[.328,1.013,-1.18],[-.43,.912,.112],[-.367,1.086,4.31]],.033);
  }
  return f;
}


// Conventional day cab, raked windscreen and a bonnet with faceted shoulders.
export function tractor(color,detail=true,trim=0x235368){
  const f=new Fabric(detail?'yard-tractor':''),enamel=tint(color,.86);
  const z=-8.34;
  for(const d of axles.slice(0,3))axle(f,d,detail,d===axles[0]);
  f.box(ink,0,.887,-7.252,1.157,.365,7.524);
  f.box(iron,0,1.101,fifth,1.26,.105,1.338);
  f.rod(rubber,[0,1.147,fifth],[0,1.208,fifth],.542,12);
  for(const s of sides){
    f.beam(ink,[s*.325,1.174,fifth],[s*.39,1.174,fifth+.62],.104,.273);
    f.box(iron,s*.574,.879,-7.251,.094,.229,7.493);
  }
  // Short cab, slightly narrower above the window line.
  f.post(color,[0,1.071,z],[0,1.372,z],1.995,1.81,2.183,1.974);
  f.box(color,0,1.802,z,2.179,.891,1.972);
  f.box(trim,0,1.616,z,2.192,.247,1.985);
  f.box(ivory,0,1.746,z,2.197,.052,1.991);
  f.post(glass,[0,2.23,z],[0,3.162,z+.158],2.131,1.955,1.969,1.592);
  const pane=(x,h)=>[x,2.23+h*.932,-9.325+h*.3395];
  f.face(0x244958,pane(.975,0),pane(-.975,0),pane(-.934,.655),pane(.934,.585));
  f.face(0x365a6a,pane(.934,.585),pane(-.934,.655),pane(-.917,.754),pane(.917,.688));
  f.box(color,0,3.155,z+.158,2.093,.126,1.774);
  f.post(ivory,[0,3.21,z+.151],[0,3.357,z+.165],2.051,1.72,1.816,1.462);
  f.post(color,[0,3.356,z+.165],[0,3.392,z+.165],1.816,1.462,1.535,1.177);
  f.beam(trim,[-1.087,3.122,-9.16],[1.087,3.122,-9.16],.099,.427);
  // Chamfered nose with a rolled grille surround and a crown.
  f.post(color,[0,.83,-10.143],[0,1.682,-10.146],1.396,2.048,1.377,2.018);
  f.post(enamel,[0,1.678,-10.146],[0,1.831,-10.12],1.377,2.018,1.155,1.959);
  f.post(color,[0,1.828,-10.12],[0,1.888,-10.085],1.155,1.96,.821,1.87);
  f.box(nickel,0,1.175,-11.162,1.251,1.19,.142);
  f.box(ink,0,1.187,-11.234,1.148,1.037,.055);
  f.box(nickel,0,.537,-11.273,2.431,.384,.25);
  f.box(iron,0,.349,-11.263,2.269,.116,.236);
  for(let j=0;j<(detail?12:5);j++)f.box(chrome,0,.77+j*(detail?.079:.196),-11.268,1.131,.023,.024);
  for(const s of sides){
    f.post(color,[s*1.051,2.222,z-.909],[s*.982,3.143,z-.619],.11,.165,.083,.134);
    f.post(color,[s*1.054,2.222,z+.83],[s*.98,3.14,z+.837],.131,.349,.125,.27);
    f.box(trim,s*1.389,2.592,-9.115,.196,.49,.139);
    f.beam(ink,[s*1.079,2.359,-9.014],[s*1.39,2.442,-9.112],.048);
    // Headlamp pods and radiused fenders over the steering axle.
    f.box(color,s*.928,.91,-10.975,.637,.499,.395);
    f.box(ink,s*.946,.975,-11.171,.58,.267,.079);
    f.box(0xffefd0,s*.885,.984,-11.222,.364,.172,.04);
    f.box(ochre,s*1.153,.982,-11.207,.116,.175,.062);
    for(let j=0;j<6;j++){
      const at=k=>[s*.961,.522+.687*Math.cos((k-3)*.43),axles[0]+.687*Math.sin((k-3)*.43)];
      f.beam(color,at(j),at(j+1),.133,.689,[1,0,0]);
    }
    f.box(color,s*.943,1.211,-10.646,.669,.262,.615);
    f.box(color,s*.89,1.191,-9.551,.56,.228,.686);
    f.rod(nickel,[s*.893,.713,-8.961],[s*.893,.713,-7.151],.335,detail?16:8);
    for(const d of sides)f.rod(iron,[s*.893,.713,-8.074+.576*d],[s*.893,.713,-8.005+.576*d],.349,10);
    f.box(ink,s*.865,1.092,-8.287,.663,.083,1.73);
    f.box(iron,s*1.156,.477,-8.517,.287,.094,.97);
    f.box(nickel,s*1.201,.774,-8.517,.176,.088,.97);
    f.box(ink,s*.995,.841,-6.462,.506,.513,.845);
    if(!detail)continue;
    // Pressed door recess, hinges, bright trim and quarter-light.
    f.post(sky,[s*1.071,2.244,z+.189],[s*.991,3.084,z+.281],.02,.849,.021,.72);
    f.post(ink,[s*1.08,2.24,z-.275],[s*.997,3.141,z-.096],.045,.065,.036,.063);
    f.box(ink,s*1.098,1.784,-7.661,.031,.904,.018);
    f.box(ink,s*1.104,2.097,-7.862,.067,.069,.243);
    f.box(chrome,s*1.14,2.111,-7.872,.016,.029,.193);
    f.pipe(nickel,[[s*1.102,1.039,-7.455],[s*1.19,1.142,-7.455],[s*1.192,2.2,-7.455],[s*1.038,2.278,-7.482]],.029);
    f.beam(chrome,[s*.997,2.982,-8.969],[s*1.394,2.803,-9.117],.034);
    f.box(nickel,s*1.389,2.634,-9.193,.166,.348,.022);
    f.box(0x62808a,s*1.389,2.609,-9.041,.162,.388,.032);
    f.box(ochre,s*1.243,1.168,-11.06,.049,.099,.163);
    f.box(ink,s*.695,1.513,-9.739,.026,.326,.665);
    for(let j=0;j<5;j++)f.box(nickel,s*.715,1.383+j*.065,-9.739,.026,.018,.57);
    f.box(nickel,s*.65,1.05,-6.333,.489,.097,.868);
    f.box(steel,s*1.202,.617,-8.9,.076,.532,.101);
    f.box(steel,s*1.202,.617,-8.14,.076,.532,.101);
    f.box(0xf9e6b9,s*.928,.522,-11.405,.241,.122,.033);
    f.beam(ink,[s*.285,2.243,-9.34],[s*.827,2.444,-9.29],.034);
    f.beam(ink,[s*.122,2.268,-9.34],[s*.918,2.486,-9.269],.027);
    f.box(nickel,s*.52,.854,-7.235,.136,.581,.622);
    f.box(trim,s*.944,1.016,-6.433,.383,.129,.942);
    f.rod(ink,[s*.925,.441,-9.141],[s*.925,1.144,-9.141],.054,6);
  }
  if(!detail){
    f.rod(nickel,[-.921,1.278,-7.131],[-.921,3.544,-7.131],.114,7);
    f.post(color,[0,2.213,-7.39],[0,3.118,-7.393],2.123,.101,1.962,.099);
    f.box(ink,0,2.661,-7.32,1.715,.703,.038);
    return f;
  }
  flaps(f,-3.479);
  f.beam(ink,[0,2.222,-9.325],[0,3.147,-8.992],.059);
  f.box(nickel,0,1.825,-11.025,.087,.054,.174);
  f.box(trim,0,1.493,-11.308,.208,.134,.062);
  f.box(iron,0,.492,-11.409,.522,.241,.063);
  f.box(rim,0,.492,-11.45,.452,.179,.035);
  for(let i=0;i<5;i++){
    const x=[-.93,-.221,0,.221,.93][i];
    f.box(iron,x,3.221,-9.01,.144,.081,.233);
    f.box(ochre,x,3.241,-9.117,.12,.073,.049);
  }
  f.post(color,[0,2.213,-7.39],[0,3.118,-7.393],2.123,.101,1.962,.099);
  f.box(ink,0,2.661,-7.32,1.715,.703,.038);
  f.box(sky,0,2.673,-7.296,1.568,.575,.022);
  f.box(ink,0,2.671,-7.281,.052,.622,.019);
  f.rod(nickel,[-.921,1.278,-7.131],[-.921,3.544,-7.131],.091,12);
  f.rod(iron,[-.921,1.391,-7.131],[-.921,2.897,-7.131],.147,12);
  for(let j=0;j<6;j++)f.rod(nickel,[-.921,1.52+.24*j,-7.131],[-.921,1.61+.24*j,-7.131],.152,12);
  f.rod(chrome,[-.921,3.502,-7.131],[-.921,3.642,-6.934],.089,10);
  f.rod(ink,[-.921,3.637,-6.94],[-.921,3.65,-6.921],.079,10);
  f.box(iron,0,1.189,-7.175,1.47,.208,.694);
  for(const s of sides)f.pipe(s===1?red:0x246281,[[s*.214,2.01,-7.348],[s*.472,1.59,-6.862],[s*.27,1.423,-6.132],[s*.244,1.32,-5.93]],.035,7);
  return f;
}

