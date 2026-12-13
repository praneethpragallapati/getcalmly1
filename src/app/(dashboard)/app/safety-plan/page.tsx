import { redirect } from 'next/navigation'
import { LifeBuoy, Phone } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/patient'
import { saveSafetyPlan } from '../actions'

export const metadata = { title: 'My safety plan' }

const FIELDS: { name: 'warningSigns' | 'copingSteps' | 'reasons' | 'contacts'; label: string; hint: string }[] = [
  { name: 'warningSigns', label: 'My early warning signs', hint: 'Thoughts, feelings or situations that tell me things are getting harder — e.g. skipping meals, cancelling plans, the 2 AM spiral.' },
  { name: 'copingSteps', label: 'What helps me cope', hint: 'Things I can do on my own first — breathing, a walk, music, journalling, a shower.' },
  { name: 'reasons', label: 'My reasons to keep going', hint: 'People, pets, plans, anything that matters to me.' },
  { name: 'contacts', label: 'People I can reach out to', hint: 'Names and numbers — a friend, family member, my therapist.' },
]

export default async function SafetyPlanPage() {
  const userId = await getSessionUserId()
  if (!userId) redirect('/login')

  const plan = await prisma.safetyPlan.findUnique({ where: { userId } })

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">My safety plan</h1>
        <span className="page-meta">Private to you — write it on a calm day, for the hard ones</span>
      </div>

      <div className="stack" style={{ maxWidth: 720 }}>
        <div className="card" style={{ borderColor: 'var(--c-coral)', background: 'var(--c-coral-pale)' }}>
          <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
            <Phone size={16} /> If you&apos;re in immediate danger
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.65 }}>
            Call <strong>112</strong> (emergency) or <strong>iCall 9152987821</strong> · <strong>Tele-MANAS 14416</strong> —
            free, confidential, 24×7. getCalmly is not an emergency service.
          </p>
        </div>

        <form action={saveSafetyPlan} className="card stack" style={{ gap: 16 }}>
          <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <LifeBuoy size={16} /> My plan
          </div>
          {FIELDS.map((f) => (
            <label key={f.name} className="muted" style={{ fontSize: 12.5 }}>
              <span style={{ fontWeight: 700, color: 'var(--c-charcoal)', fontSize: 13.5 }}>{f.label}</span>
              <textarea
                className="entry-input"
                name={f.name}
                defaultValue={plan?.[f.name] ?? ''}
                placeholder={f.hint}
                style={{ marginTop: 6, minHeight: 76 }}
              />
            </label>
          ))}
          <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
            Save my plan
          </button>
          <p className="muted" style={{ fontSize: 12 }}>
            Saved privately to your account so it&apos;s always here when you need it.
          </p>
        </form>
      </div>
    </>
  )
}
