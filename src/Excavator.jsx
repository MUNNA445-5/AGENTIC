import React,{useEffect,useRef} from 'react'
import {Icon} from './Logo'

function mount(container,motion){
  const $=s=>container.querySelector(s)
  const viewer=$('.turntable'),model=$('.diorama'),status=$('.turn-error')
  const back=$('#space'),front=$('#near')
  const life=new AbortController()
  let disposed=false,statusTimer
  const spin=$('#orbit').getContext('2d'), hint=$('#drag-instruction');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let seed=19;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
  const tau=Math.PI*2;
  function fix(canvas){
    const rect=canvas.getBoundingClientRect(),ratio=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);
    const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);return ctx;
  }
  const points=Array.from({length:80},()=>({az:rand()*tau,rate:rand()*.12+.045,
    elev:rand()-.5,rad:.365+rand()*.075,sz:rand()**3*1.8+.31,alpha:rand()*.68+.21}));
  let bg,fg,size,visible=false,request=0;
  let tiltX=0,tiltY=0,targetX=0,targetY=0,yaw=0,angle=0,velocity=0,drag=null;
  function resize(){
    bg=fix(back);fg=fix(front);size=back.getBoundingClientRect().width;
    wake();
  }
  function orbit(time){
    const s=size,x=s*.506,y=s*.537;
    const a=-.255+tiltY*.12,b=.195+tiltX*.08;
    const phase=time*.0001+angle/120*tau;
    [bg,fg].forEach((ctx,i)=>{
      ctx.clearRect(0,0,s+1,s+1);
      ctx.save();ctx.translate(x-tiltX*s*.008,y-tiltY*s*.008);
      ctx.rotate(a);
      for (const r of [.434,.453]){
        const radius=s*r;
        ctx.beginPath();
        const thin=r>.44;
        ctx.setLineDash(thin?[1.3,7]:[]);
        ctx.ellipse(0,0,radius,radius*b,0,i?0:Math.PI,i?Math.PI:tau);
        const g=ctx.createLinearGradient(-radius,0,radius,0);
        g.addColorStop(0,'rgba(83,159,255,.74)');g.addColorStop(.35,'rgba(60,128,255,.16)');g.addColorStop(.65,'rgba(59,132,255,.15)');g.addColorStop(1,'rgba(107,178,255,.77)');
        ctx.strokeStyle=g;ctx.globalAlpha=thin?.64:.8;ctx.lineWidth=thin?1:.9;ctx.stroke();
      }
      ctx.setLineDash([]);ctx.globalAlpha=1;
      for(const off of [.2,2.93,4.36]){
        const u=phase+off;
        if((Math.sin(u)>0)!==Boolean(i))continue;
        const px=Math.cos(u)*.434*s,py=Math.sin(u)*.434*s*b;
        let glow=ctx.createRadialGradient(px,py,0,px,py,16);
        glow.addColorStop(0,'#8edbff');glow.addColorStop(.24,'#1585ffc2');glow.addColorStop(1,'#145cff00');
        ctx.fillStyle=glow;ctx.fillRect(px-16,py-16,32,32);ctx.fillStyle='#e4fcff';
        ctx.beginPath();ctx.arc(px,py,off===4.36?1.6:2.55,0,tau);ctx.fill();
      }
      ctx.restore();
    });
    const tilt=tiltY*.18+.23;
    for(const p of points){
      const u=p.az+time*.001*p.rate+angle/120*tau,dx=Math.cos(u)*p.rad,dz=Math.sin(u)*p.rad;
      let dy=p.elev*.68;
      const d=dz*Math.cos(tilt)-dy*Math.sin(tilt);
      const k=1/(1-.26*d);
      const X=x+s*(dx+tiltX*d*.23)*k,Y=y+s*(dy*Math.cos(tilt)+dz*Math.sin(tilt))*k;
      const c=d>0?fg:bg;
      c.beginPath();c.arc(X,Y,p.sz*k,0,tau);c.fillStyle='rgba(96,165,255,'+p.alpha+')';c.fill();
    }
  }
  // Each pack holds every tenth camera angle, so a full orbit works with the first pack.
  const packed=new Map(),decoded=new Map(),pending=new Set(),loading=new Set();
  let lastFrame=0,requested=0;
  function showNotice(msg){
    status.textContent=msg;clearTimeout(statusTimer);
    statusTimer=setTimeout(()=>status.textContent='',3800);
  }
  async function load(part){
    if(disposed||loading.has(part))return;
    loading.add(part);
    try{
      const response=await fetch('/orbit/'+part+'.bin',{signal:life.signal});
      if(!response.ok)throw Error();
      const buffer=await response.arrayBuffer(),dv=new DataView(buffer);
      for(let offset=0;offset<dv.byteLength;){
        const id=dv.getUint8(offset),len=dv.getUint32(offset+1,true);offset+=5;
        if(len<100||offset+len>dv.byteLength)throw Error();
        packed.set(id,new Blob([new Uint8Array(buffer,offset,len)],{type:'image/webp'}));offset+=len;
      }
      wake();
    }catch{
      loading.delete(part);if(disposed)return;
      if(!packed.size){hint.textContent='Drag to retry';showNotice('Rotation could not load. Please try again.')}
    }
  }
  let buffering=false;
  async function warm(){
    if(buffering)return;
    buffering=true;
    for(let i=0;i<10&&!disposed;i+=2)await Promise.all([load(i),load(i+1)]);
    buffering=false;
  }
  const wrap=n=>(n%120+120)%120;
  function dist(a,b){return Math.min(wrap(a-b),wrap(b-a))}
  async function decode(i){
    if(!i || !packed.has(i)||pending.has(i)||decoded.has(i))return;
    pending.add(i);
    try{
      let pic;
      if(typeof createImageBitmap==='function')pic=await createImageBitmap(packed.get(i));
      else {
        pic=new Image();pic.src=URL.createObjectURL(packed.get(i));await pic.decode();URL.revokeObjectURL(pic.src);
      }
      if(disposed){pic.close?.();return}
      decoded.set(i,pic);
      if(decoded.size>18){
        const old=[...decoded.keys()].sort((a,b)=>dist(b,requested)-dist(a,requested))[0];
        decoded.get(old)?.close?.();decoded.delete(old);
      }
      wake();
    }catch{packed.delete(i)}finally{pending.delete(i)}
  }
  function frame(i){
    requested=i;
    let best=i;
    if(i&&!packed.has(i)){
      best=0;
      for(const key of packed.keys())if(dist(key,i)<dist(best,i))best=key;
    }
    if(best && !decoded.has(best)){
      if(pending.size<5)decode(best);
      best=0;
      for(const key of decoded.keys())if(dist(key,i)<dist(best,i))best=key;
    }
    if(lastFrame!==best){
      if(best){
        spin.clearRect(0,0,710,710);spin.drawImage(decoded.get(best),0,0,710,710);
      }
      model.classList.toggle('rotated',best!==0);lastFrame=best;
    }
    if(!drag && Math.abs(velocity)<.02 && i) {decode(wrap(i+1));decode(wrap(i-1))}
    const deg=best*3;
    if(viewer.getAttribute('aria-valuenow')!==String(deg)){
      viewer.setAttribute('aria-valuenow',deg);viewer.setAttribute('aria-valuetext',deg+' degrees');
    }
    const label=(Math.abs(yaw)>.45&&!packed.size&&loading.size)?'Loading rotation…': (drag?'Rotating':'Drag to rotate');
    if(hint.textContent!==label) hint.textContent=label;
  }
  let last=0,clock=0,auto=false;
  const spinButton=$('#spin');
  function play(value){
    auto=value;spinButton.setAttribute('aria-pressed',String(value));
    spinButton.textContent=value?'Pause':'Auto spin';
    if(value){warm();velocity=0;wake()}
  }
  spinButton.onclick=()=>play(!auto);
  function tick(t){
    request=0;
    if(!visible||document.hidden)return;
    const dt=Math.min(40,t-last||16);last=t;
    const idleMotion=!reduce.matches; if(auto)yaw+=dt*.008;
    if(idleMotion)clock+=dt;
    if(!drag&&Math.abs(velocity)>.006){
      yaw+=velocity*dt/16;velocity*=Math.pow(.9,dt/16);
    }else velocity=0;
    const ease=reduce.matches?1:1-Math.exp(-dt/92);

    targetX=motion.dx
    targetY=motion.dy
    if(motion.input==='sensor' && Math.abs(targetX)>.06 && !packed.size)warm()
    tiltX+=(targetX-tiltX)*ease;tiltY+=(targetY-tiltY)*ease
    const targetAngle=yaw+(motion.input==='sensor'?tiltX*10:0)
    angle+=(targetAngle-angle)*(drag||reduce.matches?1:1-Math.exp(-dt/67));
    const drift=idleMotion?Math.sin(clock*.00122)*5:0;
    model.style.transform='perspective(1000px) translate3d('+tiltX*13+'px,'+(tiltY*10+drift)+'px,0) rotateX('+(-tiltY*7)+'deg) rotateY('+tiltX*10+'deg) rotateZ('+tiltX*1.9+'deg)';
    frame(wrap(Math.round(angle)));orbit(clock);
    if(auto || idleMotion || drag || velocity || Math.abs(targetAngle-angle)>.01 || Math.abs(targetX-tiltX)+Math.abs(targetY-tiltY)>.004)wake();
  }
  function wake(){if(!disposed&&!request&&visible&&!document.hidden)request=requestAnimationFrame(tick)}
  viewer.addEventListener('pointerenter', e=>{if(e.pointerType==='mouse'&&!navigator.connection?.saveData)load(0)});
  viewer.addEventListener('pointerdown',e=>{
    if(e.button!==0 || drag)return;
    play(false);drag={x:e.clientX,last:e.clientX,yaw,id:e.pointerId,t:e.timeStamp,speed:0};velocity=0;
    viewer.setPointerCapture(e.pointerId);viewer.classList.add('grab');warm();wake();
  });
  viewer.addEventListener('pointermove',e=>{
    if(drag && e.pointerId===drag.id){
      const step=83/viewer.offsetWidth;
      yaw=drag.yaw+(e.clientX-drag.x)*step;
      drag.speed=clamp((e.clientX-drag.last)*step*16/Math.max(8,e.timeStamp-drag.t),-1.5,1.5);
      drag.last=e.clientX;drag.t=e.timeStamp;wake();
    }
  },{passive:true});
  function release(e){
    if(!drag||drag.id!==e.pointerId)return;
    velocity=reduce.matches||e.type!=='pointerup'||e.timeStamp-drag.t>90?0:drag.speed;
    viewer.classList.remove('grab');drag=null;wake();
  }
  ['pointerup','lostpointercapture','pointercancel'].forEach(name=>viewer.addEventListener(name,release));
  function reset(){play(false);yaw=velocity=0;angle=angle-120*Math.round(angle/120);motion.center?.();targetX=targetY=0;wake()}
  $('#reset').onclick=reset;
  viewer.addEventListener('keydown',e=>{
    const delta={ArrowRight:4,ArrowUp:4,ArrowLeft:-4,ArrowDown:-4,PageUp:10,PageDown:-10}[e.key];
    if(delta||['Home','End','0'].includes(e.key)){
      e.preventDefault();
      if(delta){play(false);yaw+=delta;velocity=0;warm();wake()}else reset();
    }
  });

  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()})
  const bounds=new ResizeObserver(resize)
  observer.observe(viewer)
  bounds.observe(viewer)
  document.addEventListener('visibilitychange',wake,{signal:life.signal})
  reduce.addEventListener('change',reset,{signal:life.signal})
  motion.orbit=wake
  resize()
  return ()=>{
    disposed=true
    life.abort()
    observer.disconnect()
    bounds.disconnect()
    clearTimeout(statusTimer)
    cancelAnimationFrame(request)
    delete motion.orbit
    for(const pic of decoded.values())pic.close?.()
    packed.clear()
    decoded.clear()
  }
}

export default function Excavator({motion}) {
  const ref=useRef()
  useEffect(()=>mount(ref.current,motion),[motion])
  return <div className="excavator" ref={ref}>
    <div className="turntable" role="slider" tabIndex={0} aria-label="Rotate the 3D excavator"
      aria-valuemin="0" aria-valuemax="357" aria-valuenow="0" aria-valuetext="0 degrees" aria-describedby="drag-instruction">
      <canvas id="space" aria-hidden="true"/>
      <div className="diorama">
        <img loading="lazy" src="/mine.webp" draggable="false" alt="Excavator on a cutaway of coal and rock"/>
        <canvas id="orbit" width="710" height="710" aria-hidden="true"/>
      </div>
      <canvas id="near" aria-hidden="true"/>
    </div>
    <div className="turn-tools">
      <button id="spin" type="button" aria-pressed="false">Auto spin</button>
      <span><Icon name="rotate" size={20}/><span id="drag-instruction">Drag to rotate</span></span>
      <button id="reset" type="button">Reset</button>
    </div>
    <div className="turn-error" role="status"/>
  </div>
}
