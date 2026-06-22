import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db';
import { env } from './config/env';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';
import { seedDatabase } from './utils/seed';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api', routes);
app.use(errorHandler);

async function start() {
  await connectDB();
  await seedDatabase();

  app.listen(env.port, () => {
    console.log(`RideGo API running on http://localhost:${env.port}`);
    if (!env.googleMapsApiKey) {
      console.warn('GOOGLE_MAPS_API_KEY is not set. Add it to backend/.env to enable live place search.');
    }
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
