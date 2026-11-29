import { useId, useState } from 'react';

import './ProjectNotes.css';
import { Project } from '../projects/types';
import { useProjectActions } from '../projects/useProjectActions';

type ProjectNotesProps = {
  project: Project;
};

export function ProjectNotes({ project }: ProjectNotesProps) {
  const savedNotes = project.notes ?? '';
  const [notes, setNotes] = useState(savedNotes);
  const { saveNotes } = useProjectActions();
  const notesId = useId();

  return (
    <div className="project-notes">
      <label htmlFor={notesId}>Notes</label>
      <textarea
        id={notesId}
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        onBlur={() => {
          if (notes !== savedNotes) saveNotes(project.id, notes);
        }}
      />
    </div>
  );
}
