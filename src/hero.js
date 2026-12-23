// The Cycles negative extends the 3840 × 2160 lens by 768 pixels to
// either side and 360 above and below. Match Three's *shifted* frustum.
// Plain object-fit:cover would lose the crane tips and jump at 4:3.
export function titleCrop(width,height,pose,reference){
  const tan=fov=>Math.tan(fov*Math.PI/360);
  const focalPixels=height/(2*tan(pose.fov));
  const scale=2*tan(reference.fov)*focalPixels/2160;
  const w=5376*scale,h=2880*scale;
  return {width:w,height:h,
    left:(width-w)/2+(reference.offset-pose.offset)*focalPixels,
    top:(height-h)/2};
}

export function titleImage(camera,loaded,instant){
  const element=document.getElementById('hero'),menu=document.getElementById('title');
  const image=element.querySelector('img'),source=element.querySelector('source');
  let ready=false,failed=false,elapsed=0,fade=null,outro=null,action=null;
  const decoded=image.decode().catch(async()=>{
    // Browsers without AVIF support select the JPEG up front. Also handle
    // a decoder that advertises AVIF but cannot open this large image.
    source.remove();
    image.src=image.getAttribute('src');
    await image.decode();
  });
  Promise.all([decoded,loaded]).then(()=>{ready=true},()=>{failed=true;hide()});

  function resize(){
    if(element.hidden)return;
    const w=innerWidth,h=innerHeight;
    const crop=titleCrop(w,h,camera(0,w/h),camera(0,16/9));
    for(const property in crop)image.style[property]=crop[property]+'px';
    // Beyond the 2.49:1 gate, let the registered live scene extend the sides.
    image.style.maskImage=crop.left>.1?
      'linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)':'';
  }
  function show(){
    hide();
    elapsed=0;
    element.hidden=failed;
    resize();
  }
  function hide(){
    element.hidden=true;
    menu.inert=false;
    fade?.cancel();outro?.cancel();
    fade=outro=action=null;
    removeEventListener('keydown',finish,true);
    removeEventListener('pointerdown',finish,true);
  }
  function finish(){
    const launch=action;
    hide();
    launch?.();
  }
  function dissolve(ms,opacity=1){
    fade?.cancel();
    fade=element.animate([{opacity},{opacity:0}],{
      duration:ms,easing:'cubic-bezier(.4,0,.24,1)',fill:'forwards'
    });
    fade.onfinish=finish;
  }
  function start(launch){
    if(action)return;
    if(instant()||element.hidden||!ready)return launch();
    // A quick start still passes through the matching live berth. Skip
    // the transition on the first control input so it reaches the cab.
    action=launch;
    const opacity=Number(getComputedStyle(element).opacity);
    const ms=Math.max(130,460*opacity);
    menu.inert=true;
    outro=menu.animate([{opacity:1},{opacity:0}],{duration:ms*.78,fill:'forwards'});
    addEventListener('keydown',finish,true);
    addEventListener('pointerdown',finish,true);
    dissolve(ms,opacity);
  }
  function live(seconds){
    if(element.hidden)return true;
    if(ready&&!fade){
      elapsed+=Math.min(seconds,.3);
      if(elapsed>=3.6)dissolve(1850);
    }
    // Hold frame zero under the fade so the booms and cables never double.
    return false;
  }
  return {show,hide,resize,live,start};
}
