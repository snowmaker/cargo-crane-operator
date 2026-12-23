// x follows the trolley. z is altitude in the simulation, mapped to Three's Y.
export const TZ=31, BW=2.5, TH=2.6, DR=4.6, LANES=[20.5,24.5,28.5], PANEL=[-5.8,0,5.8];
// The panel keeps its lifting envelope. A fixed gust force now accelerates
// a 27 t cover instead of the prototype's lightweight placeholder.
export const SERVICE=[45,48.5];
export const COVER_T=27, LAYDOWN=39.5, COVER_WIND=.65*9/COVER_T;
export const palette=['#2f6fb0','#c4472f','#3f8f5a','#8a8f96','#d0812e','#6b4f9c','#1f8a8a','#b23a5a'];
export const rowName=row=>row===0?'Center row':'Row '+Math.abs(row)+' · '+(row===-4?'far side':row<0?'waterside':'quay side');
export const rowCode=row=>row?Math.abs(row)+(row<0?'W':'Q'):'C';
export const laneName=i=>'Lane '+(i+1);
export const inbound=(row,lane,source='deck')=>({source,row,far:row===-4,goal:{k:'truck',lane}});
export const outbound=(lane,c,later=false)=>({source:'truck',lane,row:c,...(later?{pickLater:0}:{}),goal:{k:'deck',c}});
export const openCover=()=>({source:'cover',panel:1,row:0,goal:{k:'quay',x:LAYDOWN}});
export const closeCover=()=>({source:'quay',panel:1,row:0,goal:{k:'cover',p:1}});
export const rounds=[
  {number:1,name:'Slack water, 6 am',sky:'dawn',wind:0,swell:.25,fog:0,par:210,seed:1234,
    task:'Discharge',brief:'Take four imports from the ship to the trucks. The last box is on the far side.',
    setup(r,{deck,trucks}){deck([2,3,4,3,3,4,3,3,2]);trucks()},
    moves:[inbound(1,2),inbound(-2,1),inbound(3,0),inbound(-4,2)]},
  {number:2,name:'The 2 pm westerly',sky:'day',wind:.7,swell:.35,fog:0,par:225,seed:1311,
    task:'Export',brief:'Take California almonds and wine from the trucks to the deck cones. Watch the gust warning. Lower in a lull or in the lee of a taller stack.',
    setup(r,{deck,trucks,box}){
      // Start on an open crown, then work the two sheltered shoulders.
      deck([1,3,3,2,2,3,2,2,2]);
      trucks([box(22,'Almonds'),box(20,'Wine'),box(24,'Almonds')],true);
      r.later.push(box(18,'Wine'));
    },
    moves:[outbound(0,-3),outbound(1,2),outbound(2,-1),outbound(0,4,true)]},
  {number:3,name:'Open the hatch',sky:'day',wind:.45,swell:.3,fog:0,par:285,seed:1388,
    task:'Below deck',brief:'Set the 27 t cover on the pad behind the crane, discharge two boxes, then replace it. Use F to see into the hold.',
    setup(r,{deck,trucks}){deck([2,3,3,0,0,0,3,3,2]);trucks()},
    moves:[openCover(),inbound(0,0,'hold'),inbound(1,2,'hold'),closeCover()]},
  {number:4,name:'Out of gauge',sky:'gold',wind:.6,swell:.3,fog:0,par:90,seed:1465,
    task:'Special lift',brief:'Lift the motor yacht from lane 2 onto the center hatch. Settle the swing and lower with Shift below 0.4 m/s.',
    setup(r,{deck,trucks,yacht}){deck([3,3,4,0,0,0,4,3,3]);trucks([null,yacht(),null])},
    moves:[outbound(1,0)]},
  {number:5,name:'Fog shift, midnight',sky:'night',wind:.4,swell:.88,fog:1,par:185,seed:1542,
    task:'Low visibility',brief:'Bring three imports ashore in rolling fog. The signalman stands waterside. “Toward me” means left, “away” means right. Use the row lamps and wait for a gap.',
    setup(r,{deck,trucks}){deck([2,3,3,2,3,4,2,3,2]);trucks()},
    moves:[inbound(-4,0),inbound(2,2),inbound(-1,1)]}
];

export function namesFor(move){
  const {source,row,goal,pick,lane}=move;
  const from=source==='deck'?rowName(row):source==='hold'?'Hold · '+(row?rowCode(row):'center'):
    source==='cover'?'Hatch cover':source==='quay'?'Quay cover':
    pick.type==='yacht'?'Yacht · L'+(lane+1):pick.cargo+' · L'+(lane+1);
  const to=goal.k==='truck'?laneName(goal.lane):goal.k==='quay'?'Laydown':goal.k==='cover'?'Coaming':
    pick.type==='yacht'?'Hatch':rowName(goal.c);
  return [from,to];
}
export function manifest(D){
  let rs=D.seed,id=0;
  const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
  const box=(wt,cargo)=>({id:++id,type:'box',w:BW,h:TH,wt:wt||12+Math.round(rnd()*14),
    windK:.15,col:palette[Math.floor(rnd()*palette.length)],cargo});
  const yacht=()=>({id:++id,type:'yacht',w:4.2,h:3.8,wt:18,windK:.55,col:'#f3f1ea',cargo:'Motor yacht'});
  const r={D,deck:{},hold:{},quay:[],trucks:[],moves:[],later:[],
    covers:PANEL.map(()=>({id:++id,type:'cover',w:5.7,h:.8,wt:COVER_T,windK:COVER_WIND,col:'#6b7380',cargo:'Hatch cover'}))};
  for(let c=-3;c<=3;c++)r.hold[c]=[box(),box(),box()];
  const deck=heights=>{
    for(let c=-4;c<=4;c++)r.deck[c]=Array.from({length:heights[c+4]},()=>box());
  };
  const trucks=(loads=[],rollIn=false)=>{
    r.trucks=LANES.map((x,i)=>{
      // One truck is already under the resting spreader. The others approach
      // from the south and must be parked before their locks are available.
      const off=rollIn?[-9,0,-17][i]:0;
      return {x,obj:loads[i]||null,present:!off,off,leaving:false,arriving:!!off};
    });
  };
  D.setup(r,{deck,trucks,box,yacht});
  const taken={};
  r.moves=D.moves.map(m=>{
    let pick;
    if(typeof m.pick==='function')pick=m.pick(r);
    else if(m.source==='truck')pick=m.pickLater!=null?r.later[m.pickLater]:r.trucks[m.lane].obj;
    else if(m.source==='cover'||m.source==='quay')pick=r.covers[m.panel];
    else{
      const key=m.source+m.row;
      taken[key]=(taken[key]||0)+1;
      pick=r[m.source][m.row].at(-taken[key]);
    }
    if(!pick)throw new Error('Unavailable cargo on '+D.name);
    const move={...m,pick};
    move.label=m.label??namesFor(move).join(' → ');
    return move;
  });
  return r;
}
