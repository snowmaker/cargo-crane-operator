import {bankAt,layerAt} from './mist.js';
import {channelLights} from './practicals.js';
import {T,group,rng} from './kit.js';
import {Fabric,tint} from './fabric.js';

const TAU=2*Math.PI;
export function distanceMaterial(light,amount,facade=false){
  return new T.ShaderMaterial({
    vertexColors:true,side:T.DoubleSide,
    uniforms:{uLight:{value:light.direction},uSun:{value:light.sun.color},uMist:{value:new T.Color(0xd59777)},
      uDensity:{value:amount},uLevel:{value:0},uNight:{value:0},uFog:{value:0},uGate:{value:0}},
    vertexShader:`
      varying vec3 vP,vColor,vNormal;
      uniform float uLevel;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        vec4 screen=projectionMatrix*viewMatrix*p;
        // Shift-lens correction for the long sightline above the console.
        vec4 base=projectionMatrix*viewMatrix*vec4(p.x,0.,p.z,1.);
        if(base.w>180.&&screen.w>150.)screen.x=mix(screen.x,(base.x/base.w)*screen.w,uLevel);
        vP=position;vColor=color;vNormal=normalize(mat3(modelMatrix)*normal);
        gl_Position=screen;
      }
    `,
    fragmentShader:`
      varying vec3 vP,vColor,vNormal;
      uniform vec3 uLight,uSun,uMist;
      uniform float uDensity,uNight,uFog,uGate;
      float hash(vec2 p){
        vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      void main(){
        vec3 normal=normalize(vNormal);
        float d=max(dot(normal,uLight),0.);
        float height=smoothstep(1.,103.,vP.y);
        vec3 c=vColor*(vec3(.35,.39,.51)+uSun*d*1.48);
        c*=1.-uNight*.72;
        ${facade?`
          vec2 grid=vec2(dot(vP.xz,vec2(1.,.86))*.59,vP.y*.523);
          vec2 f=fract(grid);
          float windows=smoothstep(.12,.2,min(f.x,1.-f.x))*smoothstep(.132,.201,min(f.y,1.-f.y));
          float light=hash(floor(grid));
          float fade=1.-smoothstep(.4,2.5,fwidth(grid.y));
          float glass=windows*fade*(1.-abs(normal.y));
          c*=1.-glass*.41;
          c+=mix(uSun,vec3(1.,.56,.269),uNight*.84)*glass*step(.938-uNight*.127,light)*(.31+.44*light);
          c+=vec3(.53,.36,.27)*smoothstep(.19,.76,d)*height*.16;
        `:''}
        if(uDensity>.46){
          // Broken evergreen cover, sparse streets and window lights.
          vec2 hillside=vec2(atan(vP.x,-vP.z)*610.,vP.y*.48);
          float scrub=hash(floor(hillside*.63))*.53+hash(floor(hillside*.17))*.29+hash(floor(hillside*2.))*.18;
          float districts=hash(floor(hillside*.102))+hash(floor(hillside*.29))*.39;
          float occupied=smoothstep(.497,.893,districts)*(1.-smoothstep(6.,77.,vP.y));
          float street=step(.48,hash(floor(hillside)));
          c*=vec3(.59,.78,1.03)*(.56+.68*scrub);
          c+=vec3(.22,.17,.15)*occupied*street*(.16+scrub*.63);
          c+=uSun*occupied*step(.961,hash(floor(hillside*1.57)))*.76;
        }
        float hills=step(.46,uDensity);
        float haze=clamp(uDensity*(.955-.413*height)+uFog*.57,0.,.97);
        vec3 mist=mix(uMist,uMist*vec3(.78,.85,1.18),hills);
        c*=1.-.61*uNight*hills;
        mist*=1.-uNight*.31;
        c=mix(c,mist*mix(.845,.64,height),haze);
        c+=uSun*exp(-vP.y*.087)*.019*(1.-uNight);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.333,.349,.408),uGate*.953);
      }
    `
  });
}

