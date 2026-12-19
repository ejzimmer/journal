import { KeyboardEvent } from 'react';

import './DoneMenu.css';
import { Menu } from 'shared/controls/Menu';
import { getDateDaysAgo, getToday } from 'shared/dates';
import { formatWeekday } from './utils';

const OLDEST_TRACKED_DAYS_AGO = 6;

type DoneMenuProps = {
  category: string;
  className: string;
  mostRecentDone?: string;
  onAdd: (date: string) => void;
  onRemove: () => void;
};

export function DoneMenu({
  category,
  className,
  mostRecentDone,
  onAdd,
  onRemove,
}: DoneMenuProps) {
  return (
    <Menu
      trigger={(props) => (
        <button {...props} className={className}>
          {category}
        </button>
      )}
    >
      {({ onClose }) => {
        const addDoneOn = (date: string) => {
          onAdd(date);
          onClose();
        };

        const addDoneOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {
          const date = event.currentTarget.value;
          if (event.key === 'Enter' && date) {
            event.preventDefault();
            addDoneOn(date);
          }
        };

        const removeDone = () => {
          onRemove();
          onClose();
        };

        return (
          <>
            <Menu.Action onClick={() => addDoneOn(getDateDaysAgo(1))}>
              Add yesterday
            </Menu.Action>
            <input
              className="add-done-on-date"
              type="date"
              aria-label="Date"
              defaultValue={getToday()}
              min={getDateDaysAgo(OLDEST_TRACKED_DAYS_AGO)}
              max={getToday()}
              onKeyDown={addDoneOnEnter}
            />
            {mostRecentDone && (
              <Menu.Action onClick={removeDone}>
                Remove {formatWeekday(mostRecentDone)}
              </Menu.Action>
            )}
          </>
        );
      }}
    </Menu>
  );
}
