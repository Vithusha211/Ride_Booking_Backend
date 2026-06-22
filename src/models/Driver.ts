import mongoose, { Document, Schema } from 'mongoose';

export interface IDriver extends Document {
  name: string;
  rating: number;
  trips: number;
  vehicleType: string;
  plateNumber: string;
  phone: string;
  avatar: string;
  isAvailable: boolean;
}

const driverSchema = new Schema<IDriver>({
  name: { type: String, required: true },
  rating: { type: Number, required: true },
  trips: { type: Number, required: true },
  vehicleType: { type: String, required: true },
  plateNumber: { type: String, required: true },
  phone: { type: String, required: true },
  avatar: { type: String, required: true },
  isAvailable: { type: Boolean, default: true },
});

export const Driver = mongoose.model<IDriver>('Driver', driverSchema);
