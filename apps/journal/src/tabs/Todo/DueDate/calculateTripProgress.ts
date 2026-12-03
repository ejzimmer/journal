import { getDaysSince, isAfterToday, isBeforeToday } from 'shared/dates';

export function calculateTripProgress(startDate: string, endDate: string) {
  if (isAfterToday(startDate) || isBeforeToday(endDate)) {
    return undefined;
  }

  const length = Temporal.PlainDate.from(startDate).until(endDate).days + 1;
  return (getDaysSince(startDate) + 1) / length;
}
