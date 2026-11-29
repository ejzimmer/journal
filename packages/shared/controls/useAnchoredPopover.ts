import { CSSProperties, useId, useRef } from 'react';

export type AnchoredPopoverTriggerProps = {
  popoverTarget: string;
  style: CSSProperties;
};

export type AnchoredPopoverProps = {
  id: string;
  ref: React.RefObject<HTMLDivElement | null>;
  popover: 'auto';
  style: CSSProperties;
};

export function useAnchoredPopover() {
  const id = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  // A popover is only implicitly anchored to its popovertarget button when
  // a real click or keypress opens it. Setting the anchor name explicitly
  // keeps `anchor()` in CSS working when it's opened with showPopover().
  const anchorName = `--popover-anchor-${id.replace(/[^a-zA-Z0-9]/g, '')}`;

  const triggerProps: AnchoredPopoverTriggerProps = {
    popoverTarget: id,
    style: { anchorName } as CSSProperties,
  };

  const popoverProps: AnchoredPopoverProps = {
    id,
    ref: popoverRef,
    popover: 'auto',
    style: { positionAnchor: anchorName } as CSSProperties,
  };

  const closePopover = () => {
    popoverRef.current?.hidePopover();
  };

  const isPopoverOpen = () =>
    popoverRef.current?.matches(':popover-open') ?? false;

  const reopenPopover = () => {
    // Hiding and showing again makes the browser recompute the anchored
    // position against the trigger's current place on the page.
    popoverRef.current?.hidePopover();
    popoverRef.current?.showPopover();
  };

  return {
    triggerProps,
    popoverProps,
    closePopover,
    isPopoverOpen,
    reopenPopover,
  };
}
