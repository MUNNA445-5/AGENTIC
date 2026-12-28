import React,{useEffect,useRef,useState} from 'react'
import {Icon} from './Logo'

const email='mohangorai445@gmail.com'
const mobile='+916296182865'
const formattedMobile='+91 62961 82865'
const profiles=[
  ['LinkedIn','mohan-gorai-munna','https://www.linkedin.com/in/mohan-gorai-munna/'],
  ['GitHub','@MUNNA445-5','https://github.com/MUNNA445-5'],
  ['WhatsApp',formattedMobile,'https://wa.me/'+mobile.slice(1)],
  ['Instagram','@er._.munna','https://www.instagram.com/er._.munna/'],
  ['X','@MOHANGORAI85432','https://x.com/MOHANGORAI85432'],
  ['Snapchat','@mohan_gorai445','https://www.snapchat.com/add/mohan_gorai445'],
  ['Self.so','mohan-gorai-munna-ex3ncp','https://self.so/mohan-gorai-munna-ex3ncp']
]
const marks={
  Instagram:<g stroke="currentColor" fill="none" strokeWidth="2"><rect x="2.25" y="2.25" width="19.5" height="19.5" rx="5.6"/><circle cx="12" cy="12" r="4.6"/><circle cx="17.9" cy="6.15" r="1.22" fill="currentColor" stroke="none"/></g>,
  LinkedIn:<path fillRule="evenodd" d="M4 2h16q2 0 2 2v16q0 2-2 2H4q-2 0-2-2V4q0-2 2-2Zm2.8 3.1a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5ZM5.3 10v9h3v-9Zm5.1 0v9h3v-4.5c0-2.65 3.15-2.8 3.15 0V19h3v-5.5c0-4.5-4.65-4.4-6.15-2.44V10Z"/>,
  GitHub:<path d="M12 .9A11.2 11.2 0 0 0 8.46 22.7c.56.11.77-.24.77-.54v-2.1c-3.13.69-3.79-1.33-3.79-1.33-.51-1.29-1.24-1.64-1.24-1.64-1.02-.7.08-.68.08-.68 1.12.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.94.1-.72.39-1.22.71-1.5-2.49-.28-5.1-1.24-5.1-5.54 0-1.22.43-2.22 1.15-3-.11-.28-.5-1.42.1-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.62 0c2.14-1.45 3.08-1.15 3.08-1.15.6 1.54.21 2.68.1 2.96.72.78 1.15 1.78 1.15 3 0 4.31-2.62 5.25-5.11 5.53.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .9Z"/>,
  WhatsApp:<><path stroke="currentColor" fill="none" strokeWidth="1.8" d="M3.5 16.9a9.82 9.82 0 1 1 3.72 3.62L2 22Z"/><path d="M7.24 7.35c.53-.59 1.02-.55 1.46-.55.32 0 .5.16.64.48l1.04 2.4c.1.3.05.5-.14.75l-.82 1.03c.91 1.58 1.99 2.54 3.69 3.23l1.02-1.21c.26-.32.48-.33.84-.19l2.43 1.14c.36.16.46.4.39.82-.2 1.51-1.58 2.49-3.13 2.41-3.46-.17-8.2-4.58-8.4-7.89-.05-.97.3-1.74.98-2.42Z"/></>,
  X:<path fillRule="evenodd" d="M2 2.7h6.36l5.1 6.8 5.86-6.8h2.28l-7.08 8.19L22.35 21.3h-6.4l-5.47-7.27-6.28 7.28H1.9l7.54-8.68Zm3.26 1.61 11.53 15.38h2.31L7.56 4.31Z"/>,
  Snapchat:<path fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" d="M12 2.2c-3.7 0-5.6 2.61-5.6 5.35l.16 2.97c-.6.11-1.55-.78-2.39-.48-1.28.48-.8 1.57.46 2.01 1.42.49 1.74.76 1.27 1.82-.81 1.71-2.05 2.96-4.07 3.53-.56.17-.22.91.54 1.15.64.21 1.46.32 1.96.44l.5 1.26c.88.1 1.77-.32 2.82.02 1.47.41 2.41 1.79 4.35 1.79s2.88-1.38 4.35-1.79c1.26-.42 1.94.08 2.82-.02l.5-1.26c.5-.12 1.32-.23 1.96-.44.76-.24 1.1-.98.54-1.15-2.02-.57-3.26-1.82-4.07-3.53-.47-1.06-.15-1.33 1.27-1.82 1.26-.44 1.74-1.53.46-2.01-.84-.3-1.79.59-2.39.48l.16-2.97c0-2.74-1.9-5.35-5.6-5.35Z"/>,
  'Self.so':<g fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9.8"/><ellipse cx="12" cy="12" rx="4.3" ry="9.8"/><path d="M2 12h20M4.4 5.7Q12 10 19.6 5.7M4.4 18.3Q12 14 19.6 18.3"/></g>,
  Phone:<path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" d="M8.4 3.5A2 2 0 0 0 6.5 2H4a2 2 0 0 0-2 2c0 9.9 8.1 18 18 18a2 2 0 0 0 2-2v-2.5a2 2 0 0 0-1.5-1.9l-4.26-1.18a2 2 0 0 0-1.95.53l-1.35 1.36a16.6 16.6 0 0 1-5.25-5.25l1.36-1.35a2 2 0 0 0 .53-1.95Z"/>
}
function Mark({name}){
 return <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{marks[name]}</svg>
}
function ContactLink({label,href,value,children,icon}){
 const [status,setStatus]=useState('')
 const timer=useRef(),text=useRef()
 useEffect(()=>()=>clearTimeout(timer.current),[])
 async function copy(){
   let ok=false
   try{await navigator.clipboard.writeText(value);ok=true}
   catch {
     const selection=window.getSelection(),range=document.createRange()
     range.selectNodeContents(text.current)
     selection.removeAllRanges()
     selection.addRange(range)
     try{ok=document.execCommand('copy')}catch{}
   }
   setStatus(ok?'Copied':'Copy the selected text')
   clearTimeout(timer.current)
   timer.current=setTimeout(()=>setStatus(''),2500)
 }
 return <div className="contact-link">
   <a href={href}>{icon}<span ref={text}>{children}</span></a>
   <button type="button" aria-label={'Copy '+label} title={'Copy '+label} onClick={copy}>
     <Icon name={status==='Copied'?'check':'copy'} size={18}/>
   </button>
   <span className="copy-result" role="status">{status}</span>
 </div>
}
export default function Contact({go,cv}){
 return <section id="contact"><div className="wrap contact">
   <div className="eyebrow">Contact</div>
   <h2>Let’s talk<span>.</span></h2>
   <p>I’d love to hear about mining internships, fieldwork and opportunities to build useful automation tools.</p>
   <div className="direct-links">
     <ContactLink label="email" href={'mailto:'+email} value={email} icon={<Icon name="mail" size={23}/>}>{email}</ContactLink>
     <ContactLink label="mobile number" href={'tel:'+mobile} value={mobile} icon={<Mark name="Phone"/>}>{formattedMobile}</ContactLink>
   </div>
   <ul className="socials" aria-label="Social profiles">
    {profiles.map(([name,handle,href])=><li key={name}><a href={href} target="_blank" rel="noopener noreferrer">
      <Mark name={name}/><span><strong>{name}</strong><small>{handle}</small></span>
    </a></li>)}
   </ul>
   <div className="actions"><a className="primary" href={'mailto:'+email}><Icon name="mail" size={18}/>Email me</a><a className="secondary" href={cv} download><Icon name="download" size={18}/>Download résumé</a></div>
   <a href="#home" className="top" onClick={e=>go(e,'home')}>Back to surface</a>
 </div></section>
}
