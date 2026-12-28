const clamp = n => Math.max(-1, Math.min(1, n))
const delta = (a, b) => ((a-b+540)%360)-180

// Calibrate against the first valid sample in each screen orientation.
export function relativeTilt(origin, reading, angle) {
  const a = angle * Math.PI / 180
  const roll = delta(reading.gamma, origin.gamma)
  const pitch = delta(reading.beta, origin.beta)
  return [clamp((roll*Math.cos(a) + pitch*Math.sin(a))/26),
          clamp((pitch*Math.cos(a) - roll*Math.sin(a))/28)]
}

export function createTilt(win, onMode, onMove) {
  const doc = win.document
  const pointer = win.matchMedia('(pointer:fine) and (hover:hover)')
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const orientation = win.screen.orientation
  const screenAngle = () => orientation?.angle ?? win.orientation ?? 0
  let mode='off', origin=null, request=0, timer=0, animation=0
  let tx=0, ty=0, x=0, y=0, previous=0
  const pointerTip = 'Move your pointer to tilt the view.'
  function frame(time) {
    animation=0
    const ease=reduce.matches ? 1 : 1-Math.exp(-Math.min(54,time-previous||16)/88)
    previous=time
    x+=(tx-x)*ease
    y+=(ty-y)*ease
    if (Math.abs(tx-x)+Math.abs(ty-y)<.002) { x=tx; y=ty }
    else animation=win.requestAnimationFrame(frame)
    onMove(x,y)
  }
  function aim(a,b) {
    if (Math.abs(a-tx)+Math.abs(b-ty)<.004 && (a||b)) return
    tx=a; ty=b
    if (!animation) animation=win.requestAnimationFrame(frame)
  }
  function move(e) {
    if (mode !== 'pointer' || e.pointerType === 'touch' || e.buttons) return
    aim(clamp(e.clientX*2/win.innerWidth-1),clamp(e.clientY*2/win.innerHeight-1))
  }
  function leave() { if (mode==='pointer') aim(0,0) }
  function sample(e) {
    if (doc.hidden || mode!=='sensor' || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return
    const angle=screenAngle()
    if (!origin || angle !== origin.angle) {
      win.clearTimeout(timer)
      origin={beta:e.beta,gamma:e.gamma,angle}
      aim(0,0)
      onMode('sensor','Tilt your phone to look around.')
      return
    }
    aim(...relativeTilt(origin,e,angle))
  }
  function fallback(reason) {
    if (pointer.matches) change('pointer',reason+' '+pointerTip)
    else change('off',reason+' You can drag the excavator in Experience.')
  }
  function center() {
    win.clearTimeout(timer)
    origin=null
    aim(0,0)
    if (mode==='sensor' && !doc.hidden) timer=win.setTimeout(()=>fallback('No motion readings received.'),3200)
  }
  function change(next,message='') {
    ++request
    win.removeEventListener('deviceorientation',sample)
    mode=next
    if (next==='sensor') win.addEventListener('deviceorientation',sample,{passive:true})
    center()
    onMode(next,message)
  }
  async function toggle() {
    if (mode!=='off') return change('off','Gyroscope off.')
    if (pointer.matches && !win.navigator.maxTouchPoints) return change('pointer',pointerTip)
    const sensor=win.DeviceOrientationEvent
    if (!sensor || win.isSecureContext===false) return fallback('Motion is unavailable.')
    change('requesting')
    const session=request
    try {
      // Request only in response to a tap, including on iOS.
      const result=typeof sensor.requestPermission==='function' ? await sensor.requestPermission() : 'granted'
      if (session!==request) return
      if (result!=='granted') return fallback('Motion permission was not granted.')
      change('sensor','Hold your phone in its starting position.')
    } catch {
      if (session===request) fallback('Motion access is unavailable.')
    }
  }
  function reduced() { change('off') }
  function visibility() {
    if (mode==='requesting') return
    if (doc.hidden) win.removeEventListener('deviceorientation',sample)
    else if (mode==='sensor') win.addEventListener('deviceorientation',sample,{passive:true})
    center()
  }
  win.addEventListener('pointermove',move,{passive:true})
  doc.documentElement.addEventListener('pointerleave',leave)
  doc.addEventListener('visibilitychange',visibility)
  orientation?.addEventListener?.('change',center)
  reduce.addEventListener?.('change',reduced)
  if (!reduce.matches && pointer.matches && !win.navigator.maxTouchPoints) change('pointer')
  return {toggle,center,destroy(){
    ++request
    win.clearTimeout(timer)
    win.cancelAnimationFrame(animation)
    win.removeEventListener('pointermove',move)
    win.removeEventListener('deviceorientation',sample)
    doc.documentElement.removeEventListener('pointerleave',leave)
    doc.removeEventListener('visibilitychange',visibility)
    orientation?.removeEventListener?.('change',center)
    reduce.removeEventListener?.('change',reduced)
  }}
}
