import { useSavedJumperSets } from '../jumpers/useSavedJumperSets';
import { CustomPatternLink } from './CustomPatternLink';
import { WrittenPatternOverlay } from './WrittenPatternOverlay';

import './CustomPattern.css';

type CustomPatternProps = {
  id: string;
  name?: string;
};

export function CustomPattern({ id, name }: CustomPatternProps) {
  const { sets } = useSavedJumperSets();
  const pattern = sets.patterns[id];

  if (!pattern) return <span>{name}</span>;

  return (
    <div className="custom-pattern">
      <CustomPatternLink id={id} name={pattern.name} />
      <WrittenPatternOverlay pattern={pattern} sets={sets} />
    </div>
  );
}
