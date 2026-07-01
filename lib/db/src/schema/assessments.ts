import { pgTable, text, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const assessmentsTable = pgTable("assessments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("in_progress"),
  edition: text("edition").notNull().default("adults"),
  childAge: integer("child_age"),
  riskLevel: text("risk_level"),
  overallScore: real("overall_score"),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const voiceResultsTable = pgTable("voice_results", {
  id: serial("id").primaryKey(),
  assessmentId: integer("assessment_id").notNull().references(() => assessmentsTable.id, { onDelete: "cascade" }),
  passageText: text("passage_text"),
  clarityScore: real("clarity_score").notNull(),
  toneScore: real("tone_score").notNull(),
  overallScore: real("overall_score").notNull(),
  analysisNotes: text("analysis_notes").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const mobilityResultsTable = pgTable("mobility_results", {
  id: serial("id").primaryKey(),
  assessmentId: integer("assessment_id").notNull().references(() => assessmentsTable.id, { onDelete: "cascade" }),
  gaitScore: real("gait_score").notNull(),
  balanceScore: real("balance_score").notNull(),
  coordinationScore: real("coordination_score").notNull(),
  overallScore: real("overall_score").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const reactionResultsTable = pgTable("reaction_results", {
  id: serial("id").primaryKey(),
  assessmentId: integer("assessment_id").notNull().references(() => assessmentsTable.id, { onDelete: "cascade" }),
  test1Ms: integer("test1_ms").notNull(),
  test2Ms: integer("test2_ms").notNull(),
  test3Ms: integer("test3_ms").notNull(),
  averageMs: integer("average_ms").notNull(),
  overallScore: real("overall_score").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const memoryResultsTable = pgTable("memory_results", {
  id: serial("id").primaryKey(),
  assessmentId: integer("assessment_id").notNull().references(() => assessmentsTable.id, { onDelete: "cascade" }),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  sequenceLength: integer("sequence_length").notNull(),
  overallScore: real("overall_score").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const geneticFactorsTable = pgTable("genetic_factors", {
  id: serial("id").primaryKey(),
  assessmentId: integer("assessment_id").notNull().references(() => assessmentsTable.id, { onDelete: "cascade" }),
  familyHistoryAls: text("family_history_als").notNull().default("false"),
  familyHistoryParkinsons: text("family_history_parkinsons").notNull().default("false"),
  familyHistoryAlzheimers: text("family_history_alzheimers").notNull().default("false"),
  familyHistoryMs: text("family_history_ms").notNull().default("false"),
  familyHistoryOther: text("family_history_other"),
  knownGeneticMarkers: text("known_genetic_markers"),
  headInjuryHistory: text("head_injury_history").notNull().default("false"),
  riskScore: real("risk_score").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const reportsTable = pgTable("reports", {
  id: serial("id").primaryKey(),
  assessmentId: integer("assessment_id").notNull().references(() => assessmentsTable.id, { onDelete: "cascade" }),
  overallScore: real("overall_score").notNull(),
  riskLevel: text("risk_level").notNull(),
  voiceScore: real("voice_score"),
  mobilityScore: real("mobility_score"),
  reactionScore: real("reaction_score"),
  memoryScore: real("memory_score"),
  geneticRiskScore: real("genetic_risk_score"),
  recommendations: text("recommendations").notNull().default("[]"),
  summary: text("summary").notNull(),
  generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAssessmentSchema = createInsertSchema(assessmentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type Assessment = typeof assessmentsTable.$inferSelect;
export type VoiceResult = typeof voiceResultsTable.$inferSelect;
export type MobilityResult = typeof mobilityResultsTable.$inferSelect;
export type ReactionResult = typeof reactionResultsTable.$inferSelect;
export type MemoryResult = typeof memoryResultsTable.$inferSelect;
export type GeneticFactors = typeof geneticFactorsTable.$inferSelect;
export type Report = typeof reportsTable.$inferSelect;
