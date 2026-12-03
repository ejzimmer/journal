import { EmojiCheckbox } from 'shared/controls/EmojiCheckbox';
import { Tooltip } from 'shared/controls/Tooltip';
import { SymptomIcon } from './SymptomIcon';
import { isWatchCharged, setWatchCharged, WATCH } from './watchCharging';

type WatchChargedToggleProps = {
  trackers: string[];
  onChange: (trackers: string[]) => void;
};

export function WatchChargedToggle({
  trackers,
  onChange,
}: WatchChargedToggleProps) {
  return (
    <Tooltip label={WATCH.label}>
      {(triggerProps) => (
        <EmojiCheckbox
          emoji={<SymptomIcon symptom={WATCH} magnitude={1} width="24px" />}
          label={WATCH.label}
          isChecked={isWatchCharged(trackers)}
          onChange={(event) =>
            onChange(setWatchCharged(trackers, event.target.checked))
          }
          tooltipTriggerProps={triggerProps}
        />
      )}
    </Tooltip>
  );
}
