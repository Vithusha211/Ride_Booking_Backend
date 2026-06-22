import { Router, Request, Response } from 'express';
import { Ride } from '../models/Ride';
import { VehicleType } from '../models/VehicleType';
import { Driver } from '../models/Driver';
import { authMiddleware } from '../middleware/auth';
import { formatRide, startRideSimulation, stopRideSimulation } from '../utils/rideSimulator';

const router = Router();

router.use(authMiddleware);

router.post('/estimate', async (req: Request, res: Response) => {
  const { vehicleTypeId } = req.body;
  if (!vehicleTypeId) {
    res.status(400).json({ error: 'vehicleTypeId is required' });
    return;
  }

  const vehicle = await VehicleType.findOne({ slug: vehicleTypeId });
  if (!vehicle) {
    res.status(404).json({ error: 'Vehicle type not found' });
    return;
  }

  const fare = vehicle.basePrice;
  res.json({
    fare,
    breakdown: {
      baseFare: Math.round(fare * 0.7),
      distanceCharge: Math.round(fare * 0.2),
      serviceFee: Math.round(fare * 0.1),
      total: fare,
    },
    eta: vehicle.eta,
  });
});

router.post('/', async (req: Request, res: Response) => {
  const { pickup, dropoff, vehicleTypeId, paymentMethod = 'cash' } = req.body;

  if (!pickup || !dropoff || !vehicleTypeId) {
    res.status(400).json({ error: 'pickup, dropoff, and vehicleTypeId are required' });
    return;
  }

  const vehicle = await VehicleType.findOne({ slug: vehicleTypeId });
  if (!vehicle) {
    res.status(404).json({ error: 'Vehicle type not found' });
    return;
  }

  const ride = await Ride.create({
    userId: req.user!.userId,
    pickup,
    dropoff,
    vehicleTypeId: vehicle._id,
    vehicleName: vehicle.name,
    paymentMethod,
    fare: vehicle.basePrice,
    status: 'finding_driver',
  });

  await startRideSimulation(ride);

  res.status(201).json(formatRide(ride));
});

router.get('/', async (req: Request, res: Response) => {
  const rides = await Ride.find({
    userId: req.user!.userId,
    status: { $in: ['completed', 'cancelled'] },
  })
    .sort({ createdAt: -1 })
    .limit(50);

  res.json(rides.map((r) => formatRide(r)));
});

router.get('/active', async (req: Request, res: Response) => {
  const ride = await Ride.findOne({
    userId: req.user!.userId,
    status: { $in: ['finding_driver', 'driver_assigned', 'on_trip'] },
  }).sort({ createdAt: -1 });

  if (!ride) {
    res.json(null);
    return;
  }

  let driver;
  if (ride.driverId) {
    const d = await Driver.findById(ride.driverId);
    if (d) {
      driver = {
        id: d._id.toString(),
        name: d.name,
        rating: d.rating,
        trips: d.trips,
        vehicleType: d.vehicleType,
        plateNumber: d.plateNumber,
        phone: d.phone,
        avatar: d.avatar,
      };
    }
  }

  res.json(formatRide(ride, driver));
});

router.get('/:id', async (req: Request, res: Response) => {
  const ride = await Ride.findOne({ _id: req.params.id, userId: req.user!.userId });
  if (!ride) {
    res.status(404).json({ error: 'Ride not found' });
    return;
  }

  let driver;
  if (ride.driverId) {
    const d = await Driver.findById(ride.driverId);
    if (d) {
      driver = {
        id: d._id.toString(),
        name: d.name,
        rating: d.rating,
        trips: d.trips,
        vehicleType: d.vehicleType,
        plateNumber: d.plateNumber,
        phone: d.phone,
        avatar: d.avatar,
      };
    }
  }

  res.json(formatRide(ride, driver));
});

router.post('/:id/rate', async (req: Request, res: Response) => {
  const { rating } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    res.status(400).json({ error: 'Rating must be between 1 and 5' });
    return;
  }

  const ride = await Ride.findOneAndUpdate(
    { _id: req.params.id, userId: req.user!.userId, status: 'completed' },
    { rating },
    { new: true }
  );

  if (!ride) {
    res.status(404).json({ error: 'Completed ride not found' });
    return;
  }

  res.json(formatRide(ride));
});

router.patch('/:id/cancel', async (req: Request, res: Response) => {
  const ride = await Ride.findOne({
    _id: req.params.id,
    userId: req.user!.userId,
    status: { $in: ['finding_driver', 'driver_assigned'] },
  });

  if (!ride) {
    res.status(404).json({ error: 'Ride not found or cannot be cancelled' });
    return;
  }

  stopRideSimulation(ride._id.toString());
  ride.status = 'cancelled';
  await ride.save();

  res.json(formatRide(ride));
});

export default router;
