import { PlayButtonIcon } from 'shared/icons/PlayButton';

import './StartProjectButton.css';

type StartProjectButtonProps = {
  onClick: () => void;
};

export function StartProjectButton({ onClick }: StartProjectButtonProps) {
  return (
    <button
      className="start-project-button"
      aria-label="Start"
      title="Start"
      onClick={onClick}
    >
      <PlayButtonIcon width="14" />
    </button>
  );
}
