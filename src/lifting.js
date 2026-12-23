import {craneWhite as white,bleed} from './enamel.js';
import {T,group,mesh} from './kit.js';
import {Fabric,label,paint,unlit} from './fabric.js';
import {TZ} from './rounds.js';

const paintY=0xffbb25, highlight=0xffda5a, darkY=0xb4630e, steel=0x555d61,
      black=0x1c2426, rubber=0x181a1a, pin=0x929e9f,
      hazard=0xd14223;
const signs=[-1,1];
export function headblock(){
  const f=new Fabric('spreader');
  // Nested telescopic beams. The two steel slide faces remain visible.
  for(const s of signs){
    f.box(darkY,s*.653,-.092,0,.49,.32,6.64);
    f.box(paintY,s*.65,.02,0,.468,.335,6.93);
    f.box(highlight,s*.65,.191,0,.486,.032,6.86);
    f.box(steel,s*.68,-.034,0,.335,.313,11.84);
    for(const d of signs){
      f.box(black,s*.65,.004,d*3.37,.553,.449,.234);
      f.box(paintY,s*.68,-.019,d*4.8,.267,.316,2.17);
      f.box(highlight,s*.68,.151,d*4.92,.274,.03,1.55);
      f.box(darkY,s*.68,.167,d*4.92,.044,.012,1.44);
      for(let k of [-1,0,1])f.box(white,s*.68,.176,d*(4.33+k*.27),.225,.012,.121);
      f.box(paintY,s*.783,.124,d*4.83,.102,.131,1.51);
      f.rod(black,[s*.43,.052,d*3.34],[s*.43,.052,d*5.79],.076,7);
      f.rod(pin,[s*.43,.052,d*4.8],[s*.43,.052,d*5.83],.047,7);
      f.beam(paintY,[s*.87,-.08,d*4.62],[s*1.12,-.08,d*5.84],.18,.22);
      f.box(paintY,s*.903,.015,d*3.1,.37,.41,.86);
      f.box(black,s*.914,.23,d*3.1,.39,.04,.65);
      // Sheave and cheek plates at each rope terminal.
      f.rod(black,[s*.73,.355,d*3.1],[s*1.09,.355,d*3.1],.258,14);
      f.rod(pin,[s*.64,.355,d*3.1],[s*1.17,.355,d*3.1],.068,8);
      for(const a of [-.19,.19]){
        f.box(paintY,s*.916+a,.317,d*3.1,.052,.434,.425);
        f.box(highlight,s*.916+a,.543,d*3.1,.055,.028,.366);
      }
      f.box(steel,s*.91,.034,d*2.11,.15,.17,.58);
      f.rod(pin,[s*.92,.112,d*2.55],[s*.92,.112,d*1.65],.038,6);
    }
  }
  for(const d of signs){
    f.box(paintY,0,-.034,d*5.937,2.419,.48,.371);
    f.box(highlight,0,.218,d*5.937,2.4,.04,.395);
    f.box(white,0,.244,d*5.948,.891,.012,.193);
    f.box(darkY,0,-.265,d*5.953,2.41,.068,.408);
    f.box(steel,0,-.207,d*6.127,1.95,.046,.056);
    f.box(highlight,0,-.162,d*6.13,1.9,.022,.04);
    f.box(black,0,.035,d*6.13,1.89,.303,.035);
    if(d===1)for(let j=-4;j<=4;j++){
      // Painted diagonal safety stripes, clipped to the flat end plate.
      const x=j*.204;
      f.face(paintY,[x-.111,-.115,6.151],[x+.004,-.115,6.151],[x+.113,.184,6.151],[x-.002,.184,6.151]);
      f.face(paintY,[x+.004,-.115,-6.151],[x-.111,-.115,-6.151],[x-.002,.184,-6.151],[x+.113,.184,-6.151]);
    }
    f.box(steel,0,.026,d*6.163,.84,.264,.031);
    for(let j of [-1,1]){
      f.box(steel,j*1.06,.035,6.128*d,.202,.217,.041);
      f.box(rubber,j*1.06,.035,6.15*d,.164,.159,.023);
      for(let u of [-1,1]){
        f.rod(pin,[j*.882,.215,d*5.962],[j*.882,.247,d*5.962],.03,6);
        f.rod(steel,[j*.383,u*.088+.025,d*6.18],[j*.383,u*.088+.025,d*6.207],.019,6);
      }
    }
    for(const s of signs){
      const x=s*1.087,z=d*5.926;
      f.box(black,x,-.199,z,.264,.197,.339);
      f.rod(black,[x,-.298,z],[x,-.38,z],.074,8);
      f.box(pin,x,-.39,z,.135,.05,.075);
      f.rod(darkY,[x,.139,z],[x,.31,z],.12,10);
      f.rod(steel,[x,.294,z],[x,.359,z],.095,10);
      f.rod(pin,[x,.351,z],[x,.388,z],.053,6);
      f.rod(black,[x-.09,.04,6.127*d],[x-.09,.04,6.165*d],.031,6);
      f.rod(black,[x+.09,.04,6.127*d],[x+.09,.04,6.165*d],.031,6);
      f.box(black,s*.68,.285,z,.28,.105,.25);
    }
    f.box(darkY,0,-.08,d*2.795,1.76,.28,.38);
    f.box(highlight,0,.077,d*2.8,1.43,.055,.35);
  }
  f.box(paintY,0,-.012,0,1.97,.35,1.96);
  f.box(steel,0,.18,0,1.52,.06,1.72);
  f.box(paintY,.302,.378,-.123,.723,.36,1.066);
  f.box(black,.302,.567,-.123,.672,.03,.908);
  for(let i=0;i<6;i++)f.box(steel,.31,.591,-.486+i*.145,.58,.023,.05);
  f.rod(black,[-.34,.175,0],[-.34,.572,0],.307,14);
  for(const r of [.11,.22,.33])f.rod(steel,[-.34,.542+r*.1,0],[-.34,.6+r*.1,0],r,16);
  for(const d of signs){
    f.rail(paintY,[d*.938,.19,-1.73],[d*.938,.19,1.73],.47,.021,.84);
    for(let j=0;j<3;j++)f.pipe(black,[[d*.14+j*.06,.19,.52],[d*.21,.23,1.3+j*.068],[d*.71,.246,1.71+j*.14]],.026,5);
  }
  return f;
}
export function flipper(){
  const f=new Fabric('flipper');
  f.box(0x3a3631,0,-.024,0,.18,.182,.4);
  f.rod(pin,[0,0,-.239],[0,0,.239],.064);
  f.post(paintY,[.132,-.454,0],[.01,-.075,0],.105,.289,.134,.392);
  f.box(black,.128,-.413,0,.117,.093,.296);
  f.box(darkY,.154,-.465,0,.124,.05,.31);
  return f;
}

