import { ProjectPattern } from '../projects/types';
import { JumperPatternLink } from './JumperPatternLink';

type PatternLinkProps = {
  pattern: ProjectPattern;
};

export function PatternLink({ pattern }: PatternLinkProps) {
  const name = pattern.name || pattern.url;

  if (pattern.jumperPatternId) {
    return <JumperPatternLink id={pattern.jumperPatternId} name={name} />;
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
