import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js'
import {letters} from './Logo.jsx'

const matCache=new Map()
function material(color){
 if(typeof color==='object')return color
 if(!matCache.has(color))matCache.set(color,new T.MeshStandardMaterial({color,roughness:.48,metalness:.13}))
 return matCache.get(color)
}
const dark=0x132332,rubber=0x11171d,steel=0x697d88,white=0xe8edf2,orange=0xf89505,yellow=0xffaf0e
const cyan=new T.MeshBasicMaterial({color:0x6efffa})
const basic=c=>new T.MeshBasicMaterial({color:c})
const blueShell=new T.MeshStandardMaterial({color:0x0a2538,roughness:.24,metalness:.24})
const gold=new T.MeshStandardMaterial({color:yellow,roughness:.34,metalness:.18})
function add(parent,child,x=0,y=0,z=0){parent.add(child);child.position.set(x,y,z);return child}
function group(p,...args){return add(p,new T.Group(),...args)}
function mesh(p,geo,m,...args){return add(p,new T.Mesh(geo,material(m)),...args)}
const box=(p,w,h,d,r,m,...xyz)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,r<.076?1:2,r):new T.BoxGeometry(w,h,d),m,...xyz)
const sphere=new T.SphereGeometry(1,20,14)
function ball(p,w,h,d,m,...xyz){const a=mesh(p,sphere,m,...xyz);a.scale.set(w,h,d);return a}
function cyl(p,rt,rb,h,m,...xyz){return mesh(p,new T.CylinderGeometry(rt,rb,h,32),m,...xyz)}
function rod(p,r,h,m,...xyz){const a=cyl(p,r,r,h,m,...xyz);a.rotation.x=Math.PI/2;return a}
function studio(){
 const scene=new T.Scene()
 scene.add(new T.HemisphereLight(0xe6f6ff,0x94a6b7,1.83))
 add(scene,new T.DirectionalLight(0xfff3dc,2.65),-4,6,4)
 add(scene,new T.DirectionalLight(0x66f7ff,2.5),3,2,-4)
 add(scene,new T.DirectionalLight(0xcce6ff,1.2),2,1,3)
 return scene
}
export function rover(){
 const scene=studio(),body=group(scene,0,-.24,0),neck=group(body,0,.43,0)
 const eyes=[],arms=[]
 for(const s of [-1,1]){
  const tire=group(body,s*.4,-.45,.01)
  box(tire,.35,.4,.89,.15,rubber,0,0,0)
  for(let i=0;i<6;i++)box(tire,.365,.405,.067,.015,dark,0,0,-.33+i*.135)
  for(const z of [-.23,.21]){
   const gear=group(tire,s*.14,0,z);gear.rotation.y=s*Math.PI/2
   rod(gear,.147,.092,steel,0,0,0);rod(gear,.103,.111,dark,0,0,0);rod(gear,.052,.124,gold,0,0,0)
  }
  for(let i=-1;i<2;i++)box(tire,.34,.042,.038,.01,0x374652,0,i*.096,.43-Math.abs(i)*.015)
 }
 box(body,.95,.29,.66,.092,dark,0,-.25,0)
 box(body,1.04,.57,.72,.15,gold,0,-.05,0)
 box(body,.79,.29,.05,.055,dark,0,-.046,.36)
 box(body,.32,.042,.016,.006,cyan,-.105,-.04,.39)
 for(let i=0;i<3;i++)box(body,.035,.12,.025,.005,steel,.135+i*.076,-.04,.396)
 cyl(body,.23,.23,.23,steel,0,.23,0)
 for(const s of [-1,1]){
  const arm=group(body,s*.525,.084,0)
  arms.push(arm);ball(arm,.126,.15,.155,dark,0,0,0)
  box(arm,.19,.345,.28,.075,orange,s*.091,-.072,0)
  box(arm,.18,.125,.21,.05,dark,s*.092,-.275,.012)
  box(arm,.09,.09,.115,.025,steel,s*.092,-.354,.074)
 }
 const head=group(neck,0,.16,0)
 box(head,1.365,.862,.88,.236,gold)
 box(head,1.235,.727,.43,.203,dark,0,-.012,.274)
 box(head,1.123,.626,.26,.127,blueShell,0,-.026,.392)
 box(head,1.05,.54,.15,.073,basic(0x001722),0,-.024,.461)
 for(const s of [-1,1]){
  const ear=group(head,.653*s,-.02,-.02);ear.rotation.y=s*Math.PI/2
  rod(ear,.22,.125,dark,0,0,0);rod(ear,.173,.146,steel);rod(ear,.116,.167,gold)
  eyes.push(box(head,.115,.254,.074,.037,cyan,s*.229,-.02,.535))
  box(head,.116,.017,.021,.007,basic(0x288092),s*.35,-.14,.543)
 }
 const smile=new T.CatmullRomCurve3([new T.Vector3(-.071,-.076,.545),new T.Vector3(0,-.116,.545),new T.Vector3(.071,-.076,.545)])
 mesh(head,new T.TubeGeometry(smile,12,.012,6,false),cyan)
 box(head,.74,.054,.59,.026,orange,0,.412,-.02)
 const antenna=group(head,.444,.35,-.1);antenna.rotation.z=-.27
 cyl(antenna,.023,.032,.39,steel,0,.2,0)
 cyl(antenna,.065,.086,.121,dark,0,.06,0)
 ball(antenna,.075,.075,.075,cyan,0,.409,0)
 return {scene,height:2.49,frame(t,m){
  const dt=(performance.now()-m.say)/1000,act=m.say&&dt<1.6?Math.sin(dt*Math.PI/1.6):0
  body.rotation.y=-.46-2.66*Math.min(1,m.scroll/.3);body.position.y=-.26+act*Math.abs(Math.sin(8*dt))*.16
  neck.rotation.y=.106+m.dx*.25+act*.2
  neck.rotation.z=.1+Math.sin(t*1.6)*.037+act*.2
  neck.rotation.x=-.08+m.dy*.14+Math.sin(t*1.8)*.04
  neck.position.y=.43+Math.sin(t*2.8)*.025
  arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*(.18+act*(2+.5*Math.sin(dt*18))))
  eyes.forEach(e=>e.scale.y=1-.93*Math.pow(Math.max(0,Math.sin(2.1*t)),130))
 }}
}

