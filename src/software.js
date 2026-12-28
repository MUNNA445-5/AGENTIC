// An alternate renderer for devices without a WebGL2 context. It uses the
// same animated meshes and joint transforms with a small CPU depth buffer.
import {Matrix3, Vector3, Color} from 'three'
const scalar=(x,a,b)=>Math.min(b,Math.max(a,x))
export function painter(parent,model,size){
 const cv=document.createElement('canvas')
 cv.className='soft-model'
 cv.setAttribute('aria-hidden','true')
 const w=cv.width=size,h=cv.height=size,ctx=cv.getContext('2d')
 const frame=ctx.createImageData(w,h),depth=new Float32Array(w*h),pixels=frame.data
 const normal=new Matrix3(),n=new Vector3(),p=new Vector3(),c=new Color()
 const camera=model.height/(2*Math.tan(Math.PI*17/180)),scale=h*camera/model.height
 const meshes=[]
 model.scene.traverse(o=>{
  if(!o.isMesh)return
  const geo=o.geometry
  meshes.push({o,pos:geo.getAttribute('position'),norm:geo.getAttribute('normal'),index:geo.index?.array,out:new Float32Array(geo.getAttribute('position').count*6)})
 })
 parent.append(cv)
 function draw({o,pos,norm,index,out}){
  const col=o.material.color,lit=!o.material.isMeshBasicMaterial
  normal.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
   const z=camera-p.z,id=i*6
   out[id]=w/2+scale*p.x/z;out[id+1]=h/2-scale*p.y/z;out[id+2]=z
   c.copy(col)
   if(lit){
    n.fromBufferAttribute(norm,i).applyNormalMatrix(normal)
    const main=Math.max(0,-.52*n.x+.67*n.y+.53*n.z),rim=Math.max(0,.65*n.x+.56*n.y-.51*n.z)
    const spec=.31*Math.max(0,(-.33*n.x+.372*n.y+.868*n.z))**30
    const f=.47+.69*main+.17*n.y+.37*rim
    c.r=c.r*f+spec;c.g=c.g*f+spec+rim*.045;c.b=c.b*f+spec+rim*.083
   }
   c.convertLinearToSRGB()
   out[id+3]=255*c.r;out[id+4]=255*c.g;out[id+5]=255*c.b
  }
  const len=index?index.length:pos.count
  for(let v=0;v<len;v+=3){
   const a=(index?index[v]:v)*6,b=(index?index[v+1]:v+1)*6,d=(index?index[v+2]:v+2)*6
   const x=out[a],y=out[a+1],xb=out[b],yb=out[b+1],xc=out[d],yc=out[d+1]
   const dx=xb-x,dy=yb-y,ex=xc-x,ey=yc-y,det=dx*ey-dy*ex
   if(det>=-0.0001)continue
   const x1=Math.max(0,Math.ceil(Math.min(x,xb,xc))),x2=Math.min(w-1,Math.floor(Math.max(x,xb,xc)))
   const y1=Math.max(0,Math.ceil(Math.min(y,yb,yc))),y2=Math.min(h-1,Math.floor(Math.max(y,yb,yc)))
   for(let iy=y1;iy<=y2;iy++)for(let ix=x1;ix<=x2;ix++){
    const u=((ix-x)*ey-(iy-y)*ex)/det
    if(u<0||u>1)continue
    const q=(dx*(iy-y)-dy*(ix-x))/det,t=1-q-u
    if(q<0||t<0)continue
    const j=iy*w+ix,z=out[a+2]*t+out[b+2]*u+out[d+2]*q
    if(z>depth[j])continue
    depth[j]=z
    const k=j*4
    for(let l=0;l<3;l++)pixels[k+l]=out[a+3+l]*t+out[b+3+l]*u+out[d+3+l]*q
    pixels[k+3]=255
   }
  }
 }
 return (t,m)=>{
  model.frame(t,m);model.scene.updateMatrixWorld(true)
  depth.fill(1e3);pixels.fill(0)
  for(const mesh of meshes)draw(mesh)
  ctx.putImageData(frame,0,0)
 }
}

