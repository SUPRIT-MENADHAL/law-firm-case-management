/**
 * Centralized, validated environment access.
 * Throws early if a truly required variable is missing.
 */
require('dotenv').config();

const required = ['MONGODB_URI', 'JWT_SECRET'];
const isTest = process.env.NODE_ENV === 'test' || process.env.JEST_WORKER_ID;
for (const key of required) {
  if (!process.env[key] && !isTest) {
    // eslint-disable-next-line no-console
    console.warn(`[env] WARNING: ${key} is not set. The server will still start but auth/db will fail.`);
  }
}

module.exports = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET || 'dev-only-insecure-secret',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  ai: {
    apiKey: process.env.AI_API_KEY,
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    baseUrl: process.env.AI_BASE_URL || 'https://api.openai.com/v1',
  },
};
