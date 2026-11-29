import { CSSProperties, useId, useRef } from 'react';

export type AnchoredPopoverTriggerProps = {
  popoverTarget: string;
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

  const triggerProps: AnchoredPopoverTriggerProps = { popoverTarget: id };

  const popoverProps: AnchoredPopoverProps = {
    id,
    ref: popoverRef,
    popover: 'auto',
    // auto anchors the popover to whatever opened it: the popovertarget
    // button, or the source passed to showPopover(). The trigger's own
    // anchor-name stays free for its tooltip.
    style: { positionAnchor: 'auto' } as CSSProperties,
  };

  const closePopover = () => {
    popoverRef.current?.hidePopover();
  };

  const isPopoverOpen = () =>
    popoverRef.current?.matches(':popover-open') ?? false;

  const reopenPopover = (trigger: HTMLElement) => {
    // Hiding and showing again makes the browser recompute the anchored
    // position against the trigger's current place on the page.
    popoverRef.current?.hidePopover();
    popoverRef.current?.showPopover({ source: trigger });
  };

  return {
    triggerProps,
    popoverProps,
    closePopover,
    isPopoverOpen,
    reopenPopover,
  };
}
