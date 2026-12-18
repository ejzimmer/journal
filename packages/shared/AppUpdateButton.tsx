import { RefObject, useRef, useSyncExternalStore } from 'react';
import { getIsUpdateReady, subscribe } from './appUpdateStore';
import { RestartArrowIcon } from './icons/RestartArrow';
import { useIsOverlapping } from './useIsOverlapping';
import './AppUpdateButton.css';

type AppUpdateButtonProps = {
  tabListRef?: RefObject<HTMLUListElement | null>;
};

export function AppUpdateButton({ tabListRef }: AppUpdateButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isOverlappingTabs = useIsOverlapping(buttonRef, tabListRef);
  const isUpdateReady = useSyncExternalStore(subscribe, getIsUpdateReady);

  if (!isUpdateReady) return null;

  return (
    <button
      ref={buttonRef}
      className={`app-update-button${isOverlappingTabs ? ' overlapping' : ''}`}
      aria-label="Update to the new version"
      onClick={() => window.location.reload()}
    >
      <RestartArrowIcon />
    </button>
  );
}
