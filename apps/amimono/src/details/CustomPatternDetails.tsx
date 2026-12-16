import { useSavedPatternSets } from '../patterns/useSavedPatternSets';
import { CustomPatternLink } from './CustomPatternLink';
import { WrittenPatternOverlay } from './WrittenPatternOverlay';

import './CustomPatternDetails.css';

type CustomPatternDetailsProps = {
  projectId: string;
  id: string;
  name?: string;
};

export function CustomPatternDetails({
  projectId,
  id,
  name,
}: CustomPatternDetailsProps) {
  const { sets } = useSavedPatternSets();
  const pattern = sets.patterns[id];

  if (!pattern) return <span>{name}</span>;

  return (
    <div className="custom-pattern-details">
      <CustomPatternLink id={id} name={pattern.name} />
      <WrittenPatternOverlay
        projectId={projectId}
        pattern={pattern}
        sets={sets}
      />
    </div>
  );
}
