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
  const formRef = useRef<HTMLFormElement>(null);
  const isCancellingRef = useRef(false);
  const isReopeningRef = useRef(false);
  const dateHeadingId = useId();
  const [trackers, setTrackers] = useState<string[]>(initialTrackers ?? []);

  useEffect(() => {
    popoverRef.current?.showPopover();
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({
      ...readCalories(event.target as HTMLFormElement),
      trackers,
    });
    onClose();
  };

  const hasUnsavedChanges = (form: HTMLFormElement) => {
    const entered = readCalories(form);
    return (
      entered.consumed !== consumed ||
      entered.expended !== expended ||
      trackers.join() !== (initialTrackers ?? []).join()
    );
  };

  const saveOnLightDismiss = () => {
    const form = formRef.current;
    if (isCancellingRef.current || !form || !hasUnsavedChanges(form)) {
      onClose();
    } else if (form.checkValidity()) {
      form.requestSubmit();
    } else {
      isReopeningRef.current = true;
    }
  };

  const reopenToShowErrors = () => {
    isReopeningRef.current = false;
    popoverRef.current?.showPopover();
    formRef.current?.reportValidity();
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
      onKeyDown={(event) => {
        isCancellingRef.current = event.key === 'Escape';
      }}
      onBeforeToggle={(event) => {
        if (
          event.target === event.currentTarget &&
          event.newState === 'closed'
        ) {
          saveOnLightDismiss();
        }
      }}
      onToggle={(event) => {
        if (
          event.target === event.currentTarget &&
          event.newState === 'closed' &&
          isReopeningRef.current
        ) {
          reopenToShowErrors();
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
      <form ref={formRef} onSubmit={handleSubmit} onKeyDown={submitOnEnter}>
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

function readCalories(form: HTMLFormElement) {
  return {
    consumed: parseCalories(
      form.elements.namedItem('consumed') as HTMLInputElement,
    ),
    expended: parseCalories(
      form.elements.namedItem('expended') as HTMLInputElement,
    ),
  };
}

function parseCalories(input: HTMLInputElement) {
  return input.value ? Number.parseInt(input.value) : undefined;
}
