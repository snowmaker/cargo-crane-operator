const codes=['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Space','Shift'];
export function controls(canvas,sim,ui){
  function release(){
    sim.setKeys({});sim.joy=null;
  }
  function press(e){
    if(document.documentElement.classList.contains('touch'))return;
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    const key=e.code==='Space'?'Space':e.key;
    if(key==='Escape'){
      e.preventDefault();if(!e.repeat)ui.settings();return;
    }
    if(ui.paused())return;
    if(e.target.closest?.('button,input,select')&&['Enter','Space'].includes(key))return;
    if(key==='Enter'&&sim.state.done){if(!e.repeat)ui.replay();return}
    if(key.toLowerCase()==='f'&&!sim.state.done){
      e.preventDefault();if(!e.repeat)ui.floor();return;
    }
    if(key.toLowerCase()==='c'&&!sim.state.done){
      e.preventDefault();if(!e.repeat)ui.camera();return;
    }
    if(!codes.includes(key))return;
    e.preventDefault();
    if(e.repeat)return;
    canvas.focus({preventScroll:true});
    ui.gesture();
    sim.setKeys({...sim.keys,[key]:true});ui.changed();
  }
  function releaseKey(e){
    const key=e.code==='Space'?'Space':e.key;
    if(codes.includes(key)){
      sim.setKeys({...sim.keys,[key]:false});ui.changed();
    }
  }
  addEventListener('keydown',press);
  addEventListener('keyup',releaseKey);
  addEventListener('blur',release);
  canvas.addEventListener('pointerdown',e=>{
    canvas.focus({preventScroll:true});ui.gesture();
    if(!sim.mouseMode||sim.state.done||ui.paused()||e.button!==0)return;
    const {clientX:x,clientY:y}=e;
    sim.joy={x0:x,y0:y,x,y};
    canvas.setPointerCapture(e.pointerId);e.preventDefault();ui.changed();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!sim.joy)return;
    sim.joy={...sim.joy,x:e.clientX,y:e.clientY};ui.changed();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(event,e=>{
      if(!sim.joy||e.type==='pointerup'&&e.button!==0)return;
      sim.joy=null;ui.changed();
    });
  }
  canvas.addEventListener('contextmenu',e=>{
    if(!sim.mouseMode||ui.paused())return;
    e.preventDefault();sim.space();ui.changed();
  });
  return release;
}
