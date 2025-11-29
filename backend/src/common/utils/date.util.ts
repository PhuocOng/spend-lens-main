export function convertExpirationTimeToSeconds(expirationTime: string): number {
  const timeUnit = expirationTime.slice(-1);
  const timeValue = parseInt(expirationTime.slice(0, -1), 10);

  switch (timeUnit) {
    case 's':
      return timeValue;
    case 'm':
      return timeValue * 60;
    case 'h':
      return timeValue * 60 * 60;
    case 'd':
      return timeValue * 24 * 60 * 60;
    default:
      throw new Error(`Invalid expiration time format: ${expirationTime}`);
  }
}
