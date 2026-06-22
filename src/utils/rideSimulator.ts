import { IRide } from '../models/Ride';
import { Ride } from '../models/Ride';
import { Driver } from '../models/Driver';
import { User } from '../models/User';

const activeSimulations = new Map<string, NodeJS.Timeout[]>();

export function stopRideSimulation(rideId: string): void {
  const timers = activeSimulations.get(rideId);
  if (timers) {
    timers.forEach(clearTimeout);
    activeSimulations.delete(rideId);
  }
}

export async function startRideSimulation(ride: IRide): Promise<void> {
  const rideId = ride._id.toString();
  stopRideSimulation(rideId);

  const timers: NodeJS.Timeout[] = [];

  const assignTimer = setTimeout(async () => {
    const driver = await Driver.findOne({ isAvailable: true });
    if (!driver) return;

    await Ride.findByIdAndUpdate(rideId, {
      status: 'driver_assigned',
      driverId: driver._id,
      driverEta: 4,
    });

    let eta = 4;
    const etaInterval = setInterval(async () => {
      eta -= 1;
      if (eta <= 0) {
        clearInterval(etaInterval);
        await Ride.findByIdAndUpdate(rideId, { status: 'on_trip', driverEta: 0, tripProgress: 0 });

        let progress = 0;
        const tripInterval = setInterval(async () => {
          progress += 10;
          await Ride.findByIdAndUpdate(rideId, { tripProgress: progress });
          if (progress >= 100) {
            clearInterval(tripInterval);
            await Ride.findByIdAndUpdate(rideId, { status: 'completed' });
            await User.findByIdAndUpdate(ride.userId, { $inc: { totalRides: 1 } });
            stopRideSimulation(rideId);
          }
        }, 1500);
        timers.push(tripInterval as unknown as NodeJS.Timeout);
      } else {
        await Ride.findByIdAndUpdate(rideId, { driverEta: eta });
      }
    }, 2000);
    timers.push(etaInterval as unknown as NodeJS.Timeout);
  }, 3000);

  timers.push(assignTimer);
  activeSimulations.set(rideId, timers);
}

export function formatRide(ride: IRide, driver?: {
  id: string;
  name: string;
  rating: number;
  trips: number;
  vehicleType: string;
  plateNumber: string;
  phone: string;
  avatar: string;
}) {
  return {
    id: ride._id.toString(),
    date: ride.createdAt.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    pickup: ride.pickup,
    dropoff: ride.dropoff,
    vehicle: ride.vehicleName,
    fare: ride.fare,
    status: ride.status,
    paymentMethod: ride.paymentMethod,
    driverEta: ride.driverEta,
    tripProgress: ride.tripProgress,
    rating: ride.rating,
    driver,
  };
}
