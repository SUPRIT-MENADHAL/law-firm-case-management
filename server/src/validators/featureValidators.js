const { z } = require('zod');

exports.createHearingSchema = z.object({
  case: z.string(),
  date: z.string().datetime().or(z.string()),
  time: z.string().min(1).max(20),
  court: z.string().optional(),
  judge: z.string().optional(),
  purpose: z.string().optional(),
  result: z.string().optional(),
  nextHearingDate: z.string().datetime().or(z.string()).optional(),
});

exports.updateHearingSchema = exports.createHearingSchema.partial();

exports.createTaskSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  case: z.string(),
  assignedTo: z.string(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  dueDate: z.string().datetime().or(z.string()).optional(),
  status: z.enum(['todo', 'in_progress', 'completed', 'overdue']).optional(),
});

exports.updateTaskSchema = exports.createTaskSchema.partial();

exports.createNoteSchema = z.object({
  case: z.string(),
  content: z.string().min(1).max(5000),
  visibility: z.enum(['internal', 'client_visible']).optional(),
});

exports.updateNoteSchema = exports.createNoteSchema.partial();
