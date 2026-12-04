import { useSavedJumperSets } from '../jumpers/useSavedJumperSets';
import { useJumperPatternNavigation } from '../navigation/JumperPatternNavigation';
import { WrittenPatternOverlay } from './WrittenPatternOverlay';

import './JumperPatternLink.css';

type JumperPatternLinkProps = {
  id: string;
  name?: string;
};

export function JumperPatternLink({ id, name }: JumperPatternLinkProps) {
  const { sets } = useSavedJumperSets();
  const { openJumperPattern } = useJumperPatternNavigation();
  const pattern = sets.patterns[id];

  if (!pattern) return <span>{name}</span>;

  return (
    <div className="jumper-pattern-link">
      <button className="link-button" onClick={() => openJumperPattern(id)}>
        {pattern.name}
      </button>
      <WrittenPatternOverlay pattern={pattern} sets={sets} />
    </div>
  );
}
