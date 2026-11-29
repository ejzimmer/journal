import React from 'react';
import { forwardRef, JSX, useImperativeHandle } from 'react';

import './Menu.css';
import { MenuAction } from './MenuAction';
import {
  AnchoredPopoverTriggerProps,
  useAnchoredPopover,
} from './useAnchoredPopover';

type MenuChildrenProps = {
  onClose: () => void;
};

type MenuProps = {
  trigger: (props: AnchoredPopoverTriggerProps) => JSX.Element;
  children: (props: MenuChildrenProps) => React.ReactNode;
  onKeyDown?: (event: React.KeyboardEvent<HTMLDivElement>) => void;
};

export type MenuHandle = {
  isOpen: () => boolean;
  reopen: (trigger: HTMLElement) => void;
};

const MenuBase = forwardRef<MenuHandle, MenuProps>(function Menu(
  { trigger, children, onKeyDown },
  ref,
) {
  const {
    triggerProps,
    popoverProps,
    closePopover,
    isPopoverOpen,
    reopenPopover,
  } = useAnchoredPopover();

  useImperativeHandle(ref, () => ({
    isOpen: isPopoverOpen,
    reopen: reopenPopover,
  }));

  return (
    <div style={{ position: 'relative' }} onKeyDown={onKeyDown}>
      {trigger(triggerProps)}
      <div {...popoverProps} className="menu" role="menu">
        {children({ onClose: closePopover })}
      </div>
    </div>
  );
});

function Divider() {
  return <hr className="menu-divider" />;
}

const Menu = Object.assign(MenuBase, { Action: MenuAction, Divider });

export { Menu };
