import { Router } from 'express';
import authRoutes from './auth';
import userRoutes from './users';
import vehicleRoutes from './vehicles';
import placeRoutes from './places';
import rideRoutes from './rides';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'RideGo API' });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/places', placeRoutes);
router.use('/rides', rideRoutes);

export default router;
