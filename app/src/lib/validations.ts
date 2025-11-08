import { z } from "zod";

// User schemas
export const userSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().min(1, "Name is required"),
  role: z.enum(["ADMIN", "SETTER", "CLOSER"]),
  phone: z.string().optional(),
});

// Account schemas
export const accountSchema = z.object({
  name: z.string().min(1, "Account name is required"),
  city: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().url("Invalid website URL").optional(),
  vertical: z.string().optional(),
  source: z.string().optional(),
  priorityTier: z.enum(["A+", "A", "B+", "B", "C", "DNC"]).optional(),
  score: z.number().min(0).max(100).optional(),
});

// Deal schemas
export const dealSchema = z.object({
  accountId: z.string().cuid("Invalid account ID"),
  ownerId: z.string().cuid("Invalid user ID").optional(),
  stage: z.enum(["NEW", "ATTEMPTING", "CONNECTED", "INTERESTED", "DEMO_BOOKED", "DEMO_COMPLETED", "WON", "LOST", "NURTURE"]),
  amount: z.number().int().min(0).optional(),
  plan: z.enum(["Starter", "Pro", "Elite"]).optional(),
  probability: z.number().int().min(0).max(100).optional(),
  source: z.enum(["inbound", "outbound", "referral", "ad"]).optional(),
});

// Demo schemas
export const demoSchema = z.object({
  accountId: z.string().cuid("Invalid account ID"),
  scheduledAt: z.string().datetime("Invalid datetime"),
  notes: z.string().optional(),
  recordingUrl: z.string().url("Invalid recording URL").optional(),
});

// Call log schemas
export const callLogSchema = z.object({
  accountId: z.string().cuid("Invalid account ID").optional(),
  contactId: z.string().cuid("Invalid contact ID").optional(),
  phoneDialed: z.string().optional(),
  outcome: z.enum(["NO_ANSWER", "VOICEMAIL", "CONNECTED", "QUALIFIED", "DEMO_SET", "DEMO_COMPLETED", "NOT_INTERESTED", "DO_NOT_CALL", "CALLBACK"]),
  disposition: z.string().optional(),
  notes: z.string().optional(),
});

// Commission plan schemas
export const commissionPlanSchema = z.object({
  demoBooked: z.number().int().min(0),
  demoAttended: z.number().int().min(0),
  starterPlan: z.number().int().min(0),
  proPlan: z.number().int().min(0),
  elitePlan: z.number().int().min(0),
});

// Retell webhook schemas
export const retellWebhookSchema = z.object({
  event: z.string(),
  call_id: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  duration: z.number().optional(),
  transcript: z.string().optional(),
  sentiment: z.string().optional(),
  account_id: z.string().optional(),
  timestamp: z.string().optional(),
});

// API response schemas
export const apiResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  data: z.any().optional(),
  error: z.string().optional(),
});

// Pipeline move schema
export const pipelineMoveSchema = z.object({
  dealId: z.string().cuid("Invalid deal ID"),
  to: z.enum(["NEW", "ATTEMPTING", "CONNECTED", "INTERESTED", "DEMO_BOOKED", "DEMO_COMPLETED", "WON", "LOST", "NURTURE"]),
});

// Search schema
export const searchSchema = z.object({
  q: z.string().min(1, "Search query is required"),
  type: z.enum(["accounts", "deals", "contacts", "all"]).optional(),
  limit: z.number().int().min(1).max(100).default(20),
});

