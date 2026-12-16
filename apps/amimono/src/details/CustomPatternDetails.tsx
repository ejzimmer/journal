import { useSavedPatternSets } from '../patterns/useSavedPatternSets';
import { CustomPatternLink } from './CustomPatternLink';

type CustomPatternDetailsProps = {
  id: string;
  name?: string;
};

export function CustomPatternDetails({ id, name }: CustomPatternDetailsProps) {
  const { sets } = useSavedPatternSets();
  const pattern = sets.patterns[id];

  if (!pattern) return <span>{name}</span>;

  return <CustomPatternLink id={id} name={pattern.name} />;
}
