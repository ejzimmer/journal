import { useFormToggle } from 'shared/controls/useFormToggle';

import { ProjectEditForm } from '../edit/ProjectEditForm';
import { ListKey, Project } from '../projects/types';
import { ProjectDrawer } from './ProjectDrawer';

type ProjectDrawerContentProps = {
  project: Project;
  listKey: ListKey;
};

export function ProjectDrawerContent({
  project,
  listKey,
}: ProjectDrawerContentProps) {
  const { isFormOpen, triggerRef, openForm, closeForm } = useFormToggle();

  return isFormOpen ? (
    <ProjectEditForm project={project} listKey={listKey} onClose={closeForm} />
  ) : (
    <ProjectDrawer
      project={project}
      listKey={listKey}
      onEdit={openForm}
      editButtonRef={triggerRef}
    />
  );
}
