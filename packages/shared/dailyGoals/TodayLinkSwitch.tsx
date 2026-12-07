import { ArrowSwitch } from '../controls/ArrowSwitch';
import { useDailyGoals } from './useDailyGoals';

import './TodayLinkSwitch.css';

type TodayLinkSwitchProps = { projectPath: string; subtaskPath: string };

export function TodayLinkSwitch({
  projectPath,
  subtaskPath,
}: TodayLinkSwitchProps) {
  const { hasFreeSlot, addGoal, removeGoal, hasGoal } = useDailyGoals();
  const isGoal = hasGoal(subtaskPath);

  return (
    <ArrowSwitch
      className="today-link-switch"
      label="On today"
      isOn={isGoal}
      isDisabled={!isGoal && !hasFreeSlot}
      onClick={() =>
        isGoal ? removeGoal(subtaskPath) : addGoal({ projectPath, subtaskPath })
      }
    />
  );
}
