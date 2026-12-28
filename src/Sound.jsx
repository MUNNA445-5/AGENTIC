import React, {useEffect, useRef, useState} from 'react'

// Keep interaction cues independent of media playback on devices without Web Audio.
let context, bus
function prepareCues() {
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return
  try {
    if (!context) {
      context = new Audio()
      bus = context.createGain()
      bus.gain.value = 0
      bus.connect(context.destination)
    }
    if (context.state === 'suspended') context.resume().catch(() => {})
  } catch {
    // Music can still play when audio context creation is restricted.
  }
}

export function chime(frequency) {
  if (!bus?.gain.value || context.state !== 'running') return
  const tone = context.createOscillator(), level = context.createGain()
  const now = context.currentTime
  tone.frequency.value = frequency
  level.gain.setValueAtTime(.0001, now)
  level.gain.exponentialRampToValueAtTime(.012, now+.025)
  level.gain.exponentialRampToValueAtTime(.0001, now+.5)
  tone.connect(level).connect(bus)
  tone.start()
  tone.stop(now+.52)
}

export default function Sound() {
  const track = useRef(null)
  const attempt = useRef(0)
  const [state, setState] = useState('off')
  const playing = state === 'playing'
  const enabled = playing || state === 'loading'

  useEffect(() => {
    const music = track.current
    const stop = () => {
      attempt.current++
      music.pause()
      if (bus) bus.gain.value = 0
    }
    window.addEventListener('pagehide', stop)
    return () => {
      window.removeEventListener('pagehide', stop)
      stop()
      context?.close().catch(() => {})
      context = bus = undefined
    }
  }, [])

  function setPlayback(next) {
    setState(next)
    if (bus) bus.gain.value = next === 'playing' ? 1 : 0
  }

  async function toggle() {
    const music = track.current
    const id = ++attempt.current
    if (!music.paused) {
      music.pause()
      setPlayback('off')
      return
    }
    setPlayback('loading')
    if (music.error) music.load()
    try { music.volume = .62 } catch { /* Device-controlled volume. */ }
    try {
      // Start directly in the tap handler so mobile browsers accept the gesture.
      const started = music.play()
      prepareCues()
      await started
    } catch (error) {
      if (id === attempt.current) setPlayback(error.name === 'AbortError' ? 'off' : 'error')
    }
  }

  return <>
    <audio ref={track} src="/audio/coalfield-dawn.mp3" preload="none" loop playsInline
      onPlaying={e => { if (!e.currentTarget.paused) setPlayback('playing') }}
      onPause={e => { if (e.currentTarget.paused && !e.currentTarget.error) setPlayback('off') }}
      onError={() => setPlayback('error')} />
    <button className={'sound '+(playing ? 'play' : '')} aria-pressed={enabled}
      aria-label={enabled ? 'Mute sound' : state === 'error' ? 'Retry sound' : 'Enable sound'}
      title={(enabled ? 'Pause' : 'Play')+' Coalfield Dawn'} onClick={toggle}>
      <span className="bars" aria-hidden="true">{[1,2,3,4,5].map(i => <i key={i}/>)}</span>
      <span>{{off:'Sound off',loading:'Loading…',playing:'Sound on',error:'Retry'}[state]}</span>
    </button>
  </>
}
