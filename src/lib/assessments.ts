import { prisma } from '@/lib/prisma'

// Standard PHQ-9 / GAD-7 self-report questionnaires. Scores are stored in the
// existing AssessmentScore table (scale/score/label) so the AI context and the
// expert portal read them with no extra plumbing. A severe score — or a sharp
// jump vs the previous result — raises a CrisisAlert for the care team.

export type AssessmentKind = 'PHQ-9' | 'GAD-7'

export const ASSESSMENT_OPTIONS = [
  'Not at all',
  'Several days',
  'More than half the days',
  'Nearly every day',
] as const

export const ASSESSMENT_QUESTIONS: Record<AssessmentKind, string[]> = {
  'PHQ-9': [
    'Little interest or pleasure in doing things',
    'Feeling down, depressed, or hopeless',
    'Trouble falling or staying asleep, or sleeping too much',
    'Feeling tired or having little energy',
    'Poor appetite or overeating',
    'Feeling bad about yourself — or that you are a failure or have let yourself or your family down',
    'Trouble concentrating on things, such as reading the newspaper or watching television',
    'Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual',
    'Thoughts that you would be better off dead or of hurting yourself in some way',
  ],
  'GAD-7': [
    'Feeling nervous, anxious, or on edge',
    'Not being able to stop or control worrying',
    'Worrying too much about different things',
    'Trouble relaxing',
    'Being so restless that it is hard to sit still',
    'Becoming easily annoyed or irritable',
    'Feeling afraid, as if something awful might happen',
  ],
}

export function severityLabel(kind: AssessmentKind, score: number): string {
  if (kind === 'PHQ-9') {
    if (score >= 20) return 'Severe'
    if (score >= 15) return 'Moderately severe'
    if (score >= 10) return 'Moderate'
    if (score >= 5) return 'Mild'
    return 'Minimal'
  }
  if (score >= 15) return 'Severe'
  if (score >= 10) return 'Moderate'
  if (score >= 5) return 'Mild'
  return 'Minimal'
}

const SEVERE_CUTOFF: Record<AssessmentKind, number> = { 'PHQ-9': 20, 'GAD-7': 15 }

export type AssessmentEntry = {
  id: string
  scale: string
  score: number
  label: string
  dateLabel: string
  recordedAt: Date
}

export async function getAssessmentHistory(userId: string): Promise<AssessmentEntry[]> {
  const rows = await prisma.assessmentScore.findMany({
    where: { userId, scale: { in: ['PHQ-9', 'GAD-7'] } },
    orderBy: { recordedAt: 'desc' },
    take: 20,
  })
  return rows.map((r) => ({
    id: r.id,
    scale: r.scale,
    score: r.score,
    label: r.label ?? severityLabel(r.scale as AssessmentKind, r.score),
    dateLabel: r.recordedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    recordedAt: r.recordedAt,
  }))
}

/**
 * Score and store a completed questionnaire; raise a care-team alert on a
 * severe score, a sharp (≥5 point) worsening, or any self-harm answer (PHQ-9 Q9).
 */
export async function submitAssessment(
  userId: string,
  kind: AssessmentKind,
  answers: number[],
): Promise<{ score: number; label: string } | null> {
  const questions = ASSESSMENT_QUESTIONS[kind]
  if (!questions || answers.length !== questions.length) return null
  if (answers.some((a) => !Number.isInteger(a) || a < 0 || a > 3)) return null

  const score = answers.reduce((sum, a) => sum + a, 0)
  const label = severityLabel(kind, score)

  const previous = await prisma.assessmentScore.findFirst({
    where: { userId, scale: kind },
    orderBy: { recordedAt: 'desc' },
  })

  await prisma.assessmentScore.create({ data: { userId, scale: kind, score, label } })

  const selfHarmFlag = kind === 'PHQ-9' && answers[8] > 0
  const severe = score >= SEVERE_CUTOFF[kind]
  const sharpJump = previous !== null && score - previous.score >= 5

  if (selfHarmFlag || severe || sharpJump) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } })
    const reasons = [
      selfHarmFlag ? 'answered the self-harm item above "not at all"' : null,
      severe ? `${kind} score ${score} (${label})` : null,
      sharpJump ? `score rose ${score - (previous?.score ?? 0)} points since the last check (${previous?.score})` : null,
    ].filter(Boolean)
    await prisma.crisisAlert.create({
      data: {
        userId,
        patientName: user?.name ?? null,
        label: 'ASSESSMENT',
        question: `${kind} self-assessment`,
        answer: `Score ${score}/${questions.length * 3} — ${label}`,
        handoffNote: `Self-reported ${kind}: ${reasons.join('; ')}. Review before the next session.`,
      },
    })
  }

  return { score, label }
}
