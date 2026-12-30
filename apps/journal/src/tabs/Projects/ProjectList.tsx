import { ReactNode } from 'react';
import { ProjectDetails } from '../../types';

type ProjectListProps = {
  className: string;
  projects: ProjectDetails[];
  isVisible: (project: ProjectDetails) => boolean;
  renderProject: (project: ProjectDetails) => ReactNode;
};

export function ProjectList({
  className,
  projects,
  isVisible,
  renderProject,
}: ProjectListProps) {
  return (
    <ul className={`project-list ${className}`}>
      {projects.map((project) => (
        <li
          key={project.id}
          className={`project-item ${isVisible(project) ? '' : 'filtered-out'}`}
        >
          {renderProject(project)}
        </li>
      ))}
    </ul>
  );
}