export function bridge(){
  const f=new Fabric(),iron=0x424859,steel=0x727981,concrete=0xa5a19b,white=0xe1e2d9;
  const z=-546,deck=17.6;
  // West Bay crossing. Two consecutive suspension spans with a common
  // centre anchorage and open cross-braced steel towers.
  f.box(iron,-188,deck-1.15,z,436,2.75,10);
  f.box(concrete,-188,deck+.35,z,437,.49,10.5);
  f.box(steel,-188,deck-.94,z+5.12,436,.29,.29);
  for(let x of [-390,-184,22]){
    f.post(steel,[x,-.35,z],[x,deck+2.15,z],10,14,7.95,11.2);
    f.box(iron,x,deck+1.04,z,8.7,1.33,11.68);
  }
  for(let span of [-390,-184]){
    const L=span+47,R=span+159,top=53;
    for(let x of [L,R]){
      f.box(iron,x,1.99,z,7.49,5.4,16.43);
      f.box(steel,x,4.91,z,6.6,1.4,15.71);
      for(let side of [-1,1]){
        const s=z+side*5.5;
        f.post(iron,[x,5.2,z+side*6.47],[x,top,s],3.19,2.71,1.92,1.62);
        f.box(steel,x,top+.29,s,2.69,1.4,2.85);
        f.box(0xc74325,x,top+1.16,s,.73,.71,.72);
        for(let j=0;j<5;j++){
          const ya=5.36+j*9.3;
          f.beam(iron,[x,ya,z+5.71*side],[x,ya+9.23,z-5.71*side],.71,.82,[1,0,0]);
        }
      }
      for(let j=0;j<=5;j++)f.box(iron,x,5.52+j*9.3,z,2.04,.78,11.24);
    }
    for(let side of [-1,1]){
      const Z=z+side*5.54;
      for(let [a,b,k] of [[span,L,-1],[L,R,0],[R,span+206,1]]){
        const N=k?14:32,points=[];
        for(let i=0;i<=N;i++){
          const u=i/N,x=a+(b-a)*u;
          const y=k?deck+2.05+(top-deck-2.05)*((k<0?u:1-u)**1.57):deck+4.42+(top-deck-4.42)*(u*2-1)**2;
          points.push([x,y,Z]);
          if(i>0&&i<N)f.box(steel,x,(deck+y)/2,Z,.184,y-deck,.184);
        }
        f.pipe(iron,points,.27,5);
      }
    }
  }
  // East span. One white four-shaft, splayed tower with the main cable
  // looping around the long side of its own road deck.
  for(let d of [-1,1]){
    f.box(white,227,18.1,z+d*4.95,348,1.08,7.8);
    f.box(steel,227,17.39,z+d*4.95,348,.6,7.94);
    f.box(white,227,18.81,z+d*8.76,348,.4,.43);
  }
  const X=148;
  f.box(steel,X,1.5,z,18,4.77,24.7);
  f.box(concrete,X,4.04,z,16,2.36,22.4);
  for(let d of [-1,1])for(let k of [-1,1]){
    f.post(white,[X+4.25*k,4.23,z+3.72*d],[X+1.59*k,85.22,z+1.22*d],3.11,3.36,1.24,1.31);
  }
  for(let j=0;j<6;j++)f.box(white,X,23+j*10.15,z,8.1-j*.56,.93,7.21-j*.53);
  f.box(white,X,84.53,z,5.88,2.7,5.83);
  f.box(steel,X,85.92,z,5.96,.55,5.92);
  f.box(0xd74b33,X,86.73,z,.97,1.19,.87);
  for(let d of [-1,1])for(const [A,B,n] of [[65,X,22],[X,316,41]]){
    let line=[];
    for(let j=0;j<=n;j++){
      const t=j/n,u=A===X?1-t:t,x=A+(B-A)*t;
      const y=19.1+65.72*(.922*u*u+.078*u);
      const p=[x,y,z+d*(9.17-7*u*u)];
      line.push(p);
      if(j>0&&j<n)f.beam(white,[x,18.92,z+d*8.86],p,.222,.214);
    }
    f.pipe(white,line,.422,6);
  }
  for(let x of [67,316,350,386]){
    for(let d of [-1,1])f.post(concrete,[x,0,z+d*3.9],[x,17.55,z+d*5.1],5.76,2.75,4.46,3.84);
    f.box(steel,x,1.08,z,9.3,3.6,19.72);
  }
  for(let j=0;j<9;j++){
    const x=401+j*38,y=18.22-j*1.29;
    f.beam(concrete,[x,y,z],[x+38,y-1.29,z],1.68,18.4);
    f.box(steel,x,y/2-.05,z,3,y,8.89);
    f.box(concrete,x,1.43,z,6.64,3.35,14.29);
  }
  return f;
}

