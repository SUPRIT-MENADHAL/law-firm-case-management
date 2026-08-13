const { z } = require('zod');

exports.createCaseSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(5000).optional(),
  caseType: z.enum([
    'civil',
    'criminal',
    'family',
    'property',
    'corporate',
    'employment',
    'contract',
    'intellectual_property',
    'other',
  ]),
  status: z
    .enum(['open', 'in_progress', 'hearing_scheduled', 'judgment_pending', 'closed', 'cancelled'])
    .optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  client: z.string().min(1),
  assignedLawyer: z.string().optional(),
  assignedStaff: z.array(z.string()).optional(),
  courtName: z.string().optional(),
  courtLocation: z.string().optional(),
  judgeName: z.string().optional(),
  filingDate: z.string().datetime().optional(),
  nextHearingDate: z.string().datetime().optional(),
  opposingParty: z.string().optional(),
  opposingLawyer: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

exports.updateCaseSchema = exports.createCaseSchema.partial();

exports.listCasesSchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().optional(),
  status: z.string().optional(),
  caseType: z.string().optional(),
  priority: z.string().optional(),
  lawyer: z.string().optional(),
  client: z.string().optional(),
});
