import './ProjectDetails.css';
import { Project } from '../projects/types';
import { sortByPosition } from 'shared/drag-and-drop/utils';
import { PatternSummary } from './PatternSummary';
import { YarnSummary } from './YarnSummary';

type ProjectDetailsProps = {
  project: Project;
};

export function ProjectDetails({ project }: ProjectDetailsProps) {
  const { pattern, yarns } = project;

  return (
    <div className="project-details">
      {(pattern?.name || pattern?.url) && <PatternSummary pattern={pattern} />}
      {yarns && (
        <div className="yarns">
          {sortByPosition(Object.values(yarns)).map((yarn) => (
            <YarnSummary key={yarn.id} yarn={yarn} />
          ))}
        </div>
      )}
    </div>
  );
}