export function miner(){
 const scene=studio(),body=group(scene,0,-1.79,0),head=group(body,0,2.705,0)
 const skin=0x9c5837,skin2=0xae6843,hair=0x181821,cloth=0x23394b
 const eyes=[]
 for(const s of [-1,1]){
  const leg=group(body,s*.218,1.15,0);leg.rotation.z=s*.074
  box(leg,.405,1.05,.45,.113,cloth,0,-.48,0)
  box(leg,.403,.1,.456,.03,white,0,-.635,0)
  box(leg,.42,.27,.497,.08,0x75421f,0,-.847,0)
  box(leg,.459,.268,.67,.095,0x432c22,0,-.944,.083)
  box(leg,.483,.099,.689,.04,rubber,0,-1.056,.084)
  for(let i=0;i<3;i++)box(leg,.25,.024,.03,.01,rubber,0,-.82+i*.06,.261)
 }
 box(body,1.01,1.12,.626,.22,cloth,0,1.636,0)
 box(body,.98,.21,.67,.047,dark,0,1.16,0)
 box(body,.246,.165,.09,.025,steel,0,1.15,.334)
 cyl(body,.193,.19,.38,skin,0,2.15,0)
 for(const s of [-1,1]){
  box(body,.474,.942,.697,.094,0xf86d09,s*.279,1.687,0)
  box(body,.095,.97,.725,.034,0xffe741,s*.279,1.687,0)
  box(body,.069,.92,.736,.025,0xeaffff,s*.279,1.687,0)
  box(body,.497,.128,.72,.035,0xffe740,s*.28,1.466,0)
  box(body,.499,.076,.728,.023,white,s*.28,1.466,0)
 }
 box(body,.229,.15,.034,.02,0x193041,.256,1.748,.38)
 for(let i=0;i<3;i++)box(body,.15-(i%2)*.06,.016,.02,.005,0x99ffef,.256,1.785-.037*i,.401)
 function arm(s){
  const a=group(body,s*.518,2.003,0)
  a.rotation.z=s*.16
  ball(a,.184,.2,.211,cloth,s*.042,-.11,0)
  cyl(a,.169,.158,.44,cloth,0,-.255,0)
  const elbow=group(a,0,-.464,0);elbow.rotation.x=-.23
  ball(elbow,.16,.16,.165,cloth)
  cyl(elbow,.161,.139,.39,cloth,0,-.19,0)
  cyl(elbow,.16,.155,.081,yellow,0,-.29,0)
  cyl(elbow,.145,.139,.073,dark,0,-.396,0)
  ball(elbow,.139,.17,.135,skin2,0,-.526,0)
  ball(elbow,.068,.104,.071,skin2,-.092*s,-.488,.087)
  return [a,elbow]
 }
 const [a,b]=arm(-1),[d,e]=arm(1)
 box(head,1.08,1.137,1,.38,skin,0,.015,0)
 ball(head,.54,.453,.515,skin2,0,-.037,.031)
 for(const s of [-1,1]){
  ball(head,.131,.162,.12,skin2,s*.536,-.008,.025)
  ball(head,.058,.105,.056,skin,s*.59,-.008,.105)
  const eye=group(head,s*.219,.037,.49)
  eyes.push(eye)
  ball(eye,.089,.105,.041,0xfff6ea)
  ball(eye,.066,.081,.026,0x291712,-s*.01,-.004,.03)
  ball(eye,.043,.061,.025,hair,-s*.01,-.004,.038)
  ball(eye,.02,.02,.012,basic(0xffffff),-.023,.023,.065)
  box(head,.223,.048,.07,.02,hair,s*.221,.186,.46).rotation.z=-s*.1
  box(head,.081,.33,.206,.034,hair,s*.506,.193,.156)
 }
 ball(head,.084,.094,.086,skin2,0,-.065,.543)
 const smile=new T.CatmullRomCurve3([new T.Vector3(-.167,-.158,.493),new T.Vector3(0,-.208,.511),new T.Vector3(.167,-.158,.493)])
 mesh(head,new T.TubeGeometry(smile,18,.018,8,false),0x56241e)
 ball(head,.585,.429,.578,hair,0,.31,-.04)
 for(let i=-2;i<=2;i++)ball(head,.15,.137,.111,hair,i*.166,.366,.38-Math.abs(i)*.024)
 ball(head,.67,.54,.661,gold,0,.429,-.035)
 box(head,.197,.2,1.05,.085,orange,0,.823,-.012)
 cyl(head,.683,.701,.13,orange,0,.474,-.02)
 cyl(head,.778,.782,.062,gold,0,.388,.069)
 cyl(head,.685,.692,.071,dark,0,.532,-.02)
 rod(head,.164,.156,dark,0,.554,.641)
 rod(head,.126,.17,steel,0,.554,.654)
 rod(head,.091,.184,basic(0xcffff9),0,.554,.659)
 return {scene,height:4.26,frame(t,m){
  const dt=(performance.now()-m.wave)/1000,act=m.wave&&dt<2?Math.min(1,Math.sin(dt*Math.PI/2)*3):0
  head.rotation.y=.04+.31*m.dx+.085*Math.sin(.88*t)
  head.rotation.x=.13*m.dy+.04*Math.sin(1.6*t)
  body.rotation.y=.19+.05*Math.sin(t)
  body.scale.y=1+.006*Math.sin(3*t)
  eyes.forEach(e=>e.scale.y=1-.91*Math.pow(Math.max(0,Math.sin(1.88*t)),100))
  a.rotation.z=-.23-act*1.82;b.rotation.z=-act*(.9+.34*Math.cos(dt*18))
  d.rotation.z=.23+.041*Math.sin(t*1.7);e.rotation.x=-.25+.07*Math.sin(1.5*t)
 }}
}

