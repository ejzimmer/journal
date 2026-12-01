import { useMemo, useState } from 'react';
import { useStorageContext } from 'shared/FirebaseContext';

import './index.css';
import { Project } from './Project';
import { AddProjectForm } from './AddProjectForm';
import {
  Category,
  PROJECT_COLOURS,
  ProjectDetails,
  PROJECTS_KEY,
  ProjectStatus,
} from '../../types';
import { EmojiCheckbox } from 'shared/controls/EmojiCheckbox';
import { XIcon } from 'shared/icons/X';
import { sortByPosition } from 'shared/drag-and-drop/utils';
import {
  isProjectAtEnd,
  isProjectAtStart,
  moveProjectToEnd,
  moveProjectToStart,
  reorderProjects,
} from './utils';
import { ProjectList } from './ProjectList';
import { ProjectsSkeleton } from './ProjectsSkeleton';
import { YearTabs } from 'shared/controls/YearTabs';
import { getCompletionYear, useItemYears } from 'shared/years';

const getStatus = (project: ProjectDetails) => project.status ?? 'ready';

const isProjectDone = (project: ProjectDetails) =>
  getStatus(project) === 'done';

export function Projects() {
  const [filterCategories, setFilterCategories] = useState<Category[]>([]);

  const { useValue, updateList, deleteItem } = useStorageContext();

  const { value, loading } =
    useValue<Record<string, ProjectDetails>>(PROJECTS_KEY);
  const sortedProjects = useMemo(
    () => sortByPosition(value ? Object.values(value) : []),
    [value],
  );

  const {
    years,
    selectedYear,
    selectYear,
    isThisYearSelected,
    isInSelectedYear,
  } = useItemYears(sortedProjects, isProjectDone, getCompletionYear);

  const findShownProjects = (status: ProjectStatus) =>
    sortedProjects.filter(
      (project) => isInSelectedYear(project) && getStatus(project) === status,
    );

  const updateFilterCategories = (
    category: Category,
    action: 'add' | 'remove',
  ) => {
    if (action === 'add') {
      setFilterCategories((prev) => [...prev, category]);
    } else {
      setFilterCategories((prev) => prev.filter((f) => f !== category));
    }
  };

  const renderProject = (project: ProjectDetails) => {
    const index = sortedProjects.indexOf(project);

    return (
      <Project
        project={project}
        onDelete={() => {
          updateList(PROJECTS_KEY, reorderProjects(sortedProjects, index));
          deleteItem(PROJECTS_KEY, project);
        }}
        onMoveToStart={
          getStatus(project) !== 'in_progress' ||
          isProjectAtStart(sortedProjects, index)
            ? undefined
            : () =>
                updateList(
                  PROJECTS_KEY,
                  moveProjectToStart(sortedProjects, index),
                )
        }
        onMoveToEnd={
          getStatus(project) !== 'ready' ||
          isProjectAtEnd(sortedProjects, index)
            ? undefined
            : () =>
                updateList(
                  PROJECTS_KEY,
                  moveProjectToEnd(sortedProjects, index),
                )
        }
      />
    );
  };

  return (
    <div className="projects-container">
      <div className="projects-filter">
        {(Object.keys(PROJECT_COLOURS) as Category[]).map((category) => (
          <EmojiCheckbox
            key={category}
            emoji={category}
            isChecked={filterCategories.includes(category)}
            onChange={() =>
              updateFilterCategories(
                category,
                filterCategories.includes(category) ? 'remove' : 'add',
              )
            }
            label={`Filter by ${category}`}
          />
        ))}
        <button
          className="icon ghost"
          style={{ marginInlineEnd: '8px' }}
          onClick={() => setFilterCategories([])}
        >
          <XIcon width=".6em" colour="var(--body-colour-mid)" />
        </button>
      </div>
      <YearTabs
        years={years}
        selectedYear={selectedYear}
        onSelectYear={selectYear}
      >
        {loading ? (
          <ProjectsSkeleton />
        ) : (
          <div className="project-sections">
            <ProjectList
              className="project-queue"
              projects={findShownProjects('in_progress')}
              filter={filterCategories}
              renderProject={renderProject}
            />
            <div className="future-projects">
              <ProjectList
                className="ready-projects"
                projects={findShownProjects('ready')}
                filter={filterCategories}
                renderProject={renderProject}
              />
              {isThisYearSelected && <AddProjectForm />}
            </div>
            <ProjectList
              className="done-projects"
              projects={findShownProjects('done')}
              filter={filterCategories}
              renderProject={renderProject}
            />
          </div>
        )}
      </YearTabs>
    </div>
  );
}
