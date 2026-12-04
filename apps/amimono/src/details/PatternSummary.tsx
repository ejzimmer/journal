import { ProjectPattern } from '../projects/types';
import { CustomPattern } from './CustomPattern';

type PatternSummaryProps = {
  pattern: ProjectPattern;
};

export function PatternSummary({ pattern }: PatternSummaryProps) {
  const name = pattern.name || pattern.url;

  if (pattern.jumperPatternId) {
    return <CustomPattern id={pattern.jumperPatternId} name={name} />;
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
