import { ProjectPattern } from '../projects/types';
import { SavedPattern } from './SavedPattern';

type PatternSummaryProps = {
  pattern: ProjectPattern;
};

export function PatternSummary({ pattern }: PatternSummaryProps) {
  const name = pattern.name || pattern.url;

  if (pattern.jumperPatternId) {
    return <SavedPattern id={pattern.jumperPatternId} name={name} />;
  }
  if (pattern.url) {
    return (
      <a href={pattern.url} target="_blank" rel="noreferrer">
        {name}
      </a>
    );
  }
  return <span>{name}</span>;
}
