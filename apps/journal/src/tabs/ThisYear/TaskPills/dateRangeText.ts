export type DateRange = {
  dueDate: string;
  endDate: string;
};

const DATE_PATTERN = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{2}|\d{4}))?$/;
const RANGE_SEPARATOR = /\s*[-–]\s*/;

const padTwoDigits = (value: number) => value.toString().padStart(2, '0');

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

function parseDate(text: string, notBefore: Temporal.PlainDate) {
  const match = DATE_PATTERN.exec(text);
  if (!match) {
    return undefined;
  }
  const [, dayText, monthText, yearText] = match;
  const day = Number(dayText);
  const month = Number(monthText);

  if (yearText) {
    const year = Number(yearText.length === 2 ? `20${yearText}` : yearText);
    return createPlainDate(year, month, day);
  }

  const thisYearsDate = createPlainDate(notBefore.year, month, day);
  if (!thisYearsDate) {
    return createPlainDate(notBefore.year + 1, month, day);
  }
  return Temporal.PlainDate.compare(thisYearsDate, notBefore) < 0
    ? createPlainDate(notBefore.year + 1, month, day)
    : thisYearsDate;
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
  const start = parseDate(startText, Temporal.PlainDate.from(today));
  if (!start) {
    return undefined;
  }
  if (endText === undefined) {
    return { dueDate: start.toString(), endDate: '' };
  }

  const end = parseDate(endText, start);
  if (!end || Temporal.PlainDate.compare(end, start) < 0) {
    return undefined;
  }
  return { dueDate: start.toString(), endDate: end.toString() };
}

function formatDate(date: string, notBefore: string) {
  const plainDate = Temporal.PlainDate.from(date);
  const dayAndMonth = `${padTwoDigits(plainDate.day)}/${padTwoDigits(plainDate.month)}`;

  return parseDate(dayAndMonth, Temporal.PlainDate.from(notBefore))?.equals(
    plainDate,
  )
    ? dayAndMonth
    : `${dayAndMonth}/${plainDate.year}`;
}

export function formatDateRange(
  { dueDate, endDate }: DateRange,
  today: string,
) {
  if (dueDate === '') {
    return '';
  }
  const start = formatDate(dueDate, today);

  return endDate === '' ? start : `${start} - ${formatDate(endDate, dueDate)}`;
}
