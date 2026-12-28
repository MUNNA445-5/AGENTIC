import React, {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {gsap} from 'gsap'
import '@fontsource-variable/space-grotesk'
import '@fontsource/dm-mono/latin-400.css'
import {Logo,Icon,Heading} from './Logo'
import Projects from './Projects'
import Contact from './Contact'
import Gyroscope from './Gyroscope'
import Sound, {chime} from './Sound'
import Excavator from './Excavator'
import './style.css'

const pages=['Home','About','Skills','Experience','Projects','Contact']
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)')
const cv='/Mohan-Gorai-CV.pdf'
const bounds=x=>Math.min(1,Math.max(0,x))
const smooth=x=>bounds(x)**2*(3-2*bounds(x))
const by=id=>document.getElementById(id)
const motion={scroll:0,offset:0,depth:0,dx:0,dy:0,wave:0,say:0,turn:0}
let movement
function go(e,id,push=true){
 e?.preventDefault()
 movement?.kill()
 const target=by(id)
 if(!target)return
 if(push&&location.hash!=='#'+id)history.pushState(null,'','#'+id)
 const top=id==='home'?0:Math.min(target.offsetTop,document.documentElement.scrollHeight-innerHeight)
 const view={y:scrollY}
 movement=gsap.to(view,{y:top,duration:lowMotion.matches?0:Math.min(2.2,.82+Math.abs(scrollY-top)/innerHeight*.35),ease:'power2.inOut',onUpdate:()=>scrollTo(0,view.y),onComplete:()=>target.querySelector('h2')?.focus({preventScroll:true})})
}

