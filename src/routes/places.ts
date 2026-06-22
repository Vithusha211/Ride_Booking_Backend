import { Router, Request, Response } from 'express';
import { Place } from '../models/Place';
import { getGoogleDirections, searchGooglePlaces } from '../services/googleMaps';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const { q } = req.query;

  if (q && typeof q === 'string' && q.trim()) {
    try {
      const googlePlaces = await searchGooglePlaces(q.trim());
      if (googlePlaces.length > 0) {
        return res.json(googlePlaces);
      }
    } catch {
      // Fall back to local places when Google request fails.
    }
  }

  let places;
  if (q && typeof q === 'string' && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    places = await Place.find({ $or: [{ name: regex }, { address: regex }] }).limit(20);
  } else {
    places = await Place.find().limit(20);
  }

  res.json(
    places.map((p) => ({
      id: p._id.toString(),
      name: p.name,
      address: p.address,
      latitude: p.latitude,
      longitude: p.longitude,
    }))
  );
});

router.get('/directions', async (req: Request, res: Response) => {
  const originLat = Number(req.query.originLat);
  const originLng = Number(req.query.originLng);
  const destinationLat = Number(req.query.destinationLat);
  const destinationLng = Number(req.query.destinationLng);

  if (
    Number.isNaN(originLat) ||
    Number.isNaN(originLng) ||
    Number.isNaN(destinationLat) ||
    Number.isNaN(destinationLng)
  ) {
    return res.status(400).json({ error: 'Invalid direction coordinates' });
  }

  try {
    const points = await getGoogleDirections(originLat, originLng, destinationLat, destinationLng);
    return res.json({ points });
  } catch {
    return res.status(502).json({ error: 'Failed to fetch directions from Google Maps' });
  }
});

export default router;
