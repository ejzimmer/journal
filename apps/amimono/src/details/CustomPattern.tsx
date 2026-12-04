import { useSavedJumperSets } from '../jumpers/useSavedJumperSets';
import { useJumperPatternNavigation } from '../navigation/JumperPatternNavigation';
import { CustomPatternLink } from './CustomPatternLink';
import { WrittenPatternOverlay } from './WrittenPatternOverlay';

import './CustomPattern.css';

type CustomPatternProps = {
  id: string;
  name?: string;
};

export function CustomPattern({ id, name }: CustomPatternProps) {
  const { sets } = useSavedJumperSets();
  const { openJumperPattern } = useJumperPatternNavigation();
  const pattern = sets.patterns[id];

  if (!pattern) return <span>{name}</span>;

  return (
    <div className="custom-pattern">
      <CustomPatternLink
        name={pattern.name}
        onClick={() => openJumperPattern(id)}
      />
      <WrittenPatternOverlay pattern={pattern} sets={sets} />
    </div>
  );
}
