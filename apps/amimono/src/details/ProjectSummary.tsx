import './ProjectSummary.css';
import { sortByPosition } from 'shared/drag-and-drop/utils';
import { getNeedleSizes } from '../projects/projectGauges';
import { Project } from '../projects/types';
import { PatternSummary } from './PatternSummary';

type ProjectSummaryProps = {
  project: Project;
};

export function ProjectSummary({ project }: ProjectSummaryProps) {
  const { pattern, yarns } = project;
  const needleSizes = getNeedleSizes(project).map(
    (needleMm) => `${needleMm}mm`,
  );
  const yarnNames = sortByPosition(Object.values(yarns ?? {}))
    .map(({ name }) => name)
    .filter(Boolean);

  return (
    <div className="project-summary">
      {(pattern?.name || pattern?.url) && <PatternSummary pattern={pattern} />}
      {needleSizes.length > 0 && (
        <span className="needle-sizes">{needleSizes.join(', ')}</span>
      )}
      {yarnNames.length > 0 && (
        <span className="yarn-names">{yarnNames.join(', ')}</span>
      )}
    </div>
  );
}
