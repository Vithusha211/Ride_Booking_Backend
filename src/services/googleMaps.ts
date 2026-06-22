import { env } from '../config/env';

type AutocompleteSuggestion = {
  placePrediction?: {
    placeId?: string;
    text?: { text?: string };
    structuredFormat?: {
      mainText?: { text?: string };
      secondaryText?: { text?: string };
    };
  };
};

type PlaceDetails = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: {
    latitude?: number;
    longitude?: number;
  };
};

function decodePolyline(encoded: string): Array<{ latitude: number; longitude: number }> {
  let index = 0;
  let lat = 0;
  let lng = 0;
  const points: Array<{ latitude: number; longitude: number }> = [];

  while (index < encoded.length) {
    let b: number;
    let shift = 0;
    let result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const deltaLat = (result & 1) ? ~(result >> 1) : result >> 1;
    lat += deltaLat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const deltaLng = (result & 1) ? ~(result >> 1) : result >> 1;
    lng += deltaLng;

    points.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
  }

  return points;
}

async function googlePost<T>(url: string, body: object, fieldMask: string): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': env.googleMapsApiKey,
      'X-Goog-FieldMask': fieldMask,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (data as { error?: { message?: string } }).error?.message || res.statusText;
    throw new Error(message);
  }
  return data as T;
}

async function googleGet<T>(url: string, fieldMask: string): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'X-Goog-Api-Key': env.googleMapsApiKey,
      'X-Goog-FieldMask': fieldMask,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (data as { error?: { message?: string } }).error?.message || res.statusText;
    throw new Error(message);
  }
  return data as T;
}

export async function searchGooglePlaces(query: string) {
  if (!env.googleMapsApiKey) {
    console.warn('GOOGLE_MAPS_API_KEY is missing. Place search will not use Google Maps.');
    return [];
  }

  try {
    const autocomplete = await googlePost<{ suggestions?: AutocompleteSuggestion[] }>(
      'https://places.googleapis.com/v1/places:autocomplete',
      {
        input: query,
        includedRegionCodes: ['lk'],
      },
      'suggestions.placePrediction.placeId,suggestions.placePrediction.text.text,suggestions.placePrediction.structuredFormat.mainText.text,suggestions.placePrediction.structuredFormat.secondaryText.text'
    );

    const predictions = (autocomplete.suggestions || [])
      .map((s) => s.placePrediction)
      .filter((p): p is NonNullable<typeof p> => Boolean(p?.placeId))
      .slice(0, 8);

    const places = await Promise.all(
      predictions.map(async (prediction) => {
        const details = await googleGet<PlaceDetails>(
          `https://places.googleapis.com/v1/places/${prediction.placeId}`,
          'id,displayName,formattedAddress,location'
        );

        const name =
          prediction.structuredFormat?.mainText?.text ||
          details.displayName?.text ||
          prediction.text?.text ||
          'Selected location';
        const address =
          prediction.structuredFormat?.secondaryText?.text ||
          details.formattedAddress ||
          prediction.text?.text ||
          '';

        return {
          id: prediction.placeId!,
          name,
          address,
          latitude: details.location?.latitude,
          longitude: details.location?.longitude,
        };
      })
    );

    return places.filter((p) => typeof p.latitude === 'number' && typeof p.longitude === 'number');
  } catch (error) {
    console.error(
      'Google Places autocomplete error:',
      error instanceof Error ? error.message : error
    );
    return [];
  }
}

export async function getGoogleDirections(
  originLat: number,
  originLng: number,
  destinationLat: number,
  destinationLng: number
) {
  if (!env.googleMapsApiKey) {
    return [];
  }

  try {
    const directions = await googlePost<{
      routes?: Array<{ polyline?: { encodedPolyline?: string } }>;
    }>(
      'https://routes.googleapis.com/directions/v2:computeRoutes',
      {
        origin: {
          location: { latLng: { latitude: originLat, longitude: originLng } },
        },
        destination: {
          location: { latLng: { latitude: destinationLat, longitude: destinationLng } },
        },
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_UNAWARE',
      },
      'routes.polyline.encodedPolyline'
    );

    const encoded = directions.routes?.[0]?.polyline?.encodedPolyline;
    if (!encoded) {
      return [];
    }

    return decodePolyline(encoded);
  } catch (error) {
    console.error(
      'Google Routes API error:',
      error instanceof Error ? error.message : error
    );
    return [];
  }
}
