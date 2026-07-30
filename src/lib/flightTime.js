export function calculateFlightTime(distanceKm, speedKmh) {
  if (speedKmh <= 0) {
    throw new Error("Speed must be greater than zero.");
  }

  return distanceKm / speedKmh;
}

/**
 * Convert decimal hours into human-readable flight time.
 *
 * Examples:
 * 0.75 -> 45 minutes
 * 1.5  -> 1 hour 30 minutes
 * 2.1  -> 2 hours 6 minutes
 */
export function formatFlightTime(hours) {
  const totalMinutes = Math.round(hours * 60);

  const calculatedHours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  // Less than 1 hour
  if (calculatedHours === 0) {
    return `${minutes} minutes`;
  }

  // Exact hours
  if (minutes === 0) {
    if (calculatedHours === 1) {
      return "1 hour";
    }

    return `${calculatedHours} hours`;
  }

  // One hour + minutes
  if (calculatedHours === 1) {
    return `1 hour ${minutes} minutes`;
  }

  // Multiple hours + minutes
  return `${calculatedHours} hours ${minutes} minutes`;
}
