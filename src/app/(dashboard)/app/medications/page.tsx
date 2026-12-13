import { Check, X, CalendarCheck } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { getMedications } from '@/lib/account'
import { getSessionUserId } from '@/lib/patient'
import { getMedicationOrders } from '@/lib/orders'
import { MedicationManager } from '@/components/dashboard/MedicationManager'
import { logMedicationDose } from '../actions'

export default async function MedicationsPage() {
  const userId = await getSessionUserId()
  const [meds, orders] = await Promise.all([
    getMedications(),
    userId ? getMedicationOrders(userId) : Promise.resolve([]),
  ])
  const activeCount = meds.filter((m) => m.active).length

  // Today's dose log + 30-day adherence (only for a signed-in patient with real meds).
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  const logs = userId
    ? await prisma.medicationLog.findMany({ where: { userId, date: { gte: monthAgo } } })
    : []
  const todayByMed = new Map(
    logs.filter((l) => l.date.getTime() === today.getTime()).map((l) => [l.medicationId, l.taken]),
  )
  const adherencePct = logs.length ? Math.round((logs.filter((l) => l.taken).length / logs.length) * 100) : null
  const activeMeds = meds.filter((m) => m.active)

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Medications</h1>
        <span className="page-meta">
          {activeCount} active {activeCount === 1 ? 'medication' : 'medications'}
          {adherencePct !== null ? ` · ${adherencePct}% taken in the last 30 days` : ''}
        </span>
      </div>

      <div style={{ maxWidth: 720 }} className="stack">
        {userId && activeMeds.length > 0 && (
          <div className="card">
            <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
              <CalendarCheck size={16} /> Today&apos;s doses
            </div>
            <p className="muted" style={{ marginBottom: 10, fontSize: 13 }}>
              A quick tick keeps your adherence record honest — your doctor sees the percentage, never a lecture.
            </p>
            {activeMeds.map((m) => {
              const logged = todayByMed.get(m.id)
              return (
                <div key={m.id} className="pattern" style={{ alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <div className="pattern-title">{m.name}{m.dosage ? ` · ${m.dosage}` : ''}</div>
                    <div className="pattern-sub">
                      {[m.frequency, m.times.join(' + ') || null].filter(Boolean).join(' · ') || 'As prescribed'}
                      {logged !== undefined ? ` · logged: ${logged ? 'taken' : 'skipped'}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <form action={logMedicationDose}>
                      <input type="hidden" name="medicationId" value={m.id} />
                      <input type="hidden" name="taken" value="true" />
                      <button
                        type="submit"
                        className="btn btn-sm"
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          background: logged === true ? 'var(--c-green)' : 'transparent',
                          color: logged === true ? '#fff' : 'var(--c-green)',
                          border: '1.5px solid var(--c-green)', borderRadius: 18, cursor: 'pointer',
                        }}
                      >
                        <Check size={13} /> Taken
                      </button>
                    </form>
                    <form action={logMedicationDose}>
                      <input type="hidden" name="medicationId" value={m.id} />
                      <input type="hidden" name="taken" value="false" />
                      <button
                        type="submit"
                        className="btn btn-sm"
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          background: logged === false ? 'var(--c-coral)' : 'transparent',
                          color: logged === false ? '#fff' : 'var(--c-coral)',
                          border: '1.5px solid var(--c-coral)', borderRadius: 18, cursor: 'pointer',
                        }}
                      >
                        <X size={13} /> Skipped
                      </button>
                    </form>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <MedicationManager initial={meds} orders={orders} />
      </div>
    </>
  )
}
