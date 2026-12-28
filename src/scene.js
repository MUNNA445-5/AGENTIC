import {runCPU} from "./software.js"
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { rover, miner, typeObject } from './models'
const clamp=x=>Math.min(1,Math.max(0,x))
const id=s=>document.getElementById(s)
const root=document.documentElement

function passage(){
 const scene=new T.Scene()
 scene.background=new T.Color(0x081b28)
 scene.fog=new T.FogExp2(0x0b2737,.044)
 const cam=new T.PerspectiveCamera(63,1,.1,110)
 const group=new T.Group()
 scene.add(group)
 const parts=[]
 function beam(x,y,z,w,h,d,c,angle=0){
  const geo=new T.BoxGeometry(w,h,d)
  geo.rotateZ(angle);geo.translate(x,y,z)
  const color=new T.Color(c),arr=[]
  for(let i=0;i<geo.attributes.position.count;i++){
   const n=geo.attributes.normal
   const light=.67+n.getY(i)*.19+n.getZ(i)*.36+n.getX(i)*.08
   arr.push(color.r*light,color.g*light,color.b*light)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(arr,3))
  parts.push(geo)
 }
 for(let j=0;j<19;j++){
  const z=-j*4
  beam(0,3.45,z,5.66,.37,.64,0x294155)
  beam(0,3.18,z,1.85,.086,.26,0xa2fff5)
  beam(0,3.06,z,2.65,.048,.39,0x316465)
  beam(0,-3.3,z,11,.4,4,0x10202a)
  beam(0,3.85,z,9,.4,4,0x0d1b27)
  for(let k=0;k<5;k++)beam(0,-3.05,z+k*.8-2,3.8,.135,.31,0x273741)
  for(const s of [-1,1]){
   beam(s*4.76,0,z,.5,7,4,0x101e2b)
   beam(s*4.22,-.64,z,.39,5.15,.71,0x244254)
   beam(s*3.486,2.62,z,.39,2.28,.71,0x344d5a,s*Math.PI*.25)
   beam(s*3.49,2.62,z+.371,.054,2.12,.05,0x71e9ed,s*Math.PI*.25)
   beam(s*4.21,.69,z+.377,.053,2.45,.05,0x65e9f2)
   beam(s*4.23,-2.38,z+.384,.095,.91,.065,0x3ba19b)
   beam(s*1.29,-2.914,z,.108,.202,4,0x77929d)
   beam(s*1.29,-2.79,z,.135,.052,4,0x9bd2cc)
   beam(s*3.44,-2.921,z,.72,.2,4,0x172b37)
   beam(s*3.54,-2.789,z,.048,.035,4,0x349e9a)
   beam(s*4.02,-1.73,z,.105,.18,4,0x405662)
   beam(s*4.32,.09,z,.088,.14,4,0x4b5663)
   beam(s*4.32,.48,z,.071,.14,4,0x475965)
   beam(s*4.26,-.97,z+.36,.33,.79,.075,0x10202f)
   for(let k=0;k<4;k++)beam(s*4.25,-1.22+k*.166,z+.41,.25,.065,.04,0xc38f41,.32)
   if(j%2===0){
    beam(s*3.88,-2.127,z,.18,.42,.2,0xf6a843)
    beam(s*3.88,-2.127,z+.117,.071,.29,.01,0xffeac2)
   }
  }
 }
 const geo=mergeGeometries(parts)
 parts.forEach(o=>o.dispose())
 group.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true})))
 // A repeating band of dust motes, lit by the moving camera.
 const dots=[]
 for(let i=0;i<1200;i++)dots.push(Math.random()*8-4,Math.random()*6-3,-Math.random()*62)
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(dots,3)),new T.PointsMaterial({size:.028,color:0x99fff4,transparent:true,opacity:.65,depthWrite:false}))
 scene.add(dust)
 const glow=new T.PlaneGeometry(16,9)
 const haze=new T.Mesh(glow,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 pos;void main(){pos=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 pos;void main(){vec2 p=pos-.5;float v=max(0.,1.-length(p)*2.0);gl_FragColor=vec4(.06,.72,.75,v*v*.55);}`}))
 haze.position.z=-24;scene.add(haze)
 return {scene,cam,frame(t,m){
  const z=m.offset*13.7
  group.position.z=(z+1)%8-1
  dust.position.z=z%23
  dust.position.y=.2*Math.sin(t*.65)
  cam.position.set(.36*m.dx+.43*Math.sin(z*.13),.05-m.dy*.22,.1)
  cam.lookAt(0,-.59+Math.sin(z*.14)*.32,-12)
 }}
}
export function start(m,reduced){
 const c=id('objects'),tunnel=id('track')
 const lite=()=>{root.classList.remove('running','gl-title');root.classList.add('lite')}
 const setup=(canvas,alpha)=>{
  const gl=canvas.getContext('webgl2',{alpha,antialias:alpha,powerPreference:'low-power',premultipliedAlpha:true})
  if(!gl)throw Error('Use lightweight scene')
  const r=new T.WebGLRenderer({canvas,context:gl,alpha,antialias:alpha})
  r.setClearColor(0x000000,0);r.autoClear=false
  return r
 }
 let renderer;try{renderer=setup(c,true)}catch{return runCPU(m,reduced,rover(),miner())}
 const bot=rover(),person=miner()
 const objectCam=new T.PerspectiveCamera(34,1,.1,100)
 let back,track,words=[]
 const lines=[...document.querySelectorAll('.word')]
 try{words=lines.map(el=>({el,...typeObject(el.dataset.word)}))}catch{}
 let width=0,height=0,dirty=true,dead=false,prev=0,tick=0,awake=true
 const resize=()=>{
  width=window.innerWidth;height=window.innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,2200/width))
  renderer.setSize(width,height,false)
  if(back){back.setPixelRatio(Math.min(devicePixelRatio,1.15,1550/width));back.setSize(width,height,false);track.cam.aspect=width/height;track.cam.updateProjectionMatrix()}
  dirty=true
 }
 function viewport(el){
  const b=el.getBoundingClientRect()
  if(b.width<2||b.height<2||b.bottom<0||b.top>height)return
  const y=height-b.bottom
  renderer.setViewport(b.x,y,b.width,b.height);renderer.setScissor(b.x,y,b.width,b.height)
  return b
 }
 function model(el,data,time){
  const b=viewport(el)
  if(!b)return
  objectCam.aspect=b.width/b.height;objectCam.updateProjectionMatrix()
  objectCam.position.z=data.height/(2*Math.tan(objectCam.fov*Math.PI/360))
  data.frame(time,m)
  renderer.render(data.scene,objectCam)
 }
 function paint(now){
  const time=reduced.matches?0.5:now*.001
  if(m.scroll>.47){
   if(!back){try{track=passage();back=setup(tunnel,false);resize()}catch{back=null;return}}
   track.frame(time,m)
   back.clear();back.render(track.scene,track.cam)
  }
  const intro=m.scroll<.46
  const figure=id('figure')
  const avatar=m.scroll>.64&&figure.getBoundingClientRect().bottom>0&&!figure.parentNode.classList.contains('photo')
  if(!intro&&!avatar&&!dirty&&c.style.opacity==='0')return
  c.style.opacity=intro?'var(--bot-ink)':avatar?'var(--about)':'0'
  renderer.setScissorTest(false)
  renderer.clear()
  if(!intro&&!avatar)return
  renderer.setScissorTest(true)
  if(intro){
   if(m.scroll<.37)for(const word of words){
    if(viewport(word.el)){word.frame(time,m);const material=word.scene.children[0].material;material.uniforms.alpha.value=parseFloat(root.style.getPropertyValue('--ink')||1);renderer.render(word.scene,word.cam)}
   }
   model(id('robot'),bot,time)
  }
  if(avatar)model(figure,person,time)
  renderer.setScissorTest(false)
 }
 function frame(now){
  tick=0;if(!awake||dead)return
  const renderAnimated=!reduced.matches&&(m.scroll<.47||m.scroll>.49)&&!document.querySelector("dialog[open]")
  const period=m.offset>2?63:32
  try{
   if(dirty||(renderAnimated&&now-prev>=period)){
    paint(now);dirty=false;prev=now
   }
  }catch{dead=true;lite();return}
  if(renderAnimated)tick=requestAnimationFrame(frame)
 }
 m.draw=()=>{dirty=true;if(!tick)tick=requestAnimationFrame(frame)}
 const observe=new MutationObserver(m.draw);observe.observe(id('figure').parentNode,{attributes:true,attributeFilter:['class']});observe.observe(document.querySelector('dialog'),{attributes:true,attributeFilter:['open']})
 for(const can of [c,tunnel])can.addEventListener('webglcontextlost',()=>{lite();dead=true;c.style.display='none'})
 document.addEventListener('visibilitychange',()=>{awake=!document.hidden;if(awake)m.draw()})
 window.addEventListener('resize',()=>{resize();m.draw()})
 reduced.addEventListener('change',m.draw)
 resize();paint(0)
 root.classList.add('running')
 if(words.length===3)root.classList.add('gl-title')
 m.draw()
}
