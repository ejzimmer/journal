import { ProjectDetails, PROJECTS_KEY } from '../../types';
import {
  isProjectAtEnd,
  isProjectAtStart,
  moveProjectToEnd,
  moveProjectToStart,
} from './utils';

const createProjects = (
  statuses: ProjectDetails['status'][],
): ProjectDetails[] =>
  statuses.map((status, index) => ({
    id: `project-${index}`,
    parentId: PROJECTS_KEY,
    description: `Project ${index}`,
    category: '🧶',
    status,
    position: index,
  }));

const getIds = (projects: ProjectDetails[]) =>
  projects.map((project) => project.id);

describe('moveProjectToStart', () => {
  describe('on an in progress project', () => {
    it('moves it before the first in progress project', () => {
      const projects = createProjects([
        'ready',
        'in_progress',
        'ready',
        'in_progress',
      ]);

      expect(getIds(moveProjectToStart(projects, 3))).toEqual([
        'project-0',
        'project-3',
        'project-1',
        'project-2',
      ]);
    });

    it('renumbers positions', () => {
      const projects = createProjects(['in_progress', 'ready', 'in_progress']);

      expect(
        moveProjectToStart(projects, 2).map((project) => project.position),
      ).toEqual([0, 1, 2]);
    });
  });
});

describe('moveProjectToEnd', () => {
  describe('on a ready project', () => {
    it('moves it after the last ready project', () => {
      const projects = createProjects([
        'ready',
        'done',
        'ready',
        'in_progress',
      ]);

      expect(getIds(moveProjectToEnd(projects, 0))).toEqual([
        'project-1',
        'project-2',
        'project-0',
        'project-3',
      ]);
    });

    it('treats a project with no status as ready', () => {
      const projects = createProjects(['ready', undefined, 'done']);

      expect(getIds(moveProjectToEnd(projects, 0))).toEqual([
        'project-1',
        'project-0',
        'project-2',
      ]);
    });
  });
});

describe('isProjectAtStart', () => {
  describe('for an in progress project', () => {
    it('is true when no in progress project comes before it', () => {
      const projects = createProjects(['ready', 'in_progress', 'in_progress']);

      expect(isProjectAtStart(projects, 1)).toBe(true);
    });

    it('is false when an in progress project comes before it', () => {
      const projects = createProjects(['in_progress', 'ready', 'in_progress']);

      expect(isProjectAtStart(projects, 2)).toBe(false);
    });
  });
});

describe('isProjectAtEnd', () => {
  describe('for a ready project', () => {
    it('is true when no ready project comes after it', () => {
      const projects = createProjects([
        'ready',
        'ready',
        'in_progress',
        'done',
      ]);

      expect(isProjectAtEnd(projects, 1)).toBe(true);
    });

    it('is false when a ready project comes after it', () => {
      const projects = createProjects(['ready', 'done', 'ready']);

      expect(isProjectAtEnd(projects, 0)).toBe(false);
    });
  });
});

describe('moving a project with gaps in the stored positions', () => {
  const projects: ProjectDetails[] = [
    { ...createProjects(['in_progress'])[0], position: 2 },
    { ...createProjects(['ready'])[0], id: 'project-gap', position: 7 },
    { ...createProjects(['in_progress'])[0], id: 'project-move', position: 9 },
  ];

  it('moves by list order rather than stored position', () => {
    expect(getIds(moveProjectToStart(projects, 2))).toEqual([
      'project-move',
      'project-0',
      'project-gap',
    ]);
  });

  it('closes the gaps when it renumbers', () => {
    expect(
      moveProjectToStart(projects, 2).map((project) => project.position),
    ).toEqual([0, 1, 2]);
  });
});
