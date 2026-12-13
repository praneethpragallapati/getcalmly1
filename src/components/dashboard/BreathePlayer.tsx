'use client'

import { useEffect, useRef, useState } from 'react'
import { Wind, CheckCircle2 } from 'lucide-react'
import { completeBreathingTask } from '@/app/(dashboard)/app/actions'

type Mode = { key: string; label: string; phases: { name: string; secs: number }[] }

const MODES: Mode[] = [
  {
    key: '478',
    label: '4-7-8 · for sleep & panic',
    phases: [
      { name: 'Breathe in', secs: 4 },
      { name: 'Hold', secs: 7 },
      { name: 'Breathe out', secs: 8 },
    ],
  },
  {
    key: 'box',
    label: 'Box · for steady focus',
    phases: [
      { name: 'Breathe in', secs: 4 },
      { name: 'Hold', secs: 4 },
      { name: 'Breathe out', secs: 4 },
      { name: 'Hold', secs: 4 },
    ],
  },
]

const TARGET_CYCLES = 3

/**
 * Guided breathing: an expanding/contracting ring paced to the chosen
 * pattern. Finishing the target cycles auto-completes any open BREATHING
 * homework task.
 */
export function BreathePlayer() {
  const [mode, setMode] = useState<Mode>(MODES[0])
  const [running, setRunning] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [cycles, setCycles] = useState(0)
  const [finished, setFinished] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const phase = mode.phases[phaseIdx]

  useEffect(() => {
    if (!running) return
    timer.current = setTimeout(() => {
      const nextIdx = (phaseIdx + 1) % mode.phases.length
      setPhaseIdx(nextIdx)
      if (nextIdx === 0) {
        const done = cycles + 1
        setCycles(done)
        if (done >= TARGET_CYCLES) {
          setRunning(false)
          completeBreathingTask().then((res) => {
            setFinished(res.completed ? `Nice work — "${res.completed}" marked complete.` : 'Nice work. Take that calm with you.')
          })
        }
      }
    }, phase.secs * 1000)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [running, phaseIdx, cycles, mode, phase.secs])

  function start(m: Mode) {
    setMode(m)
    setPhaseIdx(0)
    setCycles(0)
    setFinished(null)
    setRunning(true)
  }
  function stop() {
    setRunning(false)
    setPhaseIdx(0)
    setCycles(0)
  }

  const grow = phase.name === 'Breathe in' || (phase.name === 'Hold' && phaseIdx === 1)

  return (
    <div className="card" style={{ textAlign: 'center', padding: '34px 24px' }}>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 28 }}>
        {MODES.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => (running ? undefined : start(m))}
            className="btn btn-sm"
            style={{
              borderRadius: 20,
              padding: '8px 16px',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              border: '1.5px solid',
              borderColor: mode.key === m.key ? 'var(--c-coral)' : 'rgba(28,43,58,.14)',
              background: mode.key === m.key ? 'var(--c-coral-pale)' : 'transparent',
              color: mode.key === m.key ? 'var(--c-coral)' : 'var(--c-gray-d)',
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Breathing ring */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 240 }}>
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: '50%',
            border: '2px solid var(--c-coral)',
            background: 'var(--c-coral-pale)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: running ? (grow ? 'scale(1.35)' : 'scale(0.85)') : 'scale(1)',
            transition: `transform ${running ? phase.secs : 0.6}s ease-in-out`,
          }}
        >
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, color: 'var(--c-charcoal)' }}>
              {running ? phase.name : 'Ready?'}
            </div>
            {running && <div className="muted" style={{ fontSize: 12 }}>{phase.secs}s</div>}
          </div>
        </div>
      </div>

      <div className="muted" style={{ fontSize: 13, margin: '14px 0 18px' }}>
        {running
          ? `Cycle ${Math.min(cycles + 1, TARGET_CYCLES)} of ${TARGET_CYCLES}`
          : finished ?? `${TARGET_CYCLES} slow cycles. Follow the circle.`}
      </div>
      {finished && (
        <p style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--c-green)', marginBottom: 14, display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'center' }}>
          <CheckCircle2 size={15} /> {finished}
        </p>
      )}

      {running ? (
        <button type="button" className="btn btn-outline btn-sm" onClick={stop}>Stop</button>
      ) : (
        <button type="button" className="btn btn-primary" onClick={() => start(mode)} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <Wind size={16} /> Begin
        </button>
      )}
    </div>
  )
}
