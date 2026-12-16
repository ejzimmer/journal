import { ProjectPattern } from '../projects/types';
import { CustomPatternDetails } from './CustomPatternDetails';

type PatternSummaryProps = {
  projectId: string;
  pattern: ProjectPattern;
};

export function PatternSummary({ projectId, pattern }: PatternSummaryProps) {
  const name = pattern.name || pattern.url;

  if (pattern.customPatternId) {
    return (
      <CustomPatternDetails
        projectId={projectId}
        id={pattern.customPatternId}
        name={name}
      />
    );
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
