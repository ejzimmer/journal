import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { FormControl } from 'shared/controls/FormControl';
import { XIcon } from 'shared/icons/X';
import { SymptomPicker } from './SymptomPicker';
import { WatchChargedToggle } from './WatchChargedToggle';

type CalorieFormProps = {
  date: { day: number; month: string };
  consumed?: number;
  expended?: number;
  trackers?: string[];
  onClose: () => void;
  onSubmit: ({
    consumed,
    expended,
    trackers,
  }: {
    consumed?: number;
    expended?: number;
    trackers: string[];
  }) => void;
};

export function CalorieForm({
  date,
  consumed,
  expended,
  trackers: initialTrackers,
  onClose,
  onSubmit,
}: CalorieFormProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const dateHeadingId = useId();
  const [trackers, setTrackers] = useState<string[]>(initialTrackers ?? []);

  useEffect(() => {
    popoverRef.current?.showPopover();
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const { elements } = event.target as HTMLFormElement;

    onSubmit({
      consumed: parseCalories(
        elements.namedItem('consumed') as HTMLInputElement,
      ),
      expended: parseCalories(
        elements.namedItem('expended') as HTMLInputElement,
      ),
      trackers,
    });
    onClose();
  };

  const submitOnEnter = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    event.currentTarget.requestSubmit();
  };

  return (
    <div
      ref={popoverRef}
      popover="auto"
      className="calorie-form-card"
      role="dialog"
      aria-labelledby={dateHeadingId}
      onToggle={(event) => {
        if (
          event.target === event.currentTarget &&
          event.newState === 'closed'
        ) {
          onClose();
        }
      }}
    >
      <button
        className="icon ghost dismiss"
        aria-label="dismiss"
        onClick={onClose}
      >
        <XIcon width="16px" />
      </button>
      <form onSubmit={handleSubmit} onKeyDown={submitOnEnter}>
        <div className="calorie-form-heading">
          <WatchChargedToggle trackers={trackers} onChange={setTrackers} />
          <h2 id={dateHeadingId}>
            {date.day} {date.month}
          </h2>
        </div>
        <FormControl
          name="consumed"
          hideLabel
          pattern="[0-9]{1,4}"
          label="In"
          defaultValue={`${consumed ?? ''}`}
          size={4}
        />
        <FormControl
          name="expended"
          hideLabel
          pattern="[0-9]{1,4}"
          label="Out"
          defaultValue={`${expended ?? ''}`}
          size={4}
        />
        <SymptomPicker trackers={trackers} onChange={setTrackers} />
        <button type="submit" />
      </form>
    </div>
  );
}

function parseCalories(input: HTMLInputElement) {
  return input.value ? Number.parseInt(input.value) : undefined;
}