function Header({active}){
 const [menu,setMenu]=useState(false)
 useEffect(()=>{const close=e=>{if(e.key==='Escape')setMenu(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[])
 const link=(e,id)=>{setMenu(false);go(e,id)}
 return <header className={menu?'open':''}>
 <div className="identity"><a className="brand" href="#home" onClick={e=>link(e,'home')} aria-label="Mohan Gorai, home"><Logo/></a><Gyroscope motion={motion}/></div>
 {menu&&<button className="curtain" aria-label="Close menu" onClick={()=>setMenu(false)}/>}
 <nav id="navigation" aria-label="Main">{pages.map((p,i)=><a key={p} href={'#'+p.toLowerCase()} onClick={e=>link(e,p.toLowerCase())} aria-current={active===i?'location':undefined}>{p}</a>)}</nav>
 <div className="tools"><Sound/>
 <a className="resume" href={cv} download aria-label="Résumé" title="Download résumé"><Icon name="download" size={17}/><span>Résumé</span></a>
 <button className="hamb" aria-controls="navigation" aria-expanded={menu} aria-label={menu?'Close menu':'Open menu'} onClick={()=>setMenu(!menu)}><Icon name={menu?'close':'menu'}/></button></div>
 </header>
}

function Clock(){
 const fmt=new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Kolkata'})
 const [time,setTime]=useState(fmt.format(new Date()))
 useEffect(()=>{const t=setInterval(()=>setTime(fmt.format(new Date())),10000);return()=>clearInterval(t)},[])
 return <div className="place"><Icon name="location" size={20}/><span>Asansol, India</span><i/>{time} IST</div>
}
function Gate(){return <div className="gate">
 {['left','right'].map(s=><div className={'leaf '+s} key={s}><div className="plate"><div className="strip"/><span/><span/></div><div className="bar"/><div className="strip lower"/></div>)}
 </div>}
function Surface(){
 const [talk,setTalk]=useState(false),ref=useRef()
 const greet=()=>{clearTimeout(ref.current);motion.say=performance.now();chime(659);setTalk(true);ref.current=setTimeout(()=>setTalk(false),4000)}
 return <><section id="home" aria-label="Home">
 <div id="outside">
 <div className="terrain" id="terrain"><img alt="" src="/surface.webp" fetchPriority="high"/><Gate/><div className="light-beam"/></div>
 <div className="skycopy"><Heading/></div>
 <div className="scene-shadow"/>
 <button className="entry" aria-label="Enter the mine" onClick={e=>go(e,'about')}/>
 <button className="robot" id="robot" onClick={greet} aria-label="Say hello to Mico, the mine robot">
 <div className="bot-shadow"/><img className="fallback-bot" src="/bot.svg" alt=""/>
 {talk&&<span className="bubble" role="status">Hi, I’m Mico! Scroll to follow me underground.</span>}
 </button>
 <div className="bottom"><Clock/><a className="explore" href="#about" onClick={e=>go(e,'about')}><Icon name="mouse" size={23}/>Scroll to explore</a></div>
 </div>
 </section></>
}
const zones=['Surface','Entrance','Skills hall','Coalfield','Gallery','Base station']
function Depth({active}){
 return <div id="depth" aria-label="Journey progress"><div className="depth-caption"><span>{zones[active]}</span><b><span id="metres">000</span> m</b></div><div className="gauge"><i id="level"/></div></div>
}
function About(){
 const [photo,show]=useState(false)
 const wave=()=>{motion.wave=performance.now();chime(523)}
 return <section id="about"><div className="wrap about">
 <div className={'model '+(photo?'photo':'')}>
 <div className="plinth"/>
 <button className="figure" id="figure" aria-label={photo?'Show the miner avatar':'Wave to Mohan'} onClick={()=>{if(photo)show(false);else wave()}}>
 <img src="/mohan.webp" alt="Mohan Gorai" className="portrait" loading="lazy"/></button>
 <button className="switch" onClick={()=>show(!photo)}><Icon name={photo?'bot':'person'} size={17}/>{photo?'View avatar':'View portrait'}</button>
 </div>
 <div className="bio"><div className="eyebrow">About me</div>
 <h2>Hi, I’m Mohan<span>.</span></h2>
 <p>I’m a mining engineering student from Asansol. During training at Eastern Coalfields, I saw how much a shift depends on clear records, from ventilation notes to dumper trips.</p>
 <p>Now I’m exploring how AI and simple software can turn those field notes into reports that the next team can use.</p>
 <div className="education"><div><b>B.Tech in Mining Engineering</b><span>Kazi Nazrul University · In progress</span></div><div><b>Diploma in Mining Engineering</b><span>Asansol Polytechnic · 2023–2026</span></div></div>
 </div></div></section>
}
const skills=[
 ['Mining engineering','My coursework and training cover how mines are planned, how air moves through galleries and how equipment moves material at the surface.',['Ventilation','Mine planning','Haulage','Ground control','Surveying']],
 ['AI & automation','I’m exploring ways to use generative AI to organise field notes, extract text from records and flag missing information for review.',['Generative AI','OCR','Prompts','Data extraction','Workflows']],
 ['Digital tools','I use technical drawings, spreadsheets and small web interfaces to make field data easier to inspect and share.',['AutoCAD','Excel','HTML','CSV','Reporting']]
]
function Skills(){
 const [ix,set]=useState(0)
 return <section id="skills"><div className="wrap skills"><div>
 <div className="eyebrow">Skills</div><h2>My toolkit<span>.</span></h2>
 <div className="choices">{skills.map(([name,detail],i)=><div key={name}><button aria-expanded={ix===i} aria-controls={'skill'+i} onClick={()=>{set(ix===i?-1:i);chime([349,392,440][i])}}>{name}<Icon name="plus"/></button>
 <div hidden={ix!==i} id={'skill'+i}><p>{detail}</p></div></div>)}</div></div>
 <div className="orbit" key={ix}><div className="rings"/><span className="symbol"><Icon name={['layers','bot','expand'][ix]||'layers'} size={70}/></span>{(ix===-1?['Mining','AI','CAD','Reporting','Web']:skills[ix][2]).map((s,i)=><span key={s} className={'pill pill'+i}>{s}</span>)}</div></div></section>
}
const jobs=[
 ['Sonepur Bazari','Opencast project','29 Sep – 25 Oct 2025','I followed a haul cycle from the loading bench to the dump. Watching the dragline, shovels and dumpers helped me understand how haul road conditions affect the whole operation.'],
 ['Dhemomain Pit','Underground colliery','3 Oct – 2 Nov 2024','I studied ventilation, roof support and gas monitoring under a First Class Mine Manager. I saw how these checks fit into an underground shift and how crews prepare for emergencies.']
]
function Experience(){
 const [ix,set]=useState(0)
 const [name,kind,date,body]=jobs[ix]
 return <section id="experience"><div className="wrap experience"><div className={'expimg exp'+ix} key={name}>
 {ix?<img src="/surface.webp" alt="Illustration of an underground mine entrance" loading="lazy"/>:<Excavator motion={motion}/>}
 <div className="micro">{kind}</div></div>
 <div><div className="eyebrow">Experience</div><h2>Field training<span>.</span></h2><p>Eastern Coalfields Limited</p>
 <div className="timeline">{jobs.map(([n,k,d],i)=><button aria-pressed={i===ix} onClick={()=>set(i)} key={n}><span>{d.slice(-4)}</span>{n}</button>)}</div>
 <article className="training" key={name}><div className="micro">{date}</div><h3>{name} {ix?'Colliery':'OCP'}</h3><p>{body}</p></article>
 </div></div></section>
}
function App(){
 const [active,setPage]=useState(0)
 useEffect(()=>{
  const root=document.documentElement,ids=pages.map(p=>by(p.toLowerCase()))
  let current=0,raf=0
  const update=()=>{
   raf=0;const h=innerHeight,y=scrollY,progress=bounds(y/(ids[1].offsetTop)),depth=bounds(y/(root.scrollHeight-h))
   const stage=ids.reduce((n,el,i)=>el.offsetTop<=y+h*.43?i:n,0)
   if(stage!==current){current=stage;setPage(stage);chime([294,349,392,440,523,587][stage])}
   motion.scroll=progress;motion.offset=y/h;motion.depth=depth
   root.classList.toggle('inside',progress>.47)
   by('outside').inert=progress>.54
   by('outside').style.visibility=progress>=.96?'hidden':'visible'
   const cross=smooth((progress-.54)/.36)
   const focus=lowMotion.matches?0:smooth((progress-.06)/.87)
   const css=root.style
   css.setProperty('--entrance',smooth(progress/.3)*103+'%')
   css.setProperty('--approach',1/(1-.913*focus))
   css.setProperty('--raise',-focus*20+'%')
   css.setProperty('--fade',1-cross)
   css.setProperty('--ink',1-smooth(progress/.37))
   const run=lowMotion.matches?0:smooth(progress/.44)
   css.setProperty('--bot-x',run)
   css.setProperty('--bot-ink',1-smooth((progress-.29)/.17))
   css.setProperty('--distance',depth)
   css.setProperty('--temp',Math.round(Math.sin(depth*Math.PI*1.45)*22+8)+'deg')
   css.setProperty('--heroY',-(lowMotion.matches?0:progress*75)+'%')
   css.setProperty('--about',smooth((progress-.63)/.28))
   by('level').style.transform='translateY('+(depth*43)+'px)'
   by('metres').textContent=String(Math.round(depth*250)).padStart(3,'0')
   motion.draw?.()
  }
  function queue(){if(!raf)raf=requestAnimationFrame(update)}
  function cancel(){movement?.kill()}
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue)
  window.addEventListener('wheel',cancel,{passive:true});window.addEventListener('touchstart',cancel,{passive:true})
  function back(){go(null,location.hash.slice(1)||'home',false)}
  window.addEventListener('popstate',back)
  if(location.hash)by(location.hash.slice(1))?.scrollIntoView()
  document.querySelectorAll('h2').forEach(h=>h.tabIndex=-1)
  const img=document.querySelector('#terrain img')
  const done=()=>{root.classList.add('ready');setTimeout(()=>document.getElementById('loading')?.remove(),700)}
  if(img.complete)done()
  else {img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true})}
  update()
  import('./scene.js').then(m=>m.start(motion,lowMotion)).catch(()=>root.classList.add('lite'))
  return ()=>{window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue);window.removeEventListener('wheel',cancel);window.removeEventListener('touchstart',cancel);window.removeEventListener('popstate',back)}
 },[])
 return <><div id="tunnel" aria-hidden="true"/><canvas id="track" aria-hidden="true"/><div className="shade"/><Header active={active}/><main><Surface/><About/><Skills/><Experience/><Projects/><Contact go={go} cv={cv}/></main><canvas id="objects" aria-hidden="true"/><Depth active={active}/></>
}
createRoot(by('root')).render(<App/>)
