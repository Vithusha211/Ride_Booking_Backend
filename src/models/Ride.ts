import mongoose, { Document, Schema, Types } from 'mongoose';

export type RideStatus =
  | 'finding_driver'
  | 'driver_assigned'
  | 'on_trip'
  | 'completed'
  | 'cancelled';

export interface IRide extends Document {
  userId: Types.ObjectId;
  pickup: string;
  dropoff: string;
  vehicleTypeId: Types.ObjectId;
  vehicleName: string;
  paymentMethod: 'cash' | 'card';
  fare: number;
  status: RideStatus;
  driverId?: Types.ObjectId;
  driverEta: number;
  tripProgress: number;
  rating?: number;
  createdAt: Date;
  updatedAt: Date;
}

const rideSchema = new Schema<IRide>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    pickup: { type: String, required: true },
    dropoff: { type: String, required: true },
    vehicleTypeId: { type: Schema.Types.ObjectId, ref: 'VehicleType', required: true },
    vehicleName: { type: String, required: true },
    paymentMethod: { type: String, enum: ['cash', 'card'], default: 'cash' },
    fare: { type: Number, required: true },
    status: {
      type: String,
      enum: ['finding_driver', 'driver_assigned', 'on_trip', 'completed', 'cancelled'],
      default: 'finding_driver',
    },
    driverId: { type: Schema.Types.ObjectId, ref: 'Driver' },
    driverEta: { type: Number, default: 4 },
    tripProgress: { type: Number, default: 0 },
    rating: { type: Number, min: 1, max: 5 },
  },
  { timestamps: true }
);

export const Ride = mongoose.model<IRide>('Ride', rideSchema);
