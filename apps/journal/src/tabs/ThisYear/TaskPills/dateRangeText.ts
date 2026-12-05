export type DateRange = {
  dueDate: string;
  endDate: string;
};

const DATE_PATTERN = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{2}|\d{4}))?$/;
const RANGE_SEPARATOR = /\s*[-–]\s*/;

function createPlainDate(year: number, month: number, day: number) {
  try {
    return Temporal.PlainDate.from(
      { year, month, day },
      { overflow: 'reject' },
    );
  } catch {
    return undefined;
  }
}

type YearlessDateResolver = (
  month: number,
  day: number,
) => Temporal.PlainDate | undefined;

const getCandidateDates = (
  years: number[],
  month: number,
  day: number,
): Temporal.PlainDate[] =>
  years
    .map((year) => createPlainDate(year, month, day))
    .filter((date) => date !== undefined);

const findDateClosestTo =
  (target: Temporal.PlainDate): YearlessDateResolver =>
  (month, day) =>
    getCandidateDates(
      [target.year - 1, target.year, target.year + 1],
      month,
      day,
    ).sort(
      (a, b) =>
        Math.abs(a.since(target).total('days')) -
        Math.abs(b.since(target).total('days')),
    )[0];

const findFirstDateOnOrAfter =
  (start: Temporal.PlainDate): YearlessDateResolver =>
  (month, day) =>
    getCandidateDates(
      [0, 1, 2, 3, 4].map((offset) => start.year + offset),
      month,
      day,
    ).find((date) => Temporal.PlainDate.compare(date, start) >= 0);

function parseDate(text: string, resolveYearlessDate: YearlessDateResolver) {
  const match = DATE_PATTERN.exec(text);
  if (!match) {
    return undefined;
  }
  const [, dayText, monthText, yearText] = match;
  const day = Number(dayText);
  const month = Number(monthText);

  if (!yearText) {
    return resolveYearlessDate(month, day);
  }
  const year = Number(yearText.length === 2 ? `20${yearText}` : yearText);
  return createPlainDate(year, month, day);
}

export function parseDateRange(
  text: string,
  today: string,
): DateRange | undefined {
  const parts = text.trim().split(RANGE_SEPARATOR);
  if (parts.length > 2) {
    return undefined;
  }

  const [startText, endText] = parts;
  const start = parseDate(
    startText,
    findDateClosestTo(Temporal.PlainDate.from(today)),
  );
  if (!start) {
    return undefined;
  }
  if (endText === undefined) {
    return { dueDate: start.toString(), endDate: '' };
  }

  const end = parseDate(endText, findFirstDateOnOrAfter(start));
  if (!end || Temporal.PlainDate.compare(end, start) < 0) {
    return undefined;
  }
  return { dueDate: start.toString(), endDate: end.toString() };
}

const dayAndMonthFormatter = new Intl.DateTimeFormat('en-AU', {
  day: '2-digit',
  month: '2-digit',
});
const dayMonthAndYearFormatter = new Intl.DateTimeFormat('en-AU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const formatDayAndMonth = (date: Temporal.PlainDate) =>
  dayAndMonthFormatter.format(date);

const formatDayMonthAndYear = (date: Temporal.PlainDate) =>
  dayMonthAndYearFormatter.format(date);

const canDropYear = (
  date: Temporal.PlainDate,
  resolveYearlessDate: YearlessDateResolver,
) =>
  parseDate(formatDayAndMonth(date), resolveYearlessDate)?.equals(date) ??
  false;

export function formatDateRange(
  { dueDate, endDate }: DateRange,
  today: string,
) {
  if (dueDate === '') {
    return '';
  }
  const start = Temporal.PlainDate.from(dueDate);
  const isStartYearless = canDropYear(
    start,
    findDateClosestTo(Temporal.PlainDate.from(today)),
  );
  if (endDate === '') {
    return isStartYearless
      ? formatDayAndMonth(start)
      : formatDayMonthAndYear(start);
  }

  const end = Temporal.PlainDate.from(endDate);
  const formatRangeDate =
    isStartYearless && canDropYear(end, findFirstDateOnOrAfter(start))
      ? formatDayAndMonth
      : formatDayMonthAndYear;
  return `${formatRangeDate(start)} - ${formatRangeDate(end)}`;
}