export function typeObject(word){
 const scene=new T.Scene(),{w,shapes}=letters(word)
 const paths='<svg xmlns="http://www.w3.org/2000/svg">'+shapes.map(([x,d])=>'<path transform="translate('+x+' 0)" fill-rule="evenodd" d="'+d+'"/>').join('')+'</svg>'
 const parts=new SVGLoader().parse(paths).paths.flatMap(p=>SVGLoader.createShapes(p))
 const g=new T.ExtrudeGeometry(parts,{depth:22,bevelEnabled:true,bevelSegments:2,bevelThickness:.55,bevelSize:.46,curveSegments:16})
 g.translate(-w*.5,-50,-22)
 g.rotateX(Math.PI)
 // Preserve the outline and orient front faces toward the viewer.
 g.translate(0,0,-22)
 const mat=new T.ShaderMaterial({uniforms:{alpha:{value:1}},transparent:true,
 vertexShader:`varying vec3 vN; varying vec3 vP;
 void main(){vP=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`uniform float alpha;varying vec3 vN; varying vec3 vP;
 void main(){
 vec3 n=normalize(vN);float f=clamp(vP.y/100.+.5,0.,1.);
 vec3 front=mix(vec3(.042,.087,.119),vec3(.122,.191,.245),f*f);
 float side=dot(n,normalize(vec3(-.67,.5,.55)));
 vec3 metal=mix(vec3(.084,.145,.192),vec3(.407,.515,.568),clamp(.45+.58*side+.006*vP.z+.23*sin(vP.y*.036),0.,1.));
 vec3 col=mix(metal,front,smoothstep(.83,.98,n.z));
 float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(13.879,81.21)))*13724.131);
 gl_FragColor=vec4(col+(grain-.5)*.024,alpha);}`})
 const obj=new T.Mesh(g,mat);scene.add(obj)
 const cam=new T.PerspectiveCamera(2*Math.atan(55/720)*180/Math.PI,w/110,1,1200)
 cam.position.z=720
 return {scene,cam,frame(t,m){cam.setViewOffset(w,110,m.dx*34,-118+m.dy*26,w,110);obj.position.set(m.dx*34,118-m.dy*26+2,0)}}
}
