import React from 'react'

export function Logo(){
 return <svg viewBox="0 0 85 40" className="mark" aria-hidden="true"><path fill="currentColor" d="M0 36 8 4h9l6 16L35 4h10l-8 32h-9l4-16-12 15-6-15-4 16zm58-32h21l-2 8H58c-4 0-6 2-7 6l-1 5c-1 4 0 5 4 5h10l1-4H56l2-7h18l-5 19H51c-9 0-12-6-10-14l1-6C44 8 49 4 58 4Z"/><path className="dot" d="M77 28h7l-2 8h-7z"/></svg>
}
const icons={
gyro:<><circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="10.9" ry="4.9" transform="rotate(38 12 12)"/><ellipse cx="12" cy="12" rx="10.9" ry="4.9" transform="rotate(-38 12 12)"/></>,
download:<><path d="M12 3v11m-5-5 5 5 5-5M4 15v4q0 1 1 1h14q1 0 1-1v-4"/></>,
mail:<><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></>,
location:<><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></>,
layers:<path d="M2 7 12 2l10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5"/>,
plus:<path d="M5 12h14M12 5v14"/>,close:<path d="M5 5 19 19M5 19 19 5"/>,menu:<path d="M3 8h18M3 16h18"/>,copy:<><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M4 16H3V3h13v1"/></>,
check:<path d="m3 13 6 6L21 5"/>,expand:<path d="M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6"/>,clock:<><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></>,mouse:<><rect x="5" y="1" width="14" height="22" rx="7"/><path className="wheel" d="M12 6v4"/></>,
rotate:<path d="M5 7C-2 10 2 17 12 17s14-7 7-10M9 14l3 3-3 3m3-16v7"/>,
person:<><circle cx="12" cy="8" r="4"/><path d="M4 21c0-9 16-9 16 0"/></>,
bot:<><rect x="3" y="7" width="18" height="14" rx="4"/><path d="M12 2v5M9 12v3m6-3v3"/></>,
}
export function Icon({name,size=20}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>}

// Custom extruded display lettering. Shared paths are also the outlines for the WebGL mesh.
export const glyphs={
 M:[94,"M0 100V0H31L47 51L63 0H94V100H70V43L54 95H40L24 43V100Z"],
 O:[79,"M39.5 -1Q79 -1 79 34V66Q79 101 39.5 101Q0 101 0 66V34Q0 -1 39.5 -1Z M39.5 20Q26 20 26 35V65Q26 80 39.5 80Q53 80 53 65V35Q53 20 39.5 20Z"],
 H:[76,"M0 0H26V38H50V0H76V100H50V60H26V100H0Z"],
 A:[84,"M0 100L25 0H59L84 100H57L54 84H30L27 100ZM34 64H50L42 24Z"],
 N:[78,"M0 100V0H26L54 52V0H78V100H53L24 47V100Z"],
 G:[79,"M79 34H53Q53 20 39.5 20Q26 20 26 35V66Q26 80.5 40 80.5Q54 80.5 54 68V62H39V43H79V69Q79 101 39 101Q0 101 0 67V34Q0 -1 39.5 -1Q79 -1 79 34Z"],
 R:[78,"M0 0H41Q76 0 76 32Q76 53 59 60L79 100H50L34 65H26V100H0ZM26 45H37Q50 45 50 33Q50 21 37 21H26Z"],
 I:[26,"M0 0H26V100H0Z"],' ':[22,""]
}
export function letters(s){
 let w=0, shapes=[]
 for(const c of s){const [a,d]=glyphs[c];if(c==='A' || c==='N'&&s.endsWith('N')) w-=2
 if(d)shapes.push([w,d]); w+=a+6}
 return {w:w-6,shapes}
}
export function Word({word,id}){
 const {w,shapes}=letters(word)
 return <svg className={'word '+id} data-word={word} viewBox={'0 -2 '+w+' 110'} preserveAspectRatio="none" aria-hidden="true">
 <defs><g fillRule="evenodd" id={id}>{shapes.map(([x,d])=><path transform={'translate('+x+')'} key={x} d={d}/>)}</g>
 <linearGradient id={id+'-steel'} x1="0" y1="0" x2="0.04" y2="1"><stop stopColor="#20313f"/><stop offset=".47" stopColor="#0e1c27"/><stop offset="1" stopColor="#0c1720"/></linearGradient></defs>
 {Array.from({length:17},(_,i)=>{const t=(17-i)/17;return <use key={i} href={'#'+id} fill={i>14?'#4c626f':'#40515c'} transform={'translate('+w*.012*t+' '+6*t+') scale('+(1-.024*t)+' .995)'}/>})}
 <use href={'#'+id} fill={'url(#'+id+'-steel)'}/>
 </svg>
}
export function Heading(){
 return <div className="headline"><h1 aria-label="Mohan Gorai"><Word word="MOHAN GORAI" id="both"/><Word word="MOHAN" id="first"/><Word word="GORAI" id="last"/></h1><div className="role">Mining Engineering <span>×</span> AI &amp; Automation</div></div>
}
