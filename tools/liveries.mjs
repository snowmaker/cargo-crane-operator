import {bakeArt} from './paint.mjs';
import {lines} from '../src/lines.js';
function atlas({lines,quality}){
  let seed=7641;
  const roll=()=>((seed=seed*16807%2147483647)/2147483647);
  const pic=document.createElement('canvas');
  pic.width=2560;pic.height=lines.length*256;
  const c=pic.getContext('2d',{alpha:false});
  const r=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function text(txt,x,y,size,color='ivory',font='900',width=500){
    c.fillStyle=color;c.font=font+' '+size+'px Arial, sans-serif';c.fillText(txt,x,y,width);
  }
  function poly(col,...p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
    c.closePath();c.fillStyle=col;c.fill();
  }
  const dark='#222224',light='#ffefd9',shade='rgba(18,20,23,';
  for(let i=0;i<lines.length;i++){
    const [paint,name,code]=lines[i],ink=[3,4].includes(i)?'#263443':'#eee7d1';
    const serial=code+'  '+String(Math.floor(100000+roll()*888800))+'  '+Math.floor(9*roll());
    c.save();c.translate(0,i*256);
    r(paint,0,0,2560,256);
    for(const [x0,w,profile] of [[0,1024,'s'],[1024,1024,'r'],[2048,256,'d'],[2304,256,'e']]){
      c.save();c.translate(x0+7,7);c.beginPath();c.rect(0,0,w-14,242);c.clip();
      const W=w-14;
      // Uneven oxide primer, faded roof panels, repairs and road grime.
      const v=c.createLinearGradient(0,0,0,242);
      if(profile==='r'){
        v.addColorStop(0,'#13090270');v.addColorStop(.07,'#fff0c62c');v.addColorStop(.67,'#ffedcc36');v.addColorStop(1,'#170e0b46');
      }else{
        v.addColorStop(0,'#fff7dc3d');v.addColorStop(.68,'#49372819');v.addColorStop(1,'#291c18a4');
      }
      r(v,0,0,W,242);
      for(let j=0;j<140;j++){
        r(roll()>.49?'#ffeaba0c':'#251b170e',W*roll(),235*roll(),roll()*26,roll()*102);
      }
      if(profile==='s'){
        c.save();c.translate(i%2?45:210,59);
        if(i===1||i===7){
          for(let k=0;k<3;k++)poly(ink,0,12+27*k,116,12+27*k,81,29+27*k,22,29+27*k);
        }else if(i===3||i===9){
          poly(ink,5,79,44,0,55,77,11,77);poly('#d95932',62,80,56,26,105,83);
          poly(ink,3,87,122,87,80,100,25,100);
        }else if(i===5||i===8){
          for(let k=0;k<3;k++)poly(ink,55,k*22,25-10*k,35+k*26,85+10*k,35+k*26);
        }else{
          poly(ink,0,6,60,49,121,1,61,76);poly(ink,29,54,61,77,89,54,60,96);
        }
        text(name,134,84,i===9||i===3?73:77,ink,i===9||i===3?'italic bold':'900',470);
        if(i===7||i===1||i===0)r(ink,141,95,337,4);
        c.restore();
        text(serial,850,34,13,ink,'bold',144);text('45G1',954,51,13,ink);
        r('#d4bd88',854,148,36,25);r('#3f4140',857,151,30,4);
        for(let j=0;j<5;j++)r('#635045',857,157+j*2.7,25-3*(j%2),1);
      }
      if(profile==='d'){
        for(const x of [12,123]){
          r('#0b0c0e8a',x,9,108,225);r(paint,x+3,13,102,217);
          for(let j=0;j<5;j++){
            const y=26+41*j;
            r('#080b0c55',x+8,y,92,21);r('#ffdcc424',x+9,y+2,90,15);
            r('#ffedc46b',x+9,y+20,90,1);
          }
        }
        text(serial,131,31,11,ink,'900',92);
        text('45G1',173,46,10,ink);
        text(name,23,37,14,ink,'900',86);
        for(const [j,l] of ['MAX.G  30 480 KG','TARE      3 820 KG','NET     26 660 KG','CUBE      67.7 M³'].entries()){
          text(l,143,87+j*10,7.3,ink,'bold',70);
        }
        r('#c9bc93',52,173,36,27);for(let j=0;j<6;j++)r('#585443',55,177+3*j,j===0?23:29,1);
        poly('#f8cd3a',39,74,53,98,25,98);text('!',37,94,15,dark);
        for(const x of [2,228]){
          r(dark,x,12,12,216);for(let y=14;y<53;y+=11)poly('#ffd453',x,y,x+12,y+6,x+12,y+12,x,y+6);
          for(let j=0;j<4;j++)r('#95938b',x,53+j*49,14,4);
        }
        for(const x of [30,93,149,212]){
          r('#1d20217d',x-1,17,8,211);r('#605f56',x,16,4,208);
          r('#d2c6b7',x,16,2,207);
          for(let k of [17,50,183,218]){r('#27272c',x-2,k,8,7);r('#c8b9a7',x-2,k,8,4)}
          r('#5a5452',x-9,154,23,4);r(light,x-9,154,23,1);
        }
      }else{
        const count=profile==='s'?40:profile==='r'?29:9;
        for(let j=0;j<count;j++){
          const p=(W-28)/count,x=14+j*p;
          const deep=profile==='r'?.18:.29;
          r(shade+deep+')',x,12,p*.19,218);
          r('#180e0d21',x+p*.19,12,p*.36,218);
          r('#fff4d645',x+p*.55,12,p*.12,218);
          r('#fff4d620',x+p*.67,12,p*.03,218);
        }
        for(const x of [4,W-11]){r('#130e0d99',x,0,8,243);r(paint,x+1,0,5,238);r('#ffe4ba7d',x,0,1,242)}
        if(profile==='r'){
          for(const x of [83,788])text(code,x,142,43,'#fff3cd79','900',125);
          for(let j=1;j<5;j++)r('#37190554',j*202,8,2,232);
        }
      }
      for(let a=0;a<W*.62;a++){
        const x=W*roll(),top=roll()<.42,y=top?4+roll()*15:200+41*roll();
        r(roll()>.5?'#45201550':'#6932154c',x,y,.3+3*roll(),roll()**4*72);
        r('#291a1669',x-3,y,roll()**3*17,.4+roll()*2);
      }
      for(const y of [0,232]){
        r('#120e13c7',0,y,W,10);r(paint,0,y+1,W,6);r('#f9dfb750',0,y+1,W,1);
        for(const x of [0,W-12]){
          r('#88695d',x,y,12,10);r('#c1a08b',x+1,y,10,8);r('#1c1b1c',x+3,y+3,6,4);
        }
      }
      for(let a=0;a<W*4;a++){
        const chip=roll()<.2;
        r(chip?'#ffd2a850':'#20130e42',W*roll(),242*roll(),roll()**4*6+.4,roll()*1.9);
      }
      c.restore();
    }
    c.restore();
  }
  return pic.toDataURL('image/webp',quality);
}
await bakeArt('liveries',atlas,{lines},.92);
