'use client'

import { useState, useTransition } from 'react'
import { ClipboardCheck } from 'lucide-react'
import { submitAssessmentAction } from '@/app/(dashboard)/app/actions'

const OPTIONS = ['Not at all', 'Several days', 'More than half the days', 'Nearly every day']

/**
 * Runs a PHQ-9 or GAD-7 questionnaire. Standard 0–3 scoring; the result (and
 * any safety follow-up) is handled server-side in lib/assessments.
 */
export function AssessmentRunner({
  kind,
  questions,
  intro,
}: {
  kind: 'PHQ-9' | 'GAD-7'
  questions: string[]
  intro: string
}) {
  const [open, setOpen] = useState(false)
  const [answers, setAnswers] = useState<(number | null)[]>(questions.map(() => null))
  const [result, setResult] = useState<{ score: number; label: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const complete = answers.every((a) => a !== null)

  function submit() {
    if (!complete) return
    startTransition(async () => {
      const res = await submitAssessmentAction(kind, answers as number[])
      if (res.ok && res.score !== undefined) {
        setResult({ score: res.score, label: res.label ?? '' })
        setOpen(false)
        setAnswers(questions.map(() => null))
      }
    })
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <ClipboardCheck size={16} /> {kind}
          </div>
          <p className="muted" style={{ marginTop: 4, fontSize: 13 }}>{intro}</p>
        </div>
        {!open && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setOpen(true); setResult(null) }}>
            Start
          </button>
        )}
      </div>

      {result && (
        <p style={{ marginTop: 12, fontSize: 14, fontWeight: 600, color: 'var(--c-charcoal)' }}>
          Your score: {result.score} · {result.label}.{' '}
          <span className="muted" style={{ fontWeight: 400 }}>
            Shared with your therapist — scores guide care, they aren&apos;t a diagnosis.
          </span>
        </p>
      )}

      {open && (
        <div className="stack" style={{ gap: 14, marginTop: 16 }}>
          <p className="muted" style={{ fontSize: 13 }}>
            Over the last 2 weeks, how often have you been bothered by the following?
          </p>
          {questions.map((q, qi) => (
            <div key={qi}>
              <p style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 6 }}>{qi + 1}. {q}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {OPTIONS.map((label, oi) => (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}
                    className="btn btn-sm"
                    style={{
                      fontSize: 12,
                      padding: '6px 12px',
                      borderRadius: 20,
                      border: '1.5px solid',
                      borderColor: answers[qi] === oi ? 'var(--c-coral)' : 'rgba(28,43,58,.14)',
                      background: answers[qi] === oi ? 'var(--c-coral)' : 'transparent',
                      color: answers[qi] === oi ? '#fff' : 'var(--c-gray-d)',
                      cursor: 'pointer',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={submit} disabled={!complete || pending}>
              {pending ? 'Saving…' : 'Submit'}
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
