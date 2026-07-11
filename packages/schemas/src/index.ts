import { z } from "zod";

export const StepFeedbackSchema = z.object({
  score: z.number().min(0).max(10),
  strengths: z.array(z.string()),
  missing_points: z.array(z.string()),
  suggestions: z.array(z.string()),
  follow_up_questions: z.array(z.string()),
  reference_concepts: z.array(z.string()),
  ready_to_continue: z.boolean(),
  degraded: z.boolean().default(false),
});

export const ProblemSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  tags: z.array(z.string()),
  statement: z.string(),
});

export const ProblemDetailSchema = ProblemSummarySchema.extend({
  expected_topics: z.record(z.unknown()),
});

export const SessionSchema = z.object({
  id: z.string().uuid(),
  problem_id: z.string(),
  status: z.enum(["in_progress", "completed", "abandoned"]),
  current_step: z.number().int().min(1).max(16),
  final_score: z.number().nullable(),
  level: z.string().nullable(),
  created_at: z.string(),
});

export const StepResponseSchema = z.object({
  step_number: z.number().int(),
  step_name: z.string(),
  answer: z.string(),
  feedback: StepFeedbackSchema.nullable(),
  score: z.number().nullable(),
  next_step: z.number().int().nullable().optional(),
});

export const ReportSchema = z.object({
  session_id: z.string().uuid(),
  problem_title: z.string(),
  final_score: z.number(),
  level: z.enum(["Junior", "Mid", "Senior", "Staff", "Principal"]),
  steps: z.array(StepResponseSchema),
  summary: z.string(),
});

export const SubmitStepRequestSchema = z.object({
  step_number: z.number().int().min(1).max(15),
  answer: z.string().min(10).max(10000),
  time_spent_seconds: z.number().int().nullable().optional(),
});

export type StepFeedback = z.infer<typeof StepFeedbackSchema>;
export type ProblemSummary = z.infer<typeof ProblemSummarySchema>;
export type ProblemDetail = z.infer<typeof ProblemDetailSchema>;
export type Session = z.infer<typeof SessionSchema>;
export type StepResponse = z.infer<typeof StepResponseSchema>;
export type Report = z.infer<typeof ReportSchema>;
export type SubmitStepRequest = z.infer<typeof SubmitStepRequestSchema>;
