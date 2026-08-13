const { z } = require('zod');

exports.createUserSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.enum(['admin', 'lawyer', 'staff', 'client']),
  phone: z.string().trim().min(6).max(30).optional(),
  isActive: z.boolean().optional(),
});

exports.updateUserSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  email: z.string().email().optional(),
  phone: z.string().trim().min(6).max(30).optional(),
  profileImage: z.string().optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8).max(128).optional(),
});

exports.createLawyerSchema = z.object({
  user: z.object({
    name: z.string().min(2).max(80),
    email: z.string().email(),
    password: z.string().min(8).max(128),
    phone: z.string().optional(),
  }),
  barRegistrationNumber: z.string().min(3),
  specialization: z.array(z.string()).optional(),
  experience: z.number().int().min(0).optional(),
  officeLocation: z.string().optional(),
  bio: z.string().max(1500).optional(),
});

exports.createClientSchema = z.object({
  user: z.object({
    name: z.string().min(2).max(80),
    email: z.string().email(),
    password: z.string().min(8).max(128),
    phone: z.string().optional(),
  }),
  address: z.string().optional(),
  dateOfBirth: z.string().datetime().optional(),
  emergencyContact: z.string().optional(),
  occupation: z.string().optional(),
  notes: z.string().max(2000).optional(),
});
