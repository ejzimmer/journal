import { useEffect, useRef, useState } from 'react';
import { useAnchoredPopover } from 'shared/controls/useAnchoredPopover';
import { getToday } from 'shared/dates';
import { CalendarIcon } from 'shared/icons/Calendar';
import { DateRange, formatDateRange, parseDateRange } from './dateRangeText';
import { RangeCalendar } from './RangeCalendar';

import './DateRangeField.css';

const FORMAT_HINT = 'dd/mm - dd/mm';
const EMPTY_RANGE: DateRange = { dueDate: '', endDate: '' };

type DateRangeFieldProps = {
  range: DateRange;
  isEndDateRequired: boolean;
  onChange: (range: DateRange) => void;
};

const createRangeKey = ({ dueDate, endDate }: DateRange) =>
  `${dueDate}/${endDate}`;

export function DateRangeField({
  range,
  isEndDateRequired,
  onChange,
}: DateRangeFieldProps) {
  const [text, setText] = useState(() => formatDateRange(range, getToday()));
  const [displayedRangeKey, setDisplayedRangeKey] = useState(
    createRangeKey(range),
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const [calendarOpenCount, setCalendarOpenCount] = useState(0);
  const { triggerProps, popoverProps, closePopover } = useAnchoredPopover();

  if (createRangeKey(range) !== displayedRangeKey) {
    setDisplayedRangeKey(createRangeKey(range));
    setText(formatDateRange(range, getToday()));
  }

  const parsedRange = parseDateRange(text, getToday());
  const isValid =
    parsedRange !== undefined &&
    (!isEndDateRequired || parsedRange.endDate !== '');

  useEffect(() => {
    inputRef.current?.setCustomValidity(isValid ? '' : FORMAT_HINT);
  }, [isValid]);

  const changeText = (newText: string) => {
    const newRange = parseDateRange(newText, getToday()) ?? EMPTY_RANGE;
    setText(newText);
    setDisplayedRangeKey(createRangeKey(newRange));
    onChange(newRange);
  };

  return (
    <div className="date-range-field">
      <input
        ref={inputRef}
        aria-label="Dates"
        placeholder={FORMAT_HINT}
        style={{ width: `${(text || FORMAT_HINT).length}ch` }}
        value={text}
        onChange={(event) => changeText(event.target.value)}
      />
      <button
        type="button"
        className="date-range-calendar-button"
        aria-label="Pick dates"
        {...triggerProps}
      >
        <CalendarIcon width="16px" />
      </button>
      <div
        {...popoverProps}
        className="date-range-popover"
        onToggle={(event) => {
          if (event.newState === 'open') {
            setCalendarOpenCount((count) => count + 1);
          }
        }}
      >
        <RangeCalendar
          key={calendarOpenCount}
          range={parsedRange ?? EMPTY_RANGE}
          onChange={(newRange) =>
            changeText(formatDateRange(newRange, getToday()))
          }
          onComplete={closePopover}
        />
      </div>
    </div>
  );
}
