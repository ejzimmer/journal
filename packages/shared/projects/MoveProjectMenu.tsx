import { ReactNode } from 'react';
import { IconButton } from '../controls/IconButton';
import { useAnchoredPopover } from '../controls/useAnchoredPopover';
import { MoveArrowsIcon } from '../icons/MoveArrows';

import './MoveProjectMenu.css';

type MoveProjectMenuProps = {
  triggerClassName?: string;
  children: (closeMenu: () => void) => ReactNode;
};

export function MoveProjectMenu({
  triggerClassName,
  children,
}: MoveProjectMenuProps) {
  const { triggerProps, popoverProps, closePopover } = useAnchoredPopover();

  return (
    <>
      <IconButton
        {...triggerProps}
        className={triggerClassName}
        label="Move to another list"
      >
        <MoveArrowsIcon />
      </IconButton>
      <div
        {...popoverProps}
        className="move-project-menu"
        role="group"
        aria-label="Move to list"
      >
        {children(closePopover)}
      </div>
    </>
  );
}
