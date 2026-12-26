import { CSSProperties, useState } from 'react';
import { useStorageContext } from 'shared/FirebaseContext';

import './Project.css';
import { EmojiCheckbox } from 'shared/controls/EmojiCheckbox';
import { ChevronDownIcon } from 'shared/icons/ChevronDown';
import { SubtaskList } from './SubtaskList';
import { SubtaskProgress } from 'shared/projects/SubtaskProgress';
import { StartProjectButton } from 'shared/projects/StartProjectButton';
import { getToday } from 'shared/dates';
import {
  ProjectDetails,
  PROJECT_COLOURS,
  PROJECTS_KEY,
  ProjectStatus,
} from '../../types';
import { EditableText } from 'shared/controls/EditableText';
import {
  canStartProject,
  countSubtasks,
  isProjectFinished,
} from './projectProgress';
import { getStatus } from './utils';
import { ListPlace } from './projectLists';
import { ProjectListSwitcher } from './ProjectListSwitcher';

type ProjectProps = {
  project: ProjectDetails;
  onMove: (status: ProjectStatus, place: ListPlace) => void;
  onChangeDone: (isDone: boolean) => void;
  onDelete: () => void;
};

const OPEN_PROJECTS_STORAGE_KEY = 'openProjectIds';

function getOpenProjectIds(): Set<string> {
  try {
    const stored = localStorage.getItem(OPEN_PROJECTS_STORAGE_KEY);
    return new Set(stored ? JSON.parse(stored) : []);
  } catch {
    return new Set();
  }
}

function setProjectOpen(projectId: string, isOpen: boolean) {
  const openProjectIds = getOpenProjectIds();
  if (isOpen) {
    openProjectIds.add(projectId);
  } else {
    openProjectIds.delete(projectId);
  }
  try {
    localStorage.setItem(
      OPEN_PROJECTS_STORAGE_KEY,
      JSON.stringify([...openProjectIds]),
    );
  } catch {
    // Ignore storage errors, e.g. private browsing or a full quota
  }
}

export function Project({
  project,
  onMove,
  onChangeDone,
  onDelete,
}: ProjectProps) {
  const [subtasksVisible, setSubtasksVisible] = useState(() =>
    getOpenProjectIds().has(project.id),
  );
  const [hasOpenedSubtasks, setHasOpenedSubtasks] = useState(subtasksVisible);

  const status = getStatus(project);

  const { updateItem } = useStorageContext();

  const subtasks = Object.values(project.subtasks ?? {});
  const { doneCount, totalCount } = countSubtasks(project);
  const longestSubtaskLength = Math.max(
    0,
    ...subtasks.map((subtask) => subtask.description.length),
  );

  const cardStyle = {
    '--project-colour':
      project.category in PROJECT_COLOURS
        ? PROJECT_COLOURS[project.category]
        : 'white',
    '--longest-subtask-chars': longestSubtaskLength,
  } as CSSProperties;

  const isDimmed = isProjectFinished(project) && !subtasksVisible;

  const moveMenu = (
    <ProjectListSwitcher
      currentList={status}
      onMove={onMove}
      triggerClassName="icon ghost project-action-button"
    />
  );

  const expandButton = (
    <button
      className={`ghost expand ${subtasksVisible ? 'expanded' : ''}`}
      onClick={() => {
        const nextVisible = !subtasksVisible;
        setSubtasksVisible(nextVisible);
        setHasOpenedSubtasks(true);
        setProjectOpen(project.id, nextVisible);
      }}
      aria-label="Show subtasks"
    >
      <ChevronDownIcon width="20px" />
    </button>
  );

  return (
    <div
      className={`project ${status} ${isDimmed ? 'dimmed' : ''}`}
      style={cardStyle}
    >
      <div className="project-details">
        <div className="project-main-row">
          <EmojiCheckbox
            emoji={project.category}
            isChecked={status === 'done'}
            useTickForDone
            onChange={(event) => onChangeDone(event.target.checked)}
            label={''}
          />
          <EditableText
            className="project-name"
            label="project"
            value={project.description}
            onChange={(description) => {
              updateItem<ProjectDetails>(PROJECTS_KEY, {
                ...project,
                description,
              });
            }}
            onDelete={onDelete}
            style={{
              fontSize: '1em',
              flexGrow: 1,
            }}
          />
          {status !== 'in_progress' && (
            <>
              {moveMenu}
              {expandButton}
            </>
          )}
        </div>

        {status === 'in_progress' && (
          <div className="project-meta-row">
            <SubtaskProgress doneCount={doneCount} totalCount={totalCount} />
            <div className="project-actions">
              {canStartProject(project) && (
                <StartProjectButton
                  className="icon ghost project-action-button"
                  onClick={() =>
                    updateItem<ProjectDetails>(PROJECTS_KEY, {
                      ...project,
                      startedOn: getToday(),
                    })
                  }
                />
              )}
              {moveMenu}
              {expandButton}
            </div>
          </div>
        )}
      </div>
      {hasOpenedSubtasks && (
        <SubtaskList projectId={project.id} isVisible={subtasksVisible} />
      )}
    </div>
  );
}
