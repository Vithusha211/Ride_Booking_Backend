import mongoose, { Document, Schema } from 'mongoose';

export interface IVehicleType extends Document {
  slug: string;
  name: string;
  icon: string;
  description: string;
  eta: string;
  basePrice: number;
  capacity: number;
}

const vehicleTypeSchema = new Schema<IVehicleType>({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  icon: { type: String, required: true },
  description: { type: String, required: true },
  eta: { type: String, required: true },
  basePrice: { type: Number, required: true },
  capacity: { type: Number, required: true },
});

export const VehicleType = mongoose.model<IVehicleType>('VehicleType', vehicleTypeSchema);
