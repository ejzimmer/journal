import { Tooltip } from 'shared/controls/Tooltip';
import { CRAFTS } from './crafts';
import { Craft } from './types';

type CraftIconProps = {
  craft: Craft;
};

export function CraftIcon({ craft }: CraftIconProps) {
  const { label, Icon } = CRAFTS[craft];

  return (
    <Tooltip label={label} position="top">
      {(triggerProps) => (
        <span
          {...triggerProps}
          className="craft-icon"
          role="img"
          aria-label={label}
        >
          <Icon />
        </span>
      )}
    </Tooltip>
  );
}
