const mongoose = require('mongoose');
const env = require('./env');

const connectDB = async () => {
  if (!env.mongoUri) {
    // eslint-disable-next-line no-console
    console.warn('⚠️  MONGODB_URI is not set. The API will boot but DB calls will fail.');
    return null;
  }
  try {
    const conn = await mongoose.connect(env.mongoUri, {
      autoIndex: env.nodeEnv !== 'production',
      serverSelectionTimeoutMS: 3000,
    });
    // eslint-disable-next-line no-console
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('❌ MongoDB connection error:', err.message);
    if (env.nodeEnv === 'production') {
      throw err;
    }
    // In development, allow boot without DB so the dev can at least hit /api/health.
    return null;
  }
};

module.exports = connectDB;
