import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: parseInt(process.env.PORT || '3000', 10),
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ridego',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
  nodeEnv: process.env.NODE_ENV || 'development',
  isDev: (process.env.NODE_ENV || 'development') !== 'production',
};
