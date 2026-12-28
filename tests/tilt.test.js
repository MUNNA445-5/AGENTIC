import test from 'node:test'
import assert from 'node:assert/strict'
import {relativeTilt,createTilt} from '../src/tilt.js'

function rig({fine=false,reduced=false,permission,touch=1}={}) {
  const win=new EventTarget()
  const orientation=Object.assign(new EventTarget(),{angle:0})
  const document=Object.assign(new EventTarget(),{documentElement:new EventTarget(),hidden:false})
  const preference=Object.assign(new EventTarget(),{matches:reduced})
  const timers=new Map(),frames=new Map()
  let tick=0,ts=0
  const state={mode:'off',message:'',x:0,y:0}
  Object.assign(win,{
    document, screen:{orientation},navigator:{maxTouchPoints:touch},innerWidth:100,innerHeight:200,
    matchMedia:q=>q.includes('reduced')?preference:{matches:fine},
    DeviceOrientationEvent:{requestPermission:permission},
    setTimeout:fn=>{timers.set(++tick,fn);return tick},clearTimeout:id=>timers.delete(id),
    requestAnimationFrame:fn=>{frames.set(++tick,fn);return tick},cancelAnimationFrame:id=>frames.delete(id)
  })
  function settle(){
    for(let t=0;t<100&&frames.size;t++){
      const current=[...frames.values()]
      frames.clear()
      ts+=17
      current.forEach(cb=>cb(ts))
    }
    assert.equal(frames.size,0)
  }
  function fire(name,v){win.dispatchEvent(Object.assign(new Event(name),v));settle()}
  const ctl=createTilt(win,(mode,message)=>Object.assign(state,{mode,message}),(x,y)=>Object.assign(state,{x,y}))
  return {win,ctl,state,fire,settle,orientation,preference,document,expire(){for(const cb of [...timers.values()])cb();settle()},
    sensor(beta,gamma){fire('deviceorientation',{beta,gamma})}}
}

test('landscape axes and wrapped angles',()=>{
  const zero={gamma:12,beta:178}
  const [x,y]=relativeTilt(zero,{gamma:12,beta:-169},90)
  assert.ok(Math.abs(x-.5)<1e-9 && Math.abs(y)<1e-9)
  assert.deepEqual(relativeTilt(zero,{gamma:67,beta:100},270),[1,1])
})
test('phone permission, calibration, rotation and disable',async()=>{
  let calls=0
  const r=rig({permission:async()=>{calls++;return 'granted'}})
  assert.equal(calls,0)
  r.sensor(20,10)
  assert.equal(r.state.mode,'off')
  await r.ctl.toggle()
  assert.equal(calls,1)
  r.sensor(null,23)
  r.sensor(35,11)
  assert.deepEqual([r.state.x,r.state.y],[0,0])
  r.sensor(49,-2)
  r.expire()
  assert.deepEqual([r.state.x,r.state.y],[-.5,.5])
  r.orientation.angle=90
  r.orientation.dispatchEvent(new Event('change'))
  r.sensor(-30,-40)
  assert.deepEqual([r.state.x,r.state.y],[0,0])
  r.sensor(-17,-40)
  assert.equal(r.state.x,.5)
  await r.ctl.toggle()
  r.sensor(-10,12)
  assert.deepEqual([r.state.mode,r.state.x,r.state.y],['off',0,0])
})
test('sensor denial, unavailable hardware and timeout',async()=>{
  for(const permission of [async()=>'denied',async()=>{throw Error()},undefined]){
    const r=rig({permission})
    await r.ctl.toggle()
    r.sensor(null,null)
    r.expire()
    assert.equal(r.state.mode,'off')
    assert.match(r.state.message,/drag/)
  }
  const r=rig()
  delete r.win.DeviceOrientationEvent
  await r.ctl.toggle()
  assert.equal(r.state.mode,'off')
  assert.match(r.state.message,/unavailable/)
})
test('late grants do not reactivate tilt',async()=>{
  let resolve
  const r=rig({permission:()=>new Promise(accept=>{resolve=accept})})
  const wait=r.ctl.toggle()
  await r.ctl.toggle()
  resolve('granted')
  await wait
  assert.equal(r.state.mode,'off')
})
test('desktop pointer toggle and reduced motion',async()=>{
  const r=rig({fine:true,touch:0})
  assert.equal(r.state.mode,'pointer')
  r.fire('pointermove',{clientX:75,clientY:50,pointerType:'mouse'})
  assert.deepEqual([r.state.x,r.state.y],[.5,-.5])
  await r.ctl.toggle()
  r.fire('pointermove',{clientX:100,clientY:20,pointerType:'mouse'})
  assert.deepEqual([r.state.x,r.state.y],[0,0])
  await r.ctl.toggle()
  assert.equal(r.state.mode,'pointer')
  r.preference.matches=true
  r.preference.dispatchEvent(new Event('change'))
  assert.equal(r.state.mode,'off')
  assert.equal(rig({fine:true,touch:0,reduced:true}).state.mode,'off')
})
test('backgrounding and unmounting remove sensor listeners',async()=>{
  const r=rig()
  await r.ctl.toggle()
  r.sensor(40,5)
  r.sensor(54,31)
  assert.equal(r.state.x,1)
  r.document.hidden=true
  r.document.dispatchEvent(new Event('visibilitychange'))
  r.sensor(50,90)
  assert.equal(r.state.x,0)
  r.document.hidden=false
  r.document.dispatchEvent(new Event('visibilitychange'))
  r.sensor(21,-38)
  assert.deepEqual([r.state.x,r.state.y],[0,0])
  r.ctl.destroy()
  r.sensor(51,55)
  assert.deepEqual([r.state.x,r.state.y],[0,0])
})
