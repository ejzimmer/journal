import { useSavedJumperSets } from '../jumpers/useSavedJumperSets';
import { useJumperPatternNavigation } from '../navigation/JumperPatternNavigation';
import { PatternLink } from './PatternLink';
import { WrittenPatternOverlay } from './WrittenPatternOverlay';

import './SavedPattern.css';

type SavedPatternProps = {
  id: string;
  name?: string;
};

export function SavedPattern({ id, name }: SavedPatternProps) {
  const { sets } = useSavedJumperSets();
  const { openJumperPattern } = useJumperPatternNavigation();
  const pattern = sets.patterns[id];

  if (!pattern) return <span>{name}</span>;

  return (
    <div className="saved-pattern">
      <PatternLink name={pattern.name} onClick={() => openJumperPattern(id)} />
      <WrittenPatternOverlay pattern={pattern} sets={sets} />
    </div>
  );
}
