import { Router } from "express";
import { db, usersTable, assessmentsTable, voiceResultsTable, mobilityResultsTable, reactionResultsTable, memoryResultsTable, geneticFactorsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";

const router = Router();

async function getOrCreateUser(clerkId: string) {
  await db.insert(usersTable).values({ clerkId }).onConflictDoNothing();
  const user = await db.query.usersTable.findFirst({ where: eq(usersTable.clerkId, clerkId) });
  if (!user) throw new Error(`User not found after upsert: ${clerkId}`);
  return user;
}

router.get("/summary", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const allAssessments = await db.query.assessmentsTable.findMany({
      where: eq(assessmentsTable.userId, user.id),
      orderBy: [desc(assessmentsTable.createdAt)],
    });

    const completed = allAssessments.filter((a) => a.status === "completed");
    const scores = completed.filter((a) => a.overallScore !== null).map((a) => a.overallScore!);
    const avgScore = scores.length > 0 ? scores.reduce((s, x) => s + x, 0) / scores.length : null;
    const latest = completed[0] ?? null;

    let riskTrend: string = "insufficient_data";
    if (completed.length >= 2) {
      const prev = completed[1].overallScore;
      const curr = completed[0].overallScore;
      if (prev !== null && curr !== null) {
        if (curr > prev + 2) riskTrend = "improving";
        else if (curr < prev - 2) riskTrend = "worsening";
        else riskTrend = "stable";
      }
    } else if (completed.length === 1) {
      riskTrend = "stable";
    }

    res.json({
      totalAssessments: allAssessments.length,
      completedAssessments: completed.length,
      averageRiskScore: avgScore,
      latestRiskLevel: latest?.riskLevel ?? null,
      riskTrend,
      lastAssessmentDate: latest?.completedAt?.toISOString() ?? latest?.createdAt?.toISOString() ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/recent", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const assessments = await db.query.assessmentsTable.findMany({
      where: eq(assessmentsTable.userId, user.id),
      orderBy: [desc(assessmentsTable.createdAt)],
      limit: 5,
    });

    const withSteps = await Promise.all(
      assessments.map(async (a) => {
        const steps = await getStepsCompleted(a.id);
        return {
          id: a.id,
          userId: a.userId,
          status: a.status,
          riskLevel: a.riskLevel ?? null,
          overallScore: a.overallScore ?? null,
          completedAt: a.completedAt?.toISOString() ?? null,
          createdAt: a.createdAt.toISOString(),
          stepsCompleted: steps,
        };
      })
    );

    res.json(withSteps);
  } catch (err) {
    req.log.error({ err }, "Failed to get recent assessments");
    res.status(500).json({ error: "Internal server error" });
  }
});

async function getStepsCompleted(assessmentId: number): Promise<string[]> {
  const steps: string[] = [];
  const [voice] = await db.select().from(voiceResultsTable).where(eq(voiceResultsTable.assessmentId, assessmentId)).limit(1);
  if (voice) steps.push("voice");
  const [mobility] = await db.select().from(mobilityResultsTable).where(eq(mobilityResultsTable.assessmentId, assessmentId)).limit(1);
  if (mobility) steps.push("mobility");
  const [reaction] = await db.select().from(reactionResultsTable).where(eq(reactionResultsTable.assessmentId, assessmentId)).limit(1);
  if (reaction) steps.push("reaction");
  const [memory] = await db.select().from(memoryResultsTable).where(eq(memoryResultsTable.assessmentId, assessmentId)).limit(1);
  if (memory) steps.push("memory");
  const [genetic] = await db.select().from(geneticFactorsTable).where(eq(geneticFactorsTable.assessmentId, assessmentId)).limit(1);
  if (genetic) {
    steps.push("genetic");
    try {
      const parsed = JSON.parse(genetic.familyHistoryOther ?? "{}");
      if (parsed.__teacherInput) steps.push("teacher");
    } catch {}
  }
  return steps;
}

export { getOrCreateUser, getStepsCompleted };
export default router;
