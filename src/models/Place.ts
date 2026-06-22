import mongoose, { Document, Schema } from 'mongoose';

export interface IPlace extends Document {
  name: string;
  address: string;
  latitude?: number;
  longitude?: number;
}

const placeSchema = new Schema<IPlace>({
  name: { type: String, required: true },
  address: { type: String, required: true },
  latitude: { type: Number },
  longitude: { type: Number },
});

placeSchema.index({ name: 'text', address: 'text' });

export const Place = mongoose.model<IPlace>('Place', placeSchema);
