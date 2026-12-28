import React,{useState,useRef,useEffect} from 'react'
import {Icon} from './Logo'
const projects=[
 {name:'Inundation in underground mines',label:'Mine safety  /  Team project',art:'section.svg',alt:'Cross-section showing water entering underground mine galleries',action:'Read case study',description:'For our diploma project, we studied how water reached underground workings in past accidents and what mine plans could tell us about the risk.'},
 {name:'Shift log converter',label:'Automation  /  Live demo',art:'report.svg',alt:'A paper log translated into a digital table',action:'Try the converter',description:'A small reporting tool that turns dumper trip counts into a tonnage summary. Review each row and download the results as a spreadsheet-ready CSV.'},
 {name:'MineDesk',label:'Study tools  /  Interactive preview',art:'mine.webp',alt:'A model excavator on a cutaway of a coal seam',action:'Try the study planner',description:'I built MineDesk to organise my GATE Mining preparation and track PSU applications. Try the topic checklist here to see how I track progress.'}
]
const topics=['Engineering mathematics','Mine surveying','Mining geology','Rock mechanics','Mine ventilation','Mine management']
function Checklist(){
 const [done,setDone]=useState(()=>{try{const stored=JSON.parse(localStorage.getItem('mg-study'));return topics.filter(v=>stored?.includes(v))}catch{return []}})
 const [save,setSave]=useState(true)
 useEffect(()=>{try{localStorage.setItem('mg-study',JSON.stringify(done))}catch{setSave(false)}},[done])
 return <><p>Mark the topics you’ve revised for GATE Mining. This preview uses a sample of my study list.</p>
 <div className="summary"><strong>{done.length} of {topics.length} revised</strong><span>{Math.round(100*done.length/topics.length)}%</span></div>
 <progress value={done.length} max={topics.length}/>{topics.map(v=><label className="topic" key={v}><input type="checkbox" checked={done.includes(v)} onChange={e=>setDone(e.target.checked?[...done,v]:done.filter(t=>t!==v))}/>{v}</label>)}
 <p>{save?'Progress is saved in this browser.':'Progress lasts for this visit.'}</p>
 <button className="secondary" onClick={()=>setDone([])} disabled={!done.length}>Clear checklist</button></>
}
function Study(){return <>
 <img src="/section.svg" alt={projects[0].alt}/>
 <div className="caption">Concept drawing · Asansol Polytechnic · 2026</div>
 <h3>How does water reach a working gallery?</h3><p>A flooded gallery in an abandoned mine can sit close to an active one. When the two workings connect, water can rush into the active mine. Our team studied how earlier incidents developed and how engineers recorded the location of old workings.</p>
 <h3>What we compared</h3><p>We read incident accounts alongside safety provisions from the Directorate General of Mines Safety. We organised our findings around three questions. Where was water coming from? What did the team know about it? How did that information reach the people underground?</p>
 <h3>What stayed with me</h3><p>A line on a mine plan can look certain even when the survey behind it is incomplete. I learned to look for what the map leaves unclear and to explain that uncertainty in my notes.</p>
 </>}
const sample='D01, 7, 35\nD02, 6, 32.5\nD03, 8, 35'
function Converter(){
 const [raw,setRaw]=useState(sample)
 const rows=raw.split(/\r?\n/).filter(s=>s.trim()).map(line=>{
 const data=line.split(',').map(t=>t.trim()),[id,t,a]=data
 if(data.length!==3||!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,23}$/.test(id)||!/^\d{1,5}$/.test(t)||!/^\d{1,5}(\.\d{1,3})?$/.test(a)||+a===0)return null
 return [id,+t,+a,Math.round(+t * +a * 1000)/1000]})
 const valid=rows.length>0&&rows.every(Boolean)
 function csv(){const url=URL.createObjectURL(new Blob(['Dumper,Trips,Tonnes per trip,Total tonnes\r\n'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='shift-log.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
 return <><p>Enter one dumper per line with its ID, trip count and tonnes per trip, separated by commas.</p>
 <label htmlFor="entries">Shift entries</label><textarea id="entries" value={raw} maxLength={6000} rows={4} spellCheck={false} onChange={e=>setRaw(e.target.value)}/>
 <div className="tablewrap"><table><thead><tr><th>Dumper</th><th>Trips</th><th>t / trip</th><th>Tonnes</th></tr></thead><tbody>
 {rows.map((r,i)=><tr key={i}>{r?r.map((e,j)=><td key={j}>{e}</td>):<td colSpan="4" className="error">Check entry {i+1}. Use an ID, whole trips and a positive load.</td>}</tr>)}</tbody></table></div>
 <p className="total" aria-live="polite">{valid?rows.reduce((a,r)=>a+r[1],0)+' trips · '+Number(rows.reduce((a,r)=>a+r[3],0).toFixed(3))+' tonnes':rows.length?'Fix the highlighted entries to export.':'Enter a shift to get started.'}</p>
 <div className="actions"><button className="primary" onClick={csv} disabled={!valid}><Icon name="download"/>Export CSV</button><button className="secondary" onClick={()=>setRaw(sample)}>Reset sample</button></div></>
}
export default function Projects(){
 const [selected,set]=useState(0),dlg=useRef(),active=projects[selected]
 const open=()=>{dlg.current.showModal();dlg.current.scrollTop=0;document.body.style.overflow='hidden'}
 return <section id="projects">
 <div className="wrap projects">
 <div><div className="eyebrow">Projects</div><h2>Selected work<span>.</span></h2>
 <div className="work-list">{projects.map(({name},i)=><button key={name} aria-pressed={i===selected} onClick={()=>set(i)}>{name}<span className="diamond"/></button>)}</div></div>
 <article className="preview" key={selected}><button className={'art art'+selected} aria-label={active.action} onClick={open}><img loading="lazy" src={'/'+active.art} alt={active.alt}/><span><Icon name="expand"/></span></button>
 <div className="micro">{active.label}</div><p>{active.description}</p>
 <button onClick={open} className="primary">{active.action}<Icon name="plus" size={17}/></button></article>
 </div>
 <dialog ref={dlg} onClick={e=>{if(e.target===dlg.current)dlg.current.close()}} onClose={()=>document.body.style.overflow=''} aria-labelledby="dialog-title">
 <div className="dialog-inner"><button className="close" aria-label="Close project" onClick={()=>dlg.current.close()}><Icon name="close"/></button><div className="eyebrow">{active.label}</div>
 <h2 id="dialog-title">{active.name}</h2>{selected===0?<Study/>:selected===1?<Converter/>:<Checklist/>}</div></dialog>
 </section>
}
