import { FormEvent, useEffect, useRef, useState } from 'react';
import { useStorageContext } from 'shared/FirebaseContext';
import { FormControl } from 'shared/controls/FormControl';
import { getDateDaysAgo } from 'shared/dates';
import { DAILY_PATH, DayData } from '../../types';
import { SymptomPicker } from '../Health/calories/SymptomPicker';
import { WatchChargedToggle } from '../Health/calories/WatchChargedToggle';
import { dissolveElement } from './dissolveElement';

const parseCalories = (value: FormDataEntryValue | null) =>
  typeof value === 'string' && value ? Number.parseInt(value) : undefined;

export function YesterdayHealth() {
  const { useValue, updateItem } = useStorageContext();
  const yesterdayId = getDateDaysAgo(1);
  const { value: yesterday, synced } = useValue<DayData>(
    `${DAILY_PATH}/${yesterdayId}`,
  );
  const [isPoweringOff, setIsPoweringOff] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const expendedRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isPoweringOff || !formRef.current) {
      return;
    }
    const dissolve = dissolveElement(formRef.current);
    dissolve.finished.then(
      () => setIsPoweringOff(false),
      // Animation.finished rejects when cancel() runs on unmount.
      () => undefined,
    );
    return dissolve.cancel;
  }, [isPoweringOff]);

  const isComplete =
    typeof yesterday?.consumed === 'number' &&
    typeof yesterday?.expended === 'number';
  if ((!synced && !yesterday) || (isComplete && !isPoweringOff)) {
    return null;
  }

  const trackers = yesterday?.trackers ?? [];
  const updateTrackers = (trackers: string[]) =>
    updateItem<DayData>(DAILY_PATH, {
      ...yesterday,
      id: yesterdayId,
      trackers,
    });

  const focusExpendedOnceConsumedIsFull = (consumed: string) => {
    if (/^[0-9]{4}$/.test(consumed)) {
      expendedRef.current?.focus();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const consumed = parseCalories(formData.get('consumed'));
    const expended = parseCalories(formData.get('expended'));
    const consumedSoFar = consumed ?? yesterday?.consumed;
    const expendedSoFar = expended ?? yesterday?.expended;

    updateItem<DayData>(DAILY_PATH, {
      ...yesterday,
      id: yesterdayId,
      ...(consumed !== undefined && { consumed }),
      ...(expended !== undefined && { expended }),
    });
    setIsPoweringOff(
      consumedSoFar !== undefined && expendedSoFar !== undefined,
    );
  };

  return (
    <form
      ref={formRef}
      className={`yesterday-health ${isPoweringOff ? 'powering-off' : ''}`}
      onSubmit={handleSubmit}
    >
      <FormControl
        hideLabel
        label="In"
        name="consumed"
        pattern="[0-9]{1,4}"
        defaultValue={`${yesterday?.consumed ?? ''}`}
        size={4}
        onChange={focusExpendedOnceConsumedIsFull}
      />
      <FormControl
        ref={expendedRef}
        hideLabel
        label="Out"
        name="expended"
        pattern="[0-9]{1,4}"
        defaultValue={`${yesterday?.expended ?? ''}`}
        size={4}
      />
      <WatchChargedToggle trackers={trackers} onChange={updateTrackers} />
      <SymptomPicker trackers={trackers} onChange={updateTrackers} />
      <button type="submit" hidden />
    </form>
  );
}
