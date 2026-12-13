-- Patient-facing session recap (synthesizer output; raw note stays doctor-only).
ALTER TABLE "Appointment" ADD COLUMN "summarySynth" TEXT;

-- Personal safety plan, one per user.
CREATE TABLE "SafetyPlan" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "warningSigns" TEXT,
  "copingSteps" TEXT,
  "reasons" TEXT,
  "contacts" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SafetyPlan_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SafetyPlan_userId_key" ON "SafetyPlan"("userId");
ALTER TABLE "SafetyPlan" ADD CONSTRAINT "SafetyPlan_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Per-day medication adherence log.
CREATE TABLE "MedicationLog" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "medicationId" TEXT NOT NULL,
  "date" TIMESTAMP(3) NOT NULL,
  "taken" BOOLEAN NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MedicationLog_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "MedicationLog_medicationId_date_key" ON "MedicationLog"("medicationId", "date");
CREATE INDEX "MedicationLog_userId_date_idx" ON "MedicationLog"("userId", "date");
ALTER TABLE "MedicationLog" ADD CONSTRAINT "MedicationLog_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MedicationLog" ADD CONSTRAINT "MedicationLog_medicationId_fkey"
  FOREIGN KEY ("medicationId") REFERENCES "Medication"("id") ON DELETE CASCADE ON UPDATE CASCADE;
