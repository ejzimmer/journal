import { getDaysUntil } from 'shared/dates';

export function getPlannedDateUrgency(date: string) {
  const daysUntil = getDaysUntil(date);

  if (daysUntil <= 7) {
    return 'very-soon';
  }
  if (daysUntil <= 21) {
    return 'soon';
  }
  return 'later';
}
