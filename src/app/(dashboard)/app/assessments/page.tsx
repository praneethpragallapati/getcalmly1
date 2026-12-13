import { redirect } from 'next/navigation'
import { getSessionUserId } from '@/lib/patient'
import { getAssessmentHistory, ASSESSMENT_QUESTIONS } from '@/lib/assessments'
import { AssessmentRunner } from '@/components/dashboard/AssessmentRunner'

export const metadata = { title: 'Check-ins & assessments' }

export default async function AssessmentsPage() {
  const userId = await getSessionUserId()
  if (!userId) redirect('/login')

  const history = await getAssessmentHistory(userId)
  const phq = history.filter((h) => h.scale === 'PHQ-9')
  const gad = history.filter((h) => h.scale === 'GAD-7')

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Assessments</h1>
        <span className="page-meta">Standard check-ins your therapist also sees</span>
      </div>

      <div className="stack" style={{ maxWidth: 760 }}>
        <AssessmentRunner
          kind="PHQ-9"
          questions={ASSESSMENT_QUESTIONS['PHQ-9']}
          intro="Nine questions about low mood over the last two weeks."
        />
        <AssessmentRunner
          kind="GAD-7"
          questions={ASSESSMENT_QUESTIONS['GAD-7']}
          intro="Seven questions about anxiety over the last two weeks."
        />

        <div className="card">
          <div className="section-title" style={{ marginBottom: 10 }}>Your history</div>
          {history.length === 0 && (
            <p className="muted">No assessments yet — your first one gives you and your therapist a baseline.</p>
          )}
          {[{ label: 'PHQ-9', rows: phq }, { label: 'GAD-7', rows: gad }].map(
            ({ label, rows }) =>
              rows.length > 0 && (
                <div key={label} style={{ marginBottom: 14 }}>
                  <div className="eyebrow" style={{ marginBottom: 6 }}>{label}</div>
                  {rows.map((r, i) => {
                    const prev = rows[i + 1]
                    const delta = prev ? r.score - prev.score : null
                    return (
                      <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '1px solid rgba(28,43,58,.06)' }}>
                        <span className="muted" style={{ width: 64, fontSize: 12 }}>{r.dateLabel}</span>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, width: 34 }}>{r.score}</span>
                        <span style={{ fontSize: 13 }}>{r.label}</span>
                        {delta !== null && delta !== 0 && (
                          <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 700, color: delta < 0 ? 'var(--c-green)' : 'var(--c-coral)' }}>
                            {delta < 0 ? '▼' : '▲'} {Math.abs(delta)}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              ),
          )}
          <p className="muted" style={{ fontSize: 12, marginTop: 6 }}>
            Lower is better on both scales. If a score worries you, your care team is notified automatically —
            and you can always reach out sooner.
          </p>
        </div>
      </div>
    </>
  )
}
