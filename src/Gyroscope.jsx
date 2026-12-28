import React,{useEffect,useRef,useState} from 'react'
import {createTilt} from './tilt'
import {Icon} from './Logo'

export default function Gyroscope({motion}) {
  const control=useRef(null)
  const [mode,setMode]=useState('off')
  const [notice,setNotice]=useState('')
  useEffect(()=>{
    let timer
    const style=document.documentElement.style
    const controller=createTilt(window,(next,text)=>{
      motion.input=next
      setMode(next)
      setNotice(text)
      clearTimeout(timer)
      if (text) timer=setTimeout(()=>setNotice(''),4200)
    },(x,y)=>{
      motion.dx=x
      motion.dy=y
      style.setProperty('--gx',x)
      style.setProperty('--gy',y)
      style.setProperty('--overscan',1+.028*Math.max(Math.abs(x),Math.abs(y)))
      style.setProperty('--look',x*5+'deg')
      style.setProperty('--tilt',-y*4+'deg')
      motion.draw?.()
      motion.orbit?.()
    })
    motion.center=controller.center
    control.current=controller
    return ()=>{clearTimeout(timer);controller.destroy();delete motion.center}
  },[motion])
  const enabled=mode==='sensor'||mode==='pointer'
  return <div className="gyro">
    <button type="button" className="gyro-switch" role="switch" aria-label="Gyroscope"
      aria-checked={enabled} aria-busy={mode==='requesting'}
      title={enabled?'Turn off gyroscopic view':'Turn on gyroscopic view'}
      onClick={()=>control.current?.toggle()}>
      <Icon name="gyro" size={21}/><span>Gyroscope</span><i aria-hidden="true"/>
    </button>
    <div className="gyro-notice" role="status">{notice}</div>
  </div>
}