export function carriage(){
  const f=new Fabric('trolley');
  for(let s of signs){
    f.box(steel,s*1.8,31.51,0,.35,.62,8.92);
    f.box(white,s*1.8,31.19,0,.389,.08,8.94);
    f.box(white,0,31.5,s*3.97,4.42,.68,.59);
    f.box(paintY,0,31.53,s*4.3,3.68,.23,.095);
    f.box(0x3a3631,0,31.49,s*2.56,3.75,.452,.39);
    f.box(black,s*1.846,31.37,0,.091,.12,7.56);
    for(let d of signs){
      f.box(darkY,s*1.58,31.17,3.91*d,.82,.47,.67);
      f.rod(black,[s*1.46,31.7,d*4.28],[s*1.46,31.7,d*4.49],.4,12);
      f.rod(pin,[s*1.46,31.7,d*4.44],[s*1.46,31.7,d*4.54],.137,8);
      f.rod(black,[s*.679,31.392,d*3.12],[s*1.12,31.392,d*3.12],.418,14);
      f.rod(paintY,[s*.61,31.392,d*3.12],[s*.71,31.392,d*3.12],.423,14);
      f.rod(paintY,[s*1.08,31.392,d*3.12],[s*1.198,31.392,d*3.12],.418,14);
      f.rod(pin,[s*.55,31.392,d*3.12],[s*1.24,31.392,d*3.12],.144,10);
      f.box(white,s*.94,31.116,3.63*d,.812,.18,.16);
      f.box(black,s*1.71,31.116,1.56*d,.35,.25,.46);
      f.box(0xffcf80,s*1.71,30.967,1.56*d,.305,.058,.411);
    }
    f.box(steel,0,31.62,s*.8,3.63,.52,.24);
    f.rod(0x878379,[s*1.34,31.31,-2.02],[s*1.34,31.31,2.02],.24,9);
  }
  f.box(white,0,31.724,0,2.64,.291,3.38);
  f.box(0x3a3631,0,31.429,0,1.125,.424,1.52);
  f.rod(black,[-.38,31.33,0],[-.38,30.97,0],.36,10);
  for(let j=-2;j<=2;j++)f.box(steel,.3,31.213,.15*j,.42,.06,.062);
  return f;
}
export function suspension(){
  const f=new Fabric('cab-shell');
  const x=9.2,z=14;
  for(let d of signs){
    f.beam(white,[d*1.37,31.315,4.28],[x+d*1.37,31.315,z+1],.529,.665);
    f.box(white,x,31.21,z+d*1.39,3.81,.38,.43);
    f.beam(steel,[d*1.63,31.59,4.43],[x+d*1.63,31.59,z+1],.122,.13);
    f.beam(black,[d*1.655,31.67,4.43],[x+d*1.655,31.67,z+1],.048,.066);
    f.box(steel,x+d*1.17,30.92,z,.47,.52,.49);
    f.box(pin,x+d*1.17,29.27,z,.49,.18,.53);
    for(let i of signs)f.beam(white,[x+d*1.16,30.87,z],[x+d*1.16,29.04,z+i*1.26],.11,.09);
    f.rod(steel,[x+d*1.16,31.06,z],[x+d*1.16,28.97,z],.144,8);
  }
  f.beam(white,[-1.24,31.315,4.28],[x+1.25,31.315,z+1],.31,.34);
  f.box(white,x,31.21,z,3.81,.38,.52);
  f.box(white,x,28.87,z,3.49,.21,3.45);
  // Perimeter sill only. The front, sides and floor are through-glazed.
  // The station and first-person view share their furniture in operator.js.
  for(const d of signs){
    for(const [h,w,c] of [[26.08,.24,white],[26.23,.13,paintY],[26.34,.08,rubber]]){
      f.box(c,x+1.462*d,h,z,.54,w,3.41);
      f.box(c,x,h,z+d*1.447,2.42,w,.51);
    }
    // Stainless returns on the lower glazing frame, butted gaskets
    // and countersunk fasteners seen looking up through the floor.
    for(const side of [true,false]){
      const P=(u,y,v)=>side?[x+d*v,y,z+u]:[x+u,y,z+d*v];
      const len=side?3.405:2.37;
      for(const v of [1.212,1.68]){
        f.box(v<1.3?steel:pin,...P(0,25.956,v),side?.025:len,.014,side?len:.025);
        for(const u of side?[-1.446,-.695,-.081,.081,.695,1.446]:[-1.078,-.562,-.081,.081,.562,1.078]){
          const r=v+(v<1.3?.038:-.038);
          f.rod(0x838d91,P(u,25.962,r),P(u,25.949,r),.017,6,.014);
        }
      }
      for(const u of [0,-1.189,1.189]){
        f.box(0x667175,...P(u,25.958,1.445),side?.493:.009,.006,side?.009:.493);
        const sign=side?-d:d,outer=side?1.732:1.702;
        f.box(0x859297,...P(u,26.079,outer),side?.009:.008,.217,side?.008:.009);
        bleed(f,(du,h)=>P(u+sign*du+.014,26.198-h,outer+.003),white,.014,.141,.86);
      }
    }
    f.box(steel,x+1.186*d,26.17,z,.087,.11,2.43);
    f.box(steel,x,26.17,z+1.186*d,2.46,.11,.087);
    f.box(black,x+.562*d,26.13,z,.045,.042,2.41);
    f.box(rubber,x+1.608*d,26.52,z,.071,.134,3.27);
    f.box(rubber,x+1.442*d,28.486,z-1.563,.143,.38,.16);
  }
  for(let d of signs){
    for(let h of [26.363,28.655]){
      f.box(rubber,x+d*1.611,h,z,.056,.087,3.145);
      f.box(rubber,x,h,z+d*1.627,3.145,.087,.058);
    }
    for(let i of signs){
      f.box(rubber,x+1.48*i,27.49,z+d*1.612,.061,2.29,.079);
      f.box(steel,x+1.46*i,26.03,z+d*.989,.418,.255,.494);
      f.box(black,x+1.46*i,25.922,z+d*.989,.359,.103,.409);
      for(let k of signs)f.box(0xffefd3,x+1.46*i,25.866,z+d*.989+.079*k,.292,.02,.112);
      for(let h of [26.56,28.38])f.box(pin,x+i*1.455,h,z+d*1.672,.142,.172,.049);
    }
  }
  f.box(white,x,28.74,z,3.64,.11,3.61);
  f.box(steel,x,28.99,z,2.84,.18,2.68);
  f.box(white,x+.81,29.22,z,.98,.51,1.69);
  for(let i=0;i<5;i++)f.box(steel,x+.81,29.47,z+(i-2)*.26,.88,.07,.091);
  for(const d of signs){
    for(const s of signs)f.box(white,x+1.59*d,27.45,z+1.61*s,.151,2.6,.16);
    f.box(white,x+d*1.62,27.45,z,.13,2.55,.119);
    f.box(white,x,27.45,z+d*1.636,.138,2.55,.094);
    f.box(steel,x,26.57,z+d*1.641,3.27,.091,.083);
  }
  for(const d of signs){
    f.box(black,x+1.54*d,26.44,z+1.642,.31,.21,.123);
    f.box(hazard,x+d*1.54,26.45,z+1.707,.23,.145,.068);
    f.box(paintY,x+d*1.58,28.76,z+1.62,.171,.105,.22);
    f.rod(black,[x+.04*d,26.82,z+1.68],[x+1.03*d,27.99,z+1.68],.022,5);
    f.beam(black,[x+.94*d,27.2,z+1.68],[x+1.09*d,28.41,z+1.68],.046);
  }
  // Sliding door, stand-off handle and a weatherproof junction box.
  for(let d of signs){
    f.box(steel,x+1.655,27.48,z-.77+.648*d,.065,2.33,.067);
    f.box(steel,x+1.655,27.48+d*1.165,z-.77,.065,.067,1.36);
    f.box(pin,x+1.715,27.21+d*.18,z-.279,.171,.056,.058);
  }
  f.box(steel,x+1.681,26.55,z-.77,.051,.47,1.28);
  f.rod(paintY,[x+1.801,27.02,z-.279],[x+1.801,27.4,z-.279],.027,9);
  f.box(steel,x+1.65,26.47,z+.72,.27,.39,1.17);
  f.box(white,x+1.79,26.51,z+.72,.072,.38,1.18);
  f.box(hazard,x+1.83,26.56,z+.81,.015,.099,.54);
  f.box(0x65737a,x+1.9,26.03,z,1.39,.16,3.38);
  f.rail(paintY,[x+2.52,26.12,z-1.65],[x+2.52,26.12,z+1.65]);
  return f;
}

