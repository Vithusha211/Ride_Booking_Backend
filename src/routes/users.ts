import { Router, Request, Response } from 'express';
import { User } from '../models/User';
import { Ride } from '../models/Ride';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/me', authMiddleware, async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json({
    id: user._id.toString(),
    phone: user.phone,
    name: user.name,
    totalRides: user.totalRides,
    rating: user.rating,
    promoCount: user.promoCount,
  });
});

router.patch('/me', authMiddleware, async (req: Request, res: Response) => {
  const { name } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user!.userId,
    { ...(name && { name }) },
    { new: true }
  );

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json({
    id: user._id.toString(),
    phone: user.phone,
    name: user.name,
    totalRides: user.totalRides,
    rating: user.rating,
    promoCount: user.promoCount,
  });
});

router.get('/me/stats', authMiddleware, async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const completedRides = await Ride.countDocuments({
    userId: req.user!.userId,
    status: 'completed',
  });

  res.json({
    totalRides: completedRides,
    rating: user.rating,
    promoCount: user.promoCount,
  });
});

export default router;
