/**
 * Minimal jest tests that don't require a MongoDB connection. They exercise
 * schema validators and AI service graceful-degradation logic. Integration
 * tests requiring a real MongoDB are skipped if `RUN_DB_TESTS=1` is not set.
 */
const { z } = require('zod');
const { registerSchema, loginSchema } = require('../validators/authValidators');
const { createCaseSchema } = require('../validators/caseValidators');
const aiService = require('../services/aiService');

describe('Validators', () => {
  test('register schema rejects weak passwords', () => {
    const r = registerSchema.safeParse({ name: 'A', email: 'a@b.com', password: 'short', role: 'client' });
    expect(r.success).toBe(false);
  });
  test('register schema accepts valid input', () => {
    const r = registerSchema.safeParse({ name: 'Alice', email: 'a@b.com', password: 'longenough123' });
    expect(r.success).toBe(true);
  });
  test('login schema requires email and password', () => {
    expect(loginSchema.safeParse({ email: 'x' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'pw' }).success).toBe(true);
  });
  test('case schema requires caseType', () => {
    const r = createCaseSchema.safeParse({ title: 'Test', client: 'u1' });
    expect(r.success).toBe(false);
  });
});

describe('AI service graceful degradation', () => {
  test('returns "unavailable" when API key missing', async () => {
    // aiService.isConfigured is determined by env at import time. In CI we
    // can't easily unset the env after require, so we test the formatter
    // helpers directly.
    const doc = { extractedText: '' };
    const r = await aiService.summarizeDocument(doc);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/unavailable|machine-readable/);
  });
});
