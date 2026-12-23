// Local fictitious shipping marks. The short code also appears on the doors.
export const lines=[
  ['#bd4c2e','BRANT / 8','BRNU'],
  ['#345f81','TIDEMARK','TMKU'],
  ['#9b3b2b','FAR BELL','FRBU'],
  ['#b4b3a0','Cape Cirrus','CPRU'],
  ['#cf862d','7 KNOTS','SVKU'],
  ['#1c716e','SALT PINE','SLPU'],
  ['#934331','BRANT / 8','BRNU'],
  ['#263e57','TIDEMARK','TMKU'],
  ['#71804e','HINTERSEA','HNSU'],
  ['#69899a','Cape Cirrus','CPRU']
];
const manifest={25:1,29:4,34:9,38:2,39:0,46:7,48:1,49:0,50:7,51:4};
export const design=id=>manifest[id]??[2,1,0,4,5,0,1,6,2,7,3,2,8,7,1,6,9,7,2,4,6,5,3,7,0,5,1,8,3,7,6][(id*13+3)%31];
export function containerMark(id,k=design(id)){
  return lines[k][2]+' '+String(100000+((id*133177+56981)%900000));
}
