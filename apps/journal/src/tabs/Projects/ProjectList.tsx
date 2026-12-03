import { ReactNode } from 'react';
import { Category, ProjectDetails } from '../../types';

type ProjectListProps = {
  className: string;
  projects: ProjectDetails[];
  filter: Category[];
  renderProject: (project: ProjectDetails) => ReactNode;
};

export function ProjectList({
  className,
  projects,
  filter,
  renderProject,
}: ProjectListProps) {
  const isVisible = (project: ProjectDetails) =>
    !filter.length || filter.includes(project.category);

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