export function drift(el){
 const ctx=el.getContext('2d')
 let w=0,h=0
 return m=>{
  const width=innerWidth,height=innerHeight,s=Math.min(1.4,1600/width)
  if(w!==width||h!==height){
   w=width;h=height;el.width=w*s;el.height=h*s;ctx.setTransform(s,0,0,s,0,0)
  }
  const span=Math.max(w*.7,h),offset=m.offset*4.4
  const x=w*(.5-.05*Math.sin(offset*.23))-.012*w*m.dx,y=h*(.532+Math.cos(offset*.29)*.025)-m.dy*.017*h
  const sky=ctx.createRadialGradient(x,y,0,x,y,span*.73)
  sky.addColorStop(0,'#177d88');sky.addColorStop(.1,'#10505d');sky.addColorStop(.24,'#0b2a37');sky.addColorStop(.64,'#07151f');sky.addColorStop(1,'#030711')
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
  ctx.save();ctx.translate(x,y)
  function line(path,thick,color,glow){
   ctx.lineWidth=thick;ctx.strokeStyle=color
   ctx.shadowBlur=glow||0;ctx.shadowColor=color;ctx.beginPath()
   for(let i=0;i<path.length;i+=2)ctx.lineTo(path[i],path[i+1])
   ctx.stroke()
  }
  const pts=(r,f)=>[-r*.86,r*f,-r*.86,-r*.34,-r*.55,-r*.63,r*.55,-r*.63,r*.86,-r*.34,r*.86,r*f]
  for(const side of [1,-1]){
   for(let i=0;i<6;i++)line([0,0,side*span*1.4,span*(-.36+i*.19)],i%2?3:1,'#0e2834')
   line([0,0,span*1.7*side,-span*.68],9,'#1b3c48')
  }
  for(let i=29;i>=1;i--){
   const z=i-offset%1,r=span*1.09/(z+.03)
   if(r>span*2.2)continue
   ctx.globalAlpha=scalar((30-z)/22,0,1)
   line(pts(r,.66),r*.103,'#030d16')
   line(pts(r,.66),r*.071,'#183444')
   line(pts(r*.993,.66),r*.052,'#07131e')
   line(pts(r*.967,.39),Math.max(.5,r*.004),'#369598',i<10?8:0)
   for(const side of [1,-1]){
    line([side*r*.828,-r*.297,side*r*.828,-r*.01],Math.max(.5,r*.006),'#60f5ee',i<10?12:0)
    line([side*r*.84,r*.26,side*r*.84,r*.32],r*.012,'#f3a646',i<10?7:0)
   }
   line([-r*.12,-r*.595,r*.12,-r*.595],r*.009,'#b5f9ff',i<9?15:0)
   line([-r*.843,r*.657,r*.843,r*.657],r*.04,'#091a27')
   for(let j=0;j<4;j++){
    const depth=span*1.09/(z+.03+j*.25)
    line([-depth*.378,depth*.657,depth*.378,depth*.657],depth*.022,'#010b13')
   }
  }
  ctx.globalAlpha=.65
  for(const side of [1,-1]){
   line([0,0,side*span*.42,span],11,'#000912')
   line([0,0,side*span*.42,span],2.5,'#548798')
   line([0,0,side*span*1.22,span],2,'#4fb9b1')
  }
  ctx.restore()
 }
}
export function runCPU(m,reduced,bot,person){
 const robot=document.getElementById('robot'),figure=document.getElementById('figure')
 const drawBot=painter(robot,bot,254),drawAvatar=painter(figure,person,536),drawShaft=drift(document.getElementById('track'))
 const root=document.documentElement
 let tick=0,last=0,dirty=true
 function frame(now){
  tick=0
  if(document.hidden)return
  const near=m.scroll<.46,show=m.scroll>.6&&figure.getBoundingClientRect().bottom>0&&!figure.parentNode.classList.contains('photo')
  const still=reduced.matches
  if(dirty&&m.scroll>.44)drawShaft(m)
  if(now-last>=(near?54:72)||still||!last){
   const t=still?.5:now*.001
   if(near)drawBot(t,m)
   if(show)drawAvatar(t,m)
   last=now
  }
  dirty=false
  if((near||show)&&!still)tick=requestAnimationFrame(frame)
 }
 function schedule(){dirty=true;if(!tick)tick=requestAnimationFrame(frame)}
 m.draw=schedule
 frame(performance.now())
 root.classList.remove('lite');root.classList.add('running','cpu')
 document.addEventListener('visibilitychange',schedule)
 const observer=new MutationObserver(schedule);observer.observe(figure.parentNode,{attributes:true,attributeFilter:['class']})
 reduced.addEventListener('change',schedule)
}
