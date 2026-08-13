const { z } = require('zod');

exports.registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.enum(['admin', 'lawyer', 'staff', 'client']).optional(),
  phone: z.string().trim().min(6).max(30).optional(),
});

exports.loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

exports.changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

exports.updateProfileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().trim().min(6).max(30).optional(),
  profileImage: z.string().url().optional(),
});
