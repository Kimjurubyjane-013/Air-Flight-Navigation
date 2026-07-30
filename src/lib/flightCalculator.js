import { formatFlightTime } from "./flightTime";

const EARTH_RADIUS = 6371.0;

const toRadians = (degrees) => (degrees * Math.PI) / 180;
const toDegrees = (radians) => (radians * 180) / Math.PI;

/**
 * Calculate great-circle distance between two airports.
 */
export function haversineDistance(latitude1, longitude1, latitude2, longitude2) {
  const lat1 = toRadians(latitude1);
  const lon1 = toRadians(longitude1);

  const lat2 = toRadians(latitude2);
  const lon2 = toRadians(longitude2);

  const deltaLat = lat2 - lat1;
  const deltaLon = lon2 - lon1;

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS * c;
}

const magnitude = (v) => Math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2);
const magnitude2D = (v) => Math.sqrt(v[0] ** 2 + v[1] ** 2);

/**
 * Calculate flight navigation information using space vectors.
 *
 * climbRate:
 *   Vertical speed component in km/h.
 *   Positive = climbing, negative = descending, 0 = level flight.
 *   This is what gives the aircraft velocity vector a real Z
 *   (vertical) component.
 */
export function calculateFlight(
  departure,
  destination,
  aircraftSpeed,
  windSpeed,
  windDirection,
  climbRate = 0.0
) {
  // Airport Coordinates
  const lat1 = departure.latitude;
  const lon1 = departure.longitude;

  const lat2 = destination.latitude;
  const lon2 = destination.longitude;

  // Flight Distance
  const distance = haversineDistance(lat1, lon1, lat2, lon2);

  // Calculate Flight Bearing
  const deltaLon = toRadians(lon2 - lon1);

  const lat1Rad = toRadians(lat1);
  const lat2Rad = toRadians(lat2);

  const x = Math.sin(deltaLon) * Math.cos(lat2Rad);

  const y =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(deltaLon);

  let bearing = toDegrees(Math.atan2(x, y));
  bearing = (bearing + 360) % 360;

  // Aircraft Velocity Vector
  const bearingRad = toRadians(bearing);

  const aircraftVelocity = [
    aircraftSpeed * Math.sin(bearingRad),
    aircraftSpeed * Math.cos(bearingRad),
    climbRate,
  ];

  // Wind Direction
  //
  // User enters the direction the wind is COMING FROM.
  //
  // Example:
  // 180deg = Wind comes FROM South = Wind moves TOWARD North
  //
  // Therefore: Wind Toward = Wind From + 180deg
  const windTowardDirection = (windDirection + 180) % 360;

  // Wind Velocity Vector
  const windRad = toRadians(windTowardDirection);

  const windVelocity = [
    windSpeed * Math.sin(windRad),
    windSpeed * Math.cos(windRad),
    0.0,
  ];

  // Ground Velocity Vector
  const groundVelocity = [
    aircraftVelocity[0] + windVelocity[0],
    aircraftVelocity[1] + windVelocity[1],
    aircraftVelocity[2] + windVelocity[2],
  ];

  // Ground Speed (full 3D magnitude - this is what gets displayed
  // and is consistent with the Vg = Va + Vw vector sum)
  const groundSpeed = magnitude(groundVelocity);

  // Horizontal Ground Speed (X, Y only - used for flight time,
  // since the haversine distance is a horizontal great-circle
  // distance and climbing/descending shouldn't make the trip
  // look artificially faster or slower)
  const horizontalGroundSpeed = magnitude2D(groundVelocity);

  if (horizontalGroundSpeed <= 0) {
    throw new Error("Horizontal ground speed must be greater than zero.");
  }

  // Flight Time
  const flightTime = distance / horizontalGroundSpeed;

  // Format Flight Time
  const formattedFlightTime = formatFlightTime(flightTime);

  return {
    distance,
    bearing,
    flightTime,
    formattedFlightTime,
    windTowardDirection,
    aircraftVelocity,
    windVelocity,
    groundVelocity,
    groundSpeed,
    horizontalGroundSpeed,
    climbRate,
  };
}
