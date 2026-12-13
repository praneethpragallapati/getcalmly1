import { BreathePlayer } from '@/components/dashboard/BreathePlayer'

export const metadata = { title: 'Breathe' }

export default function BreathePage() {
  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Breathe</h1>
        <span className="page-meta">Guided breathing — finishing a round completes your breathing homework</span>
      </div>
      <div style={{ maxWidth: 560 }}>
        <BreathePlayer />
        <p className="muted" style={{ fontSize: 12.5, marginTop: 14, lineHeight: 1.6 }}>
          4-7-8 slows your heart rate for sleep or panic moments; box breathing steadies focus before
          something hard. If breath-holds feel uncomfortable, shorten them — the slow exhale is what matters.
        </p>
      </div>
    </>
  )
}
