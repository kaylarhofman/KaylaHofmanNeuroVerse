import { Router } from "express";
import { db, usersTable, assessmentsTable, voiceResultsTable, mobilityResultsTable, reactionResultsTable, memoryResultsTable, geneticFactorsTable, reportsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";
import { getOrCreateUser, getStepsCompleted } from "./dashboard";

const router = Router();

// ── Developmental stage norms (evidence-based percentile anchors) ─────────────

interface PediatricStage {
  label: string;
  reactionBest: number;   // ms at/below → score 100
  reactionWorst: number;  // ms at/above → score 0
  voiceFlagBelow: number; // voice overall score below this → flag
  memoryFlagBelow: number;// memory accuracy % below this → flag
  riskLow: number;        // overall score ≥ this → low risk
  riskModerate: number;   // overall score ≥ this → moderate (else high)
}

function getPediatricStage(age: number): PediatricStage {
  if (age <= 5) return {
    label: "Early Childhood (3–5 yrs)",
    reactionBest: 450, reactionWorst: 850,
    voiceFlagBelow: 42, memoryFlagBelow: 42,
    riskLow: 55, riskModerate: 28,
  };
  if (age <= 11) return {
    label: "School Age (6–11 yrs)",
    reactionBest: 300, reactionWorst: 680,
    voiceFlagBelow: 52, memoryFlagBelow: 50,
    riskLow: 62, riskModerate: 35,
  };
  return {
    label: "Adolescent (12–17 yrs)",
    reactionBest: 225, reactionWorst: 560,
    voiceFlagBelow: 58, memoryFlagBelow: 57,
    riskLow: 67, riskModerate: 38,
  };
}

// ── Scoring helpers ───────────────────────────────────────────────────────────

function calcVoiceScore(clarity: number, tone: number): number {
  return Math.round((clarity * 0.6 + tone * 0.4) * 10) / 10;
}

function calcMobilityScore(gait: number, balance: number, coord: number): number {
  return Math.round(((gait + balance + coord) / 3) * 10) / 10;
}

function calcReactionScore(avgMs: number, stage?: PediatricStage): number {
  const best  = stage ? stage.reactionBest  : 150;
  const worst = stage ? stage.reactionWorst : 600;
  if (avgMs <= best)  return 100;
  if (avgMs >= worst) return 0;
  return Math.round(((worst - avgMs) / (worst - best)) * 100 * 10) / 10;
}

function calcMemoryScore(score: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((score / total) * 100 * 10) / 10;
}

function calcGeneticRisk(data: {
  familyHistoryAls: boolean;
  familyHistoryParkinsons: boolean;
  familyHistoryAlzheimers: boolean;
  familyHistoryMs: boolean;
  headInjuryHistory: boolean;
}): number {
  let risk = 0;
  if (data.familyHistoryAls)        risk += 25;
  if (data.familyHistoryParkinsons) risk += 25;
  if (data.familyHistoryAlzheimers) risk += 25;
  if (data.familyHistoryMs)         risk += 15;
  if (data.headInjuryHistory)       risk += 10;
  return Math.min(risk, 100);
}

function determineRiskLevel(score: number, stage?: PediatricStage): "low" | "moderate" | "high" {
  const low = stage ? stage.riskLow      : 70;
  const mod = stage ? stage.riskModerate : 40;
  if (score >= low) return "low";
  if (score >= mod) return "moderate";
  return "high";
}

// ── Recommendations ───────────────────────────────────────────────────────────

function generateRecommendations(
  riskLevel: string,
  scores: Record<string, number | null>,
  stage?: PediatricStage,
): string[] {
  const recs: string[] = [];
  const isPed = !!stage;

  if (riskLevel === "high") {
    recs.push(isPed
      ? "Consult a pediatric neurologist for a comprehensive evaluation."
      : "Schedule an appointment with a neurologist for comprehensive evaluation.");
    recs.push(isPed
      ? "Share this report with your child's pediatrician and request a specialist referral."
      : "Consider genetic counseling to better understand your risk factors.");
  } else if (riskLevel === "moderate") {
    recs.push(isPed
      ? "Discuss these results with your child's pediatrician at the next visit."
      : "Monitor your neurological health regularly with follow-up assessments.");
    recs.push(isPed
      ? "Consider a developmental-paediatrics or neurodevelopmental assessment."
      : "Discuss your results with your primary care physician.");
  } else {
    recs.push(isPed
      ? "Continue monitoring your child's development with follow-up assessments every 6 months."
      : "Continue regular neurological self-assessments every 3–6 months.");
    recs.push(isPed
      ? "Encourage a healthy routine with adequate sleep, physical activity, and reading."
      : "Maintain a healthy lifestyle with regular exercise and balanced nutrition.");
  }

  const voiceFlag  = stage ? stage.voiceFlagBelow  : 60;
  const memoryFlag = stage ? stage.memoryFlagBelow : 60;

  if (scores.voice    !== null && scores.voice    !== undefined && scores.voice    < voiceFlag) {
    recs.push(isPed
      ? "Speech clarity scores suggest a speech-language pathology consultation may be beneficial."
      : "Voice and speech changes noted — consider a speech-language pathology consultation.");
  }
  if (scores.mobility !== null && scores.mobility !== undefined && scores.mobility < 60) {
    recs.push(isPed
      ? "Motor coordination scores indicate occupational or physical therapy evaluation may help."
      : "Mobility concerns identified — a physical therapy evaluation may be beneficial.");
  }
  if (scores.reaction !== null && scores.reaction !== undefined && scores.reaction < 60) {
    recs.push(isPed
      ? "Processing speed is below age-matched expectations — mention this to your child's doctor."
      : "Reaction time below optimal range — discuss cognitive exercises with your provider.");
  }
  if (scores.memory   !== null && scores.memory   !== undefined && scores.memory   < memoryFlag) {
    recs.push(isPed
      ? "Working memory scores are below age norms — cognitive support strategies may help."
      : "Memory performance below baseline — cognitive training programs may help.");
  }
  return recs;
}

// ── Summary ───────────────────────────────────────────────────────────────────

function generateSummary(riskLevel: string, overallScore: number, stage?: PediatricStage): string {
  const isPed = !!stage;
  const ageLabel = stage ? ` for ${stage.label}` : "";

  if (riskLevel === "high") {
    return isPed
      ? `The child's assessment shows elevated neurological risk relative to age-matched norms${ageLabel} (score: ${overallScore.toFixed(1)}/100). Several domains scored below developmental expectations. We recommend sharing this report with a pediatrician and requesting a specialist referral.`
      : `Your assessment indicates elevated neurological risk (overall score: ${overallScore.toFixed(1)}/100). Several domains showed results below the typical range. We recommend consulting a neurologist promptly and sharing this report with your healthcare provider.`;
  }
  if (riskLevel === "moderate") {
    return isPed
      ? `The child's results show moderate neurological risk compared to ${stage!.label} norms (score: ${overallScore.toFixed(1)}/100). Some domains warrant monitoring. Discussing these results at the next paediatric visit is advised.`
      : `Your assessment shows moderate neurological risk (overall score: ${overallScore.toFixed(1)}/100). Some domains warrant attention. Regular monitoring and discussion with your physician is advised.`;
  }
  return isPed
    ? `The child's assessment is within the expected range for ${stage!.label} norms (score: ${overallScore.toFixed(1)}/100). Results look healthy across most domains. Continue periodic assessments to track developmental trends.`
    : `Your assessment indicates low neurological risk (overall score: ${overallScore.toFixed(1)}/100). Your results are within healthy ranges across most domains. Continue regular assessments to track trends over time.`;
}

function parseId(param: string | string[]): number {
  return parseInt(Array.isArray(param) ? param[0] : param, 10);
}

// ── Routes ────────────────────────────────────────────────────────────────────

// List assessments
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const assessments = await db.select().from(assessmentsTable)
      .where(eq(assessmentsTable.userId, user.id))
      .orderBy(assessmentsTable.createdAt);

    const result = await Promise.all(
      assessments.reverse().map(async (a) => ({
        id: a.id,
        userId: a.userId,
        status: a.status,
        edition: a.edition,
        childAge: a.childAge ?? null,
        riskLevel: a.riskLevel ?? null,
        overallScore: a.overallScore ?? null,
        completedAt: a.completedAt?.toISOString() ?? null,
        createdAt: a.createdAt.toISOString(),
        stepsCompleted: await getStepsCompleted(a.id),
      }))
    );

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list assessments");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create assessment
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const edition = req.body?.edition === "pediatrics" ? "pediatrics" : "adults";
    const [assessment] = await db
      .insert(assessmentsTable)
      .values({ userId: user.id, status: "in_progress", edition })
      .returning();

    res.status(201).json({
      id: assessment.id,
      userId: assessment.userId,
      status: assessment.status,
      edition: assessment.edition,
      childAge: assessment.childAge ?? null,
      riskLevel: null,
      overallScore: null,
      completedAt: null,
      createdAt: assessment.createdAt.toISOString(),
      stepsCompleted: [],
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create assessment");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get assessment
router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const id = parseId(req.params.id);
    const [assessment] = await db.select().from(assessmentsTable)
      .where(and(eq(assessmentsTable.id, id), eq(assessmentsTable.userId, user.id)))
      .limit(1);
    if (!assessment) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const [voice]    = await db.select().from(voiceResultsTable).where(eq(voiceResultsTable.assessmentId, id)).limit(1);
    const [mobility] = await db.select().from(mobilityResultsTable).where(eq(mobilityResultsTable.assessmentId, id)).limit(1);
    const [reaction] = await db.select().from(reactionResultsTable).where(eq(reactionResultsTable.assessmentId, id)).limit(1);
    const [memory]   = await db.select().from(memoryResultsTable).where(eq(memoryResultsTable.assessmentId, id)).limit(1);
    const [genetic]  = await db.select().from(geneticFactorsTable).where(eq(geneticFactorsTable.assessmentId, id)).limit(1);
    const steps = await getStepsCompleted(id);

    res.json({
      id: assessment.id,
      userId: assessment.userId,
      status: assessment.status,
      edition: assessment.edition,
      childAge: assessment.childAge ?? null,
      riskLevel: assessment.riskLevel ?? null,
      overallScore: assessment.overallScore ?? null,
      completedAt: assessment.completedAt?.toISOString() ?? null,
      createdAt: assessment.createdAt.toISOString(),
      stepsCompleted: steps,
      voiceResult:    voice    ? { id: voice.id,    assessmentId: voice.assessmentId,    passageText: voice.passageText ?? "",    clarityScore: voice.clarityScore,       toneScore: voice.toneScore,       overallScore: voice.overallScore,       analysisNotes: voice.analysisNotes,    createdAt: voice.createdAt.toISOString() }    : undefined,
      mobilityResult: mobility ? { id: mobility.id, assessmentId: mobility.assessmentId, gaitScore: mobility.gaitScore,         balanceScore: mobility.balanceScore,     coordinationScore: mobility.coordinationScore, overallScore: mobility.overallScore, notes: mobility.notes ?? "",           createdAt: mobility.createdAt.toISOString() } : undefined,
      reactionResult: reaction ? { id: reaction.id, assessmentId: reaction.assessmentId, test1Ms: reaction.test1Ms,             test2Ms: reaction.test2Ms,               test3Ms: reaction.test3Ms,             averageMs: reaction.averageMs,         overallScore: reaction.overallScore,   createdAt: reaction.createdAt.toISOString() } : undefined,
      memoryResult:   memory   ? { id: memory.id,   assessmentId: memory.assessmentId,   score: memory.score,                   totalQuestions: memory.totalQuestions,   sequenceLength: memory.sequenceLength, overallScore: memory.overallScore,     createdAt: memory.createdAt.toISOString() }   : undefined,
      geneticFactors: genetic  ? { id: genetic.id,  assessmentId: genetic.assessmentId,  familyHistoryAls: genetic.familyHistoryAls === "true", familyHistoryParkinsons: genetic.familyHistoryParkinsons === "true", familyHistoryAlzheimers: genetic.familyHistoryAlzheimers === "true", familyHistoryMs: genetic.familyHistoryMs === "true", familyHistoryOther: genetic.familyHistoryOther ?? null, knownGeneticMarkers: genetic.knownGeneticMarkers ?? null, headInjuryHistory: genetic.headInjuryHistory === "true", riskScore: genetic.riskScore, createdAt: genetic.createdAt.toISOString() } : undefined,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get assessment");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete assessment
router.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const id = parseId(req.params.id);
    const [assessment] = await db.select().from(assessmentsTable)
      .where(and(eq(assessmentsTable.id, id), eq(assessmentsTable.userId, user.id)))
      .limit(1);
    if (!assessment) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    await db.delete(assessmentsTable).where(eq(assessmentsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete assessment");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Set child age (pediatric only)
router.patch("/:id/child-age", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const id = parseId(req.params.id);
    const [assessment] = await db.select().from(assessmentsTable)
      .where(and(eq(assessmentsTable.id, id), eq(assessmentsTable.userId, user.id)))
      .limit(1);
    if (!assessment) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    const childAge = Number(req.body?.childAge);
    if (!Number.isInteger(childAge) || childAge < 3 || childAge > 17) {
      res.status(400).json({ error: "childAge must be an integer between 3 and 17" });
      return;
    }
    await db.update(assessmentsTable).set({ childAge }).where(eq(assessmentsTable.id, id));
    const steps = await getStepsCompleted(id);
    res.json({
      id: assessment.id,
      userId: assessment.userId,
      status: assessment.status,
      edition: assessment.edition,
      childAge,
      riskLevel: assessment.riskLevel ?? null,
      overallScore: assessment.overallScore ?? null,
      completedAt: assessment.completedAt?.toISOString() ?? null,
      createdAt: assessment.createdAt.toISOString(),
      stepsCompleted: steps,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to set child age");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Save voice result
router.put("/:id/voice", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const id = parseId(req.params.id);
    const [assessment] = await db.select().from(assessmentsTable)
      .where(and(eq(assessmentsTable.id, id), eq(assessmentsTable.userId, user.id)))
      .limit(1);
    if (!assessment) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const { clarityScore, toneScore, passageText } = req.body as { clarityScore: number; toneScore: number; passageText?: string };
    const overallScore = calcVoiceScore(clarityScore, toneScore);
    const stage = assessment.edition === "pediatrics" && assessment.childAge
      ? getPediatricStage(assessment.childAge) : undefined;
    const flagBelow = stage ? stage.voiceFlagBelow : 75;
    const analysisNotes = `Clarity: ${clarityScore}/100, Tone: ${toneScore}/100. ${clarityScore >= flagBelow && toneScore >= flagBelow ? "Voice patterns within expected range." : "Some vocal markers detected — continue monitoring."}`;

    await db.delete(voiceResultsTable).where(eq(voiceResultsTable.assessmentId, id));
    const [result] = await db.insert(voiceResultsTable).values({
      assessmentId: id,
      passageText: passageText ?? "",
      clarityScore,
      toneScore,
      overallScore,
      analysisNotes,
    }).returning();

    res.json({ id: result.id, assessmentId: result.assessmentId, passageText: result.passageText ?? "", clarityScore: result.clarityScore, toneScore: result.toneScore, overallScore: result.overallScore, analysisNotes: result.analysisNotes, createdAt: result.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to save voice result");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Save mobility result
router.put("/:id/mobility", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const id = parseId(req.params.id);
    const [assessment] = await db.select().from(assessmentsTable)
      .where(and(eq(assessmentsTable.id, id), eq(assessmentsTable.userId, user.id)))
      .limit(1);
    if (!assessment) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const { gaitScore, balanceScore, coordinationScore, notes } = req.body as { gaitScore: number; balanceScore: number; coordinationScore: number; notes?: string };
    const overallScore = calcMobilityScore(gaitScore, balanceScore, coordinationScore);

    await db.delete(mobilityResultsTable).where(eq(mobilityResultsTable.assessmentId, id));
    const [result] = await db.insert(mobilityResultsTable).values({
      assessmentId: id,
      gaitScore,
      balanceScore,
      coordinationScore,
      overallScore,
      notes: notes ?? null,
    }).returning();

    res.json({ id: result.id, assessmentId: result.assessmentId, gaitScore: result.gaitScore, balanceScore: result.balanceScore, coordinationScore: result.coordinationScore, overallScore: result.overallScore, notes: result.notes ?? "", createdAt: result.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to save mobility result");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Save reaction result
router.put("/:id/reaction", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const id = parseId(req.params.id);
    const [assessment] = await db.select().from(assessmentsTable)
      .where(and(eq(assessmentsTable.id, id), eq(assessmentsTable.userId, user.id)))
      .limit(1);
    if (!assessment) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const { test1Ms, test2Ms, test3Ms } = req.body as { test1Ms: number; test2Ms: number; test3Ms: number };
    const averageMs = Math.round((test1Ms + test2Ms + test3Ms) / 3);
    const stage = assessment.edition === "pediatrics" && assessment.childAge
      ? getPediatricStage(assessment.childAge) : undefined;
    const overallScore = calcReactionScore(averageMs, stage);

    await db.delete(reactionResultsTable).where(eq(reactionResultsTable.assessmentId, id));
    const [result] = await db.insert(reactionResultsTable).values({
      assessmentId: id,
      test1Ms,
      test2Ms,
      test3Ms,
      averageMs,
      overallScore,
    }).returning();

    res.json({ id: result.id, assessmentId: result.assessmentId, test1Ms: result.test1Ms, test2Ms: result.test2Ms, test3Ms: result.test3Ms, averageMs: result.averageMs, overallScore: result.overallScore, createdAt: result.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to save reaction result");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Save memory result
router.put("/:id/memory", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const id = parseId(req.params.id);
    const [assessment] = await db.select().from(assessmentsTable)
      .where(and(eq(assessmentsTable.id, id), eq(assessmentsTable.userId, user.id)))
      .limit(1);
    if (!assessment) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const { score, totalQuestions, sequenceLength } = req.body as { score: number; totalQuestions: number; sequenceLength: number };
    const overallScore = calcMemoryScore(score, totalQuestions);

    await db.delete(memoryResultsTable).where(eq(memoryResultsTable.assessmentId, id));
    const [result] = await db.insert(memoryResultsTable).values({
      assessmentId: id,
      score,
      totalQuestions,
      sequenceLength,
      overallScore,
    }).returning();

    res.json({ id: result.id, assessmentId: result.assessmentId, score: result.score, totalQuestions: result.totalQuestions, sequenceLength: result.sequenceLength, overallScore: result.overallScore, createdAt: result.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to save memory result");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Save genetic factors
router.put("/:id/genetic", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const id = parseId(req.params.id);
    const [assessment] = await db.select().from(assessmentsTable)
      .where(and(eq(assessmentsTable.id, id), eq(assessmentsTable.userId, user.id)))
      .limit(1);
    if (!assessment) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const { familyHistoryAls, familyHistoryParkinsons, familyHistoryAlzheimers, familyHistoryMs, familyHistoryOther, knownGeneticMarkers, headInjuryHistory } = req.body as {
      familyHistoryAls: boolean;
      familyHistoryParkinsons: boolean;
      familyHistoryAlzheimers: boolean;
      familyHistoryMs: boolean;
      familyHistoryOther?: string;
      knownGeneticMarkers?: string;
      headInjuryHistory: boolean;
    };

    const riskScore = calcGeneticRisk({ familyHistoryAls, familyHistoryParkinsons, familyHistoryAlzheimers, familyHistoryMs, headInjuryHistory });

    await db.delete(geneticFactorsTable).where(eq(geneticFactorsTable.assessmentId, id));
    const [result] = await db.insert(geneticFactorsTable).values({
      assessmentId: id,
      familyHistoryAls:        familyHistoryAls.toString(),
      familyHistoryParkinsons: familyHistoryParkinsons.toString(),
      familyHistoryAlzheimers: familyHistoryAlzheimers.toString(),
      familyHistoryMs:         familyHistoryMs.toString(),
      familyHistoryOther:      familyHistoryOther ?? null,
      knownGeneticMarkers:     knownGeneticMarkers ?? null,
      headInjuryHistory:       headInjuryHistory.toString(),
      riskScore,
    }).returning();

    res.json({
      id: result.id,
      assessmentId: result.assessmentId,
      familyHistoryAls:        result.familyHistoryAls === "true",
      familyHistoryParkinsons: result.familyHistoryParkinsons === "true",
      familyHistoryAlzheimers: result.familyHistoryAlzheimers === "true",
      familyHistoryMs:         result.familyHistoryMs === "true",
      familyHistoryOther:      result.familyHistoryOther ?? null,
      knownGeneticMarkers:     result.knownGeneticMarkers ?? null,
      headInjuryHistory:       result.headInjuryHistory === "true",
      riskScore: result.riskScore,
      createdAt: result.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to save genetic factors");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Complete assessment (generate report with age-calibrated scoring)
router.post("/:id/complete", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const id = parseId(req.params.id);
    const [assessment] = await db.select().from(assessmentsTable)
      .where(and(eq(assessmentsTable.id, id), eq(assessmentsTable.userId, user.id)))
      .limit(1);
    if (!assessment) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const [voice]    = await db.select().from(voiceResultsTable).where(eq(voiceResultsTable.assessmentId, id)).limit(1);
    const [mobility] = await db.select().from(mobilityResultsTable).where(eq(mobilityResultsTable.assessmentId, id)).limit(1);
    const [reaction] = await db.select().from(reactionResultsTable).where(eq(reactionResultsTable.assessmentId, id)).limit(1);
    const [memory]   = await db.select().from(memoryResultsTable).where(eq(memoryResultsTable.assessmentId, id)).limit(1);
    const [genetic]  = await db.select().from(geneticFactorsTable).where(eq(geneticFactorsTable.assessmentId, id)).limit(1);

    const stage = assessment.edition === "pediatrics" && assessment.childAge != null
      ? getPediatricStage(assessment.childAge) : undefined;

    const voiceScore     = voice?.overallScore    ?? null;
    const mobilityScore  = mobility?.overallScore ?? null;
    const memoryScore    = memory?.overallScore   ?? null;
    const geneticRiskScore = genetic?.riskScore   ?? null;

    // Re-score reaction against age norms at report generation time
    let reactionScore: number | null = null;
    if (reaction) {
      reactionScore = calcReactionScore(reaction.averageMs, stage);
      if (reactionScore !== reaction.overallScore) {
        await db.update(reactionResultsTable)
          .set({ overallScore: reactionScore })
          .where(eq(reactionResultsTable.id, reaction.id));
      }
    }

    const domainScores  = [voiceScore, mobilityScore, reactionScore, memoryScore].filter((s): s is number => s !== null);
    const geneticPenalty = geneticRiskScore !== null ? (100 - geneticRiskScore) * 0.15 : 0;
    const baseScore     = domainScores.length > 0 ? domainScores.reduce((s, x) => s + x, 0) / domainScores.length : 50;
    const overallScore  = Math.max(0, Math.min(100, Math.round((baseScore * 0.85 + geneticPenalty) * 10) / 10));

    const riskLevel       = determineRiskLevel(overallScore, stage);
    const recommendations = generateRecommendations(riskLevel, { voice: voiceScore, mobility: mobilityScore, reaction: reactionScore, memory: memoryScore }, stage);
    const summary         = generateSummary(riskLevel, overallScore, stage);

    await db.delete(reportsTable).where(eq(reportsTable.assessmentId, id));
    const [report] = await db.insert(reportsTable).values({
      assessmentId: id,
      overallScore,
      riskLevel,
      voiceScore,
      mobilityScore,
      reactionScore,
      memoryScore,
      geneticRiskScore,
      recommendations: JSON.stringify(recommendations),
      summary,
    }).returning();

    await db.update(assessmentsTable)
      .set({ status: "completed", overallScore, riskLevel, completedAt: new Date() })
      .where(eq(assessmentsTable.id, id));

    res.json({
      id:              report.id,
      assessmentId:    report.assessmentId,
      overallScore:    report.overallScore,
      riskLevel:       report.riskLevel,
      voiceScore:      report.voiceScore    ?? null,
      mobilityScore:   report.mobilityScore ?? null,
      reactionScore:   report.reactionScore ?? null,
      memoryScore:     report.memoryScore   ?? null,
      geneticRiskScore: report.geneticRiskScore ?? null,
      recommendations: JSON.parse(report.recommendations) as string[],
      summary:         report.summary,
      generatedAt:     report.generatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to complete assessment");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get report
router.get("/:id/report", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId!);
    const id = parseId(req.params.id);
    const [assessment] = await db.select().from(assessmentsTable)
      .where(and(eq(assessmentsTable.id, id), eq(assessmentsTable.userId, user.id)))
      .limit(1);
    if (!assessment) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const [report] = await db.select().from(reportsTable).where(eq(reportsTable.assessmentId, id)).limit(1);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }

    res.json({
      id:              report.id,
      assessmentId:    report.assessmentId,
      overallScore:    report.overallScore,
      riskLevel:       report.riskLevel,
      voiceScore:      report.voiceScore    ?? null,
      mobilityScore:   report.mobilityScore ?? null,
      reactionScore:   report.reactionScore ?? null,
      memoryScore:     report.memoryScore   ?? null,
      geneticRiskScore: report.geneticRiskScore ?? null,
      recommendations: JSON.parse(report.recommendations) as string[],
      summary:         report.summary,
      generatedAt:     report.generatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get report");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
