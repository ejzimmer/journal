import { useMemo, useState } from 'react';
import { useStorageContext } from 'shared/FirebaseContext';

import './index.css';
import { Project } from './Project';
import { AddProjectForm } from './AddProjectForm';
import {
  Category,
  categories,
  ProjectDetails,
  PROJECTS_KEY,
  ProjectStatus,
} from '../../types';
import { sortByPosition } from 'shared/drag-and-drop/utils';
import {
  getStatus,
  moveProjectToEndOfList,
  moveProjectToTop,
  reorderProjects,
} from './utils';
import { useProjectProgress } from './useProjectProgress';
import { ProjectList } from './ProjectList';
import { ProjectsSkeleton } from './ProjectsSkeleton';
import { ProjectsFilter } from './ProjectsFilter';
import { YearTabs } from 'shared/controls/YearTabs';
import {
  getCompletionYear,
  updateCompletionDate,
  useItemYears,
} from 'shared/years';

const isProjectDone = (project: ProjectDetails) =>
  getStatus(project) === 'done';

export function Projects() {
  const [filterCategories, setFilterCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');

  const { useValue, updateList, deleteItem } = useStorageContext();

  const { value, loading } =
    useValue<Record<string, ProjectDetails>>(PROJECTS_KEY);
  const sortedProjects = useMemo(
    () => sortByPosition(value ? Object.values(value) : []),
    [value],
  );
  useProjectProgress(sortedProjects, loading);

  const {
    years,
    selectedYear,
    selectYear,
    isThisYearSelected,
    isInSelectedYear,
  } = useItemYears(sortedProjects, isProjectDone, getCompletionYear);

  const yearProjects = sortedProjects.filter(isInSelectedYear);
  const findShownProjects = (status: ProjectStatus) =>
    yearProjects.filter((project) => getStatus(project) === status);

  const usedCategories = (categories as Category[]).filter((category) =>
    yearProjects.some((project) => project.category === category),
  );
  const checkedCategories = filterCategories.filter((category) =>
    usedCategories.includes(category),
  );
  const searchTerm = search.trim().toLowerCase();
  const matchesSearch = (project: ProjectDetails) =>
    [
      project.description,
      ...Object.values(project.subtasks ?? {}).map(
        (subtask) => subtask.description,
      ),
    ].some((text) => text.toLowerCase().includes(searchTerm));
  const isProjectVisible = (project: ProjectDetails) =>
    (!checkedCategories.length ||
      checkedCategories.includes(project.category)) &&
    matchesSearch(project);

  const renderProject = (project: ProjectDetails) => {
    const index = sortedProjects.indexOf(project);
    const moveToEndOfList = (updatedProject: ProjectDetails) =>
      updateList(
        PROJECTS_KEY,
        moveProjectToEndOfList(sortedProjects, index, updatedProject),
      );

    return (
      <Project
        project={project}
        onDelete={() => {
          updateList(PROJECTS_KEY, reorderProjects(sortedProjects, index));
          deleteItem(PROJECTS_KEY, project);
        }}
        onMove={(status, place) => {
          if (status === getStatus(project) && place === 'start') {
            updateList(PROJECTS_KEY, moveProjectToTop(sortedProjects, index));
          } else {
            moveToEndOfList(
              updateCompletionDate({ ...project, status }, status === 'done'),
            );
          }
        }}
        onChangeDone={(isDone) =>
          moveToEndOfList(
            updateCompletionDate(
              { ...project, status: isDone ? 'done' : 'ready' },
              isDone,
            ),
          )
        }
      />
    );
  };

  return (
    <div className="projects-container">
      <ProjectsFilter
        categories={usedCategories}
        checkedCategories={checkedCategories}
        onChangeCategories={setFilterCategories}
        search={search}
        onChangeSearch={setSearch}
      />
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
              isVisible={isProjectVisible}
              renderProject={renderProject}
            />
            <div className="future-projects">
              <ProjectList
                className="ready-projects"
                projects={findShownProjects('ready')}
                isVisible={isProjectVisible}
                renderProject={renderProject}
              />
              {isThisYearSelected && <AddProjectForm />}
            </div>
            <ProjectList
              className="done-projects"
              projects={findShownProjects('done')}
              isVisible={isProjectVisible}
              renderProject={renderProject}
            />
          </div>
        )}
      </YearTabs>
    </div>
  );
}
