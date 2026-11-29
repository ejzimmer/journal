import { EditableText } from 'shared/controls/EditableText';

import { Project } from './types';
import { useProjectActions } from './useProjectActions';

type ProjectNameTextProps = {
  project: Project;
};

export function ProjectNameText({ project }: ProjectNameTextProps) {
  const { renameProject } = useProjectActions();

  const saveName = (name: string) => {
    const trimmedName = name.trim();
    if (trimmedName) {
      renameProject(project.id, trimmedName);
    }
  };

  return (
    <EditableText
      className="project-name"
      label="Project name"
      value={project.description}
      onChange={saveName}
    />
  );
}
