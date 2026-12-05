import { useState } from 'react';
import {
  formatDayMonthAndYear,
  formatMonthAndYear,
  getToday,
} from 'shared/dates';
import { ArrowRightIcon } from 'shared/icons/ArrowRight';
import { DateRange } from './dateRangeText';

import './RangeCalendar.css';

const WEEKDAY_INITIALS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

type RangeCalendarProps = {
  range: DateRange;
  onChange: (range: DateRange) => void;
  onComplete: () => void;
};

function listDaysInMonth(month: Temporal.PlainYearMonth) {
  return Array.from({ length: month.daysInMonth }, (_, index) =>
    month.toPlainDate({ day: index + 1 }).toString(),
  );
}

function isBetween(date: string, start: string, end: string) {
  return (
    Temporal.PlainDate.compare(date, start) >= 0 &&
    Temporal.PlainDate.compare(date, end) <= 0
  );
}

function createDayClassName(date: string, start: string, end: string) {
  const classes = ['calendar-day'];
  if (date === getToday()) {
    classes.push('today');
  }
  if (date === start) {
    classes.push('range-start');
  }
  if (date === end) {
    classes.push('range-end');
  }
  if (end && isBetween(date, start, end)) {
    classes.push('in-range');
  }
  return classes.join(' ');
}

export function RangeCalendar({
  range,
  onChange,
  onComplete,
}: RangeCalendarProps) {
  const [visibleMonth, setVisibleMonth] = useState(() =>
    Temporal.PlainDate.from(range.dueDate || getToday()).toPlainYearMonth(),
  );
  const [isPickingEnd, setIsPickingEnd] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<string>();

  const previewEnd =
    isPickingEnd &&
    hoveredDate &&
    Temporal.PlainDate.compare(hoveredDate, range.dueDate) >= 0
      ? hoveredDate
      : range.endDate;
  const leadingBlankDays = visibleMonth.toPlainDate({ day: 1 }).dayOfWeek - 1;

  const selectDate = (date: string) => {
    if (isPickingEnd && Temporal.PlainDate.compare(date, range.dueDate) >= 0) {
      onChange({
        dueDate: range.dueDate,
        endDate: date === range.dueDate ? '' : date,
      });
      setIsPickingEnd(false);
      onComplete();
      return;
    }
    onChange({ dueDate: date, endDate: '' });
    setIsPickingEnd(true);
  };

  return (
    <div className="range-calendar">
      <div className="calendar-month">
        <button
          type="button"
          className="calendar-month-button previous"
          aria-label="Previous month"
          onClick={() => setVisibleMonth(visibleMonth.subtract({ months: 1 }))}
        >
          <ArrowRightIcon width="12px" />
        </button>
        <span>{formatMonthAndYear(visibleMonth)}</span>
        <button
          type="button"
          className="calendar-month-button"
          aria-label="Next month"
          onClick={() => setVisibleMonth(visibleMonth.add({ months: 1 }))}
        >
          <ArrowRightIcon width="12px" />
        </button>
      </div>
      <div
        className="calendar-grid"
        onPointerLeave={() => setHoveredDate(undefined)}
      >
        {WEEKDAY_INITIALS.map((initial, index) => (
          <span key={index} className="calendar-weekday" aria-hidden="true">
            {initial}
          </span>
        ))}
        {leadingBlankDays > 0 && (
          <span style={{ gridColumn: `span ${leadingBlankDays}` }} />
        )}
        {listDaysInMonth(visibleMonth).map((date) => (
          <button
            key={date}
            type="button"
            className={createDayClassName(date, range.dueDate, previewEnd)}
            aria-label={formatDayMonthAndYear(date)}
            aria-pressed={
              date === range.dueDate ||
              date === range.endDate ||
              (range.endDate !== '' &&
                isBetween(date, range.dueDate, range.endDate))
            }
            onClick={() => selectDate(date)}
            onPointerEnter={() => setHoveredDate(date)}
          >
            {Temporal.PlainDate.from(date).day}
          </button>
        ))}
      </div>
    </div>
  );
}
