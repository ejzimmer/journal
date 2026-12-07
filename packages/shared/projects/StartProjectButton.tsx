import { IconButton } from '../controls/IconButton';
import { PlayButtonIcon } from '../icons/PlayButton';

type StartProjectButtonProps = {
  onClick: () => void;
  className?: string;
};

export function StartProjectButton({
  onClick,
  className,
}: StartProjectButtonProps) {
  return (
    <IconButton className={className} label="Start" onClick={onClick}>
      <PlayButtonIcon width="18" fill="none" />
    </IconButton>
  );
}
