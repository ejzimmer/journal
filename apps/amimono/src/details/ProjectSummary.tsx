import './ProjectSummary.css';
import { sortByPosition } from 'shared/drag-and-drop/utils';
import { getNeedleSizes } from '../projects/projectGauges';
import { Project } from '../projects/types';

type ProjectSummaryProps = {
  project: Project;
};

export function ProjectSummary({ project }: ProjectSummaryProps) {
  const needleSizes = getNeedleSizes(project).map(
    (needleMm) => `${needleMm}mm`,
  );
  const yarnNames = sortByPosition(Object.values(project.yarns ?? {}))
    .map(({ name }) => name)
    .filter(Boolean);

  return (
    <div className="project-summary">
      {needleSizes.length > 0 && (
        <span className="needle-sizes">{needleSizes.join(', ')}</span>
      )}
      {yarnNames.length > 0 && (
        <span className="yarn-names">{yarnNames.join(', ')}</span>
      )}
    </div>
  );
}
