import './ProjectDetails.css';
import { Project } from '../projects/types';
import { sortByPosition } from 'shared/drag-and-drop/utils';
import { YarnSummary } from './YarnSummary';

type ProjectDetailsProps = {
  project: Project;
};

export function ProjectDetails({ project }: ProjectDetailsProps) {
  return (
    <div className="project-details">
      {sortByPosition(Object.values(project.yarns ?? {})).map((yarn) => (
        <YarnSummary key={yarn.id} yarn={yarn} />
      ))}
    </div>
  );
}