// The outer skin has no opaque backing. Its grazing tint changes with angle.
export function glazing(parent){
  const f=new Fabric(),x=9.2,z=14;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const p=(u,h)=>[x+dx*1.606+dz*u,h,z+dz*1.617-dx*u];
    f.face(0xffffff,p(-1.584,26.32),p(1.584,26.32),p(1.584,28.74),p(-1.584,28.74));
  }
  f.face(0xffffff,[x-1.2,26.16,z+1.2],[x+1.2,26.16,z+1.2],[x+1.2,26.16,z-1.2],[x-1.2,26.16,z-1.2]);
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec3 vNormalW, vPos;
      void main(){vec4 p=modelMatrix*vec4(position,1.);
        vNormalW=mat3(modelMatrix)*normal;vPos=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 vNormalW,vPos;
      void main(){
        vec3 v=normalize(cameraPosition-vPos),n=normalize(vNormalW);
        vec3 r=reflect(-v,n);
        float f=pow(1.-abs(dot(n,v)),3.);
        float skyline=smoothstep(-.14,.18,r.y);
        float skybar=1.-smoothstep(.011,.11,abs(r.y-.155*r.x-.23));
        vec3 col=mix(vec3(.014,.075,.121),vec3(.242,.46,.58),skyline)+vec3(.38,.313,.23)*skybar;
        gl_FragColor=vec4(col,.235+.421*f+.107*skyline);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  mat.forceSinglePass=true;
  const panes=f.put(parent,mat);panes.castShadow=panes.receiveShadow=false;
}
