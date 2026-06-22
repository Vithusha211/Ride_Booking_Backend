import { Router, Request, Response } from 'express';
import { VehicleType } from '../models/VehicleType';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  const vehicles = await VehicleType.find().sort({ basePrice: 1 });
  res.json(
    vehicles.map((v) => ({
      id: v.slug,
      name: v.name,
      icon: v.icon,
      description: v.description,
      eta: v.eta,
      price: v.basePrice,
      capacity: v.capacity,
    }))
  );
});

export default router;