export function city(){
  const f=new Fabric(),rand=rng(884);
  const shades=[0x5e6879,0x6e717a,0xa39688,0x34475c,0x777c88,0x7587a0,0x5b687b,0xa39a8a];
  // A low waterfront and stepped clusters leave the two signatures free.
  for(let j=0;j<365;j++){
    const x=-720+rand()*732,z=-698-rand()*293;
    const dist=Math.abs(x+376);
    const s=Math.pow(rand(),.7)*Math.exp(-dist/219),c=shades[Math.floor(rand()*shades.length)];
    const w=6+rand()*14,d=7+rand()*14;
    let h=5+rand()*12+Math.max(0,(Math.abs(z)-698)/285)*s*119;
    if(Math.abs(x+378)<28||Math.abs(x+238)<25)h*=.56;
    f.box(c,x,h*.5,z,w,h,d);
    if(h>32){
      f.box(tint(c,.81),x,h+1.36,z,w*.76,2.72,d*.76);
      if(j%7===0)f.rod(0x324052,[x,h,z],[x,h+9.2,z],.48,5);
    }
  }
  // Salesforce Tower, bowed vertical profile and luminous rounded crown.
  const X=-386,Z=-842;
  const sections=[[0,15.1],[38,16.1],[83,15.75],[114,14.04],[138,11.08],[144,10.2],[153,7.9],[155,6.8]];
  for(let j=1;j<sections.length;j++){
    const [y0,r0]=sections[j-1],[y1,r1]=sections[j];
    f.rod(j>=6?0xc7c0ae:0x68839a,[X,y0,Z],[X,y1,Z],r0,20,r1);
    for(let i=0;i<14;i++){
      const a=TAU*i/14;
      f.beam(0xc9beb0,[X+Math.sin(a)*r0,y0,Z+Math.cos(a)*r0],[X+Math.sin(a)*r1,y1,Z+Math.cos(a)*r1],.39,.41);
    }
  }
  // Transamerica Pyramid and flanking elevator shafts.
  f.post(0xd0b797,[-239,0,-791],[-239,125,-791],31,31,.71,.71);
  for(const d of [-1,1]){
    f.box(0x716a63,-239+7.1*d,45,-791,3.61,81,9.73);
    f.post(0xb8af9b,[-239+d*7.1,85.5,-791],[-239+d*4.3,91.45,-791],3.61,9.73,.24,4.52);
  }
  f.rod(0xc6b9a4,[-239,123,-791],[-239,130.72,-791],.64,7,.17);
  f.box(0x293c52,-303,48,-866,27.6,96,23.4);
  f.box(0x4a4850,-303,97.76,-866,23.4,3.55,19.63);
  // Tower at the end of Telegraph Hill.
  f.rod(0xd8b398,[-86,24,-877],[-86,53,-877],3.23,10,2.54);
  f.rod(0xb89c88,[-86,51,-877],[-86,55,-877],3.56,10);
  f.box(0x80746b,-312,1.43,-835,892,4.97,284);
  return f;
}
export function topography(){
  const f=new Fabric(),rand=rng(663);
  // Yerba Buena Island. Low saddle in the middle with darker eucalyptus.
  const hill=(u,v)=>Math.max(0,1-u*u-v*v)**.7*(21+11*Math.sin(5*u+.57)+7*Math.cos(4*v+1.8))+1.1;
  const A=39,Z=-551;
  const p=(i,j)=>{
    const a=i*TAU/56,r=j/12;
    const u=Math.cos(a)*r,v=Math.sin(a)*r;
    return [A+u*(87+3*Math.sin(6*a)),j===12?-2:hill(u,v)+Math.sin(a*17+v*25)*r*.85,Z+v*75];
  };
  for(let j=0;j<12;j++)for(let i=0;i<56;i++){
    const pts=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];
    const c=tint(j<10?0x455748:0x6c6053,.7+.47*rand());
    f.tri(c,pts[0],pts[1],pts[2]);f.tri(c,pts[0],pts[2],pts[3]);
  }
  for(let j=0;j<535;j++){
    const u=rand()*2-1,v=rand()*1.88-.93;
    if(u*u+v*v>.95)continue;
    const x=A+87*u,z=Z+v*75,y=hill(u,v);
    f.rod(tint(0x304236,rand()*.67+.74),[x,y-1.7,z],[x,y+rand()*4.69+.33,z],2.38+rand()*2.8,5,1.46,false);
  }
  for(let i=0;i<66;i++){
    const a=i*TAU/66;
    const x=A+Math.sin(a)*85,z=Z+Math.cos(a)*73;
    f.rod(tint(0x514e48,rand()*.5+.82),[x,-1.2,z],[x,1.12+rand()*.83,z],6.68,5,2.9,false);
  }
  for(let i=0;i<13;i++){
    const x=A-60+rand()*46,z=Z+34+rand()*19,y=hill((x-A)/87,(z-Z)/75);
    f.box(0xc3a07e,x,y+1.04,z,4.9,3.9,3.65);
    f.box(0x985436,x,y+3.13,z,5.33,.49,3.8);
  }
  f.rod(0xb0a292,[34,21,Z],[34,53,Z],.68,5,.19);
  f.box(0x874f3a,34,53,Z,1,.96,1);
  // Coastal bluff, boulders, scrub and the narrow service road on the
  // sunny side of the island. Leave the high point clear for the antenna.
  for(let j=0;j<106;j++){
    const a=Math.PI*j/105;
    const x=A+Math.cos(a)*84,z=Z+72*Math.sin(a);
    const sc=1.29+rand()*2.48;
    f.rod(tint(0x575654,.54+rand()*.8),[x,-.71,z],[x+.64,sc,z+.39],sc*1.64,5,.47*sc,false);
    if(j%2)continue;
    const v=.86+rand()*.092;
    const top=hill(v*Math.cos(a),v*Math.sin(a));
    const x0=A+87*v*Math.cos(a),z0=Z+75*v*Math.sin(a);
    f.rod(tint(0x3e5838,.53+rand()*.61),[x0,top-1.93,z0],[x0,top+sc*.78,z0],4.28,5,2.71);
  }
  let last;
  for(let k=0;k<=34;k++){
    const a=.317+k*.071;
    const h=5.4+.75*Math.cos(k*.31)+k*.104;
    const pt=[A+84*Math.cos(a),h,Z+72*Math.sin(a)];
    if(k){
      const low=p=>[p[0],.12,p[2]];
      f.face(tint(0x645344,.8+rand()*.28),last,low(last),low(pt),pt);
      f.beam(0x827166,last,pt,.92,1.4);
      if(k>23||k<7){
        const pos=[pt[0]-1.6*Math.cos(a),pt[1]-.78,pt[2]-1.6*Math.sin(a)];
        f.rod(tint(0x3f4e37,.72+rand()*.49),pos,[pos[0],h+1.26+rand()*2,pos[2]],2.71,5,1.73);
      }
      f.beam(0x555457,[last[0],last[1]+.95,last[2]],[pt[0],pt[1]+.95,pt[2]],.64,1.7);
    }
    last=pt;
  }
  f.box(0x5c514a,25,1.14,Z+72.4,35.87,2.65,10.61);
  for(const x of [13.54,23.73,33.95]){
    const h=3.31+rand()*2.1,w=5.78+rand()*3.46;
    f.box(0xc9baa0,x,2+h*.5,Z+71,w,h,5.27);
    f.box(0x934125,x,2.2+h,Z+71,w+.46,.67,5.99);
    for(let dx of [-1,1])f.box(0x493d37,x+dx*w*.21,3.54,Z+73.78,w*.31,1.39,.28);
  }
  f.box(0xc8a487,48,5.87,Z+64,10.2,6.51,6.35);
  return f;
}
export function ridge(k){
  const f=new Fabric(),rand=rng(312+k);
  const R=1060+k*284;
  const h=a=>{
    const z=Math.cos(a*3+1.2),shore=(Math.cos(a-.82)+1)*.5;
    return R*(.024+.014*k+.021*Math.sin(5*a+k*2.11)+.01*z+.009*Math.sin(13*a+k)+.005*Math.sin(27*a+12)+.003*Math.sin(a*49+6)+.00086*Math.cos(201*a)+.061*shore);
  };
  for(let i=0;i<550;i++){
    const a=i*TAU/550,b=(i+1)*TAU/550;
    const at=(x,y)=>[Math.sin(x)*R,y,-Math.cos(x)*R];
    f.face(tint([0x434e61,0x5d6477,0x737389][k],.93+.07*rand()),at(a,-7),at(b,-7),at(b,h(b)),at(a,h(a)));
  }
  return f;
}
function coast(){
  const f=new Fabric(),rand=rng(963);
  for(let j=0;j<480;j++){
    const a=-.51+rand()*3.2;
    const R=744+rand()*220,scale=rand()**3;
    const x=R*Math.sin(a),z=-Math.cos(a)*R;
    const w=11+rand()*17,h=rand()*8+8+scale*24;
    f.box(tint(0x766f6c,.65+rand()*.68),x,h*.47,z,w,h,16);
    if(j%9===0)f.box(0x53545a,x,h,z,w*.6,2.21,10);
  }
  for(let j=0;j<64;j++){
    const a=-.52+j*.052,R=701;
    const x=R*Math.sin(a),z=-Math.cos(a)*R;
    f.box(0x68656d,x,.77,z,60,4.62,61);
    if(j%4===0){
      f.rod(0x695f58,[x,.3,z],[x,49,z],1.1,5,.09);
      f.box(0xff8965,x,49.3,z,.72,.93,.73);
    }
  }
  return f;
}
export function landmarks(full,light,sim){
  const along=group(full);along.rotation.y=1.208;
  const channel=channelLights(along),materials=[];
  const add=(f,parent,haze,windows=false)=>{
    const material=distanceMaterial(light,haze,windows);materials.push(material);
    const obj=f.put(parent,material);obj.castShadow=false;obj.receiveShadow=false;return obj;
  };
  add(coast(),full,.42,true);
  const spans=add(bridge(),along,.215);
  const skyline=add(city(),along,.316,true);
  const island=add(topography(),along,.19);
  for(let i=0;i<3;i++)add(ridge(i),full,.49+i*.12);
  return {
    section(root){
      const horizon=group(root,3.91,0,-44);
      horizon.scale.set(.073,.067,.065);
      for(const original of [skyline,spans,island]){
        const other=original.clone();
        other.material=original.material.clone();
        other.material.uniforms.uDensity.value=Math.min(.45,original.material.uniforms.uDensity.value+.095);
        for(const k of ['uSun','uLight','uMist','uNight','uFog'])
          other.material.uniforms[k]=original.material.uniforms[k];
        horizon.add(other);
      }
      return horizon;
    },
    update(mode,time){
      const fog=layerAt(sim.state.D.fog,time,1.59);
      const passing=bankAt(sim.state.D,sim.state.t);
      channel(time,sim.state.D.sky,mode==='cab'?.94:0,fog,passing);
      for(const {uniforms:u} of materials){
        u.uLevel.value=mode==='cab'&&u.uDensity.value<.4?.94:0;
        u.uNight.value=sim.state.D.sky==='night'?1:0;
        u.uFog.value=fog;u.uGate.value=passing;
        u.uMist.value.set(light.profile.mist);
      }
    }
  };
}
