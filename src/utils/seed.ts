import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { VehicleType } from '../models/VehicleType';
import { Driver } from '../models/Driver';
import { Place } from '../models/Place';

const vehicleTypes = [
  { slug: 'bike', name: 'Bike', icon: 'bicycle', description: 'Quick & affordable', eta: '2 min', basePrice: 180, capacity: 1 },
  { slug: 'tuk', name: 'Tuk', icon: 'car-sport', description: 'Sri Lankan classic', eta: '3 min', basePrice: 320, capacity: 3 },
  { slug: 'nano', name: 'Nano', icon: 'car', description: 'Compact & cheap', eta: '4 min', basePrice: 450, capacity: 4 },
  { slug: 'mini', name: 'Mini', icon: 'car', description: 'Comfortable ride', eta: '5 min', basePrice: 620, capacity: 4 },
  { slug: 'sedan', name: 'Sedan', icon: 'car-sport', description: 'Premium comfort', eta: '7 min', basePrice: 890, capacity: 4 },
  { slug: 'van', name: 'Van', icon: 'bus', description: 'Group travel', eta: '10 min', basePrice: 1200, capacity: 7 },
];

const drivers = [
  { name: 'Kamal Perera', rating: 4.9, trips: 2847, vehicleType: 'Tuk', plateNumber: 'CAB-4521', phone: '+94 77 123 4567', avatar: 'KP', isAvailable: true },
  { name: 'Nimal Silva', rating: 4.8, trips: 1923, vehicleType: 'Mini', plateNumber: 'CAB-7832', phone: '+94 77 234 5678', avatar: 'NS', isAvailable: true },
  { name: 'Sunil Fernando', rating: 4.7, trips: 3102, vehicleType: 'Sedan', plateNumber: 'CAB-1290', phone: '+94 77 345 6789', avatar: 'SF', isAvailable: true },
];

const places = [
  { name: 'Colombo Fort Railway Station', address: 'Fort, Colombo 01', latitude: 6.9344, longitude: 79.8428 },
  { name: 'Galle Face Green', address: 'Galle Road, Colombo 03', latitude: 6.9271, longitude: 79.8453 },
  { name: 'Bandaranaike International Airport', address: 'Katunayake', latitude: 7.1808, longitude: 79.8841 },
  { name: 'Liberty Plaza', address: 'Colombo 03', latitude: 6.9105, longitude: 79.8547 },
  { name: 'One Galle Face Mall', address: 'Colombo 02', latitude: 6.9275, longitude: 79.8450 },
  { name: 'Nelum Pokuna Theatre', address: 'Colombo 07', latitude: 6.9147, longitude: 79.8633 },
];

export async function seedDatabase(): Promise<void> {
  const vehicleCount = await VehicleType.countDocuments();
  if (vehicleCount === 0) {
    await VehicleType.insertMany(vehicleTypes);
    console.log('Seeded vehicle types');
  }

  const driverCount = await Driver.countDocuments();
  if (driverCount === 0) {
    await Driver.insertMany(drivers);
    console.log('Seeded drivers');
  }

  const placeCount = await Place.countDocuments();
  if (placeCount === 0) {
    await Place.insertMany(places);
    console.log('Seeded places');
  }
}

if (require.main === module) {
  connectDB()
    .then(seedDatabase)
    .then(() => {
      console.log('Database seeded successfully');
      return mongoose.disconnect();
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
