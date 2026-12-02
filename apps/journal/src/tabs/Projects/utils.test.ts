import { ProjectDetails, PROJECTS_KEY } from '../../types';
import { moveProjectToEndOfList, moveProjectToTop } from './utils';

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

describe('moveProjectToTop', () => {
  it('moves the project before the first project with the same status', () => {
    const projects = createProjects([
      'ready',
      'in_progress',
      'ready',
      'in_progress',
    ]);

    expect(getIds(moveProjectToTop(projects, 3))).toEqual([
      'project-0',
      'project-3',
      'project-1',
      'project-2',
    ]);
  });

  it('renumbers positions', () => {
    const projects = createProjects(['in_progress', 'ready', 'in_progress']);

    expect(
      moveProjectToTop(projects, 2).map((project) => project.position),
    ).toEqual([0, 1, 2]);
  });

  describe('with gaps in the stored positions', () => {
    const projects: ProjectDetails[] = [
      { ...createProjects(['in_progress'])[0], position: 2 },
      { ...createProjects(['ready'])[0], id: 'project-gap', position: 7 },
      {
        ...createProjects(['in_progress'])[0],
        id: 'project-move',
        position: 9,
      },
    ];

    it('moves by list order rather than stored position', () => {
      expect(getIds(moveProjectToTop(projects, 2))).toEqual([
        'project-move',
        'project-0',
        'project-gap',
      ]);
    });

    it('closes the gaps when it renumbers', () => {
      expect(
        moveProjectToTop(projects, 2).map((project) => project.position),
      ).toEqual([0, 1, 2]);
    });
  });
});

describe('moveProjectToEndOfList', () => {
  describe('when the updated project has a new status', () => {
    it('puts it after the last project with that status', () => {
      const projects = createProjects([
        'ready',
        'in_progress',
        'ready',
        'done',
      ]);

      const moved = moveProjectToEndOfList(projects, 0, {
        ...projects[0],
        status: 'in_progress',
      });

      expect(getIds(moved)).toEqual([
        'project-1',
        'project-0',
        'project-2',
        'project-3',
      ]);
      expect(moved[1].status).toBe('in_progress');
    });
  });

  describe('when no other project has that status', () => {
    it('puts it first', () => {
      const projects = createProjects(['ready', 'ready']);

      expect(
        getIds(
          moveProjectToEndOfList(projects, 1, {
            ...projects[1],
            status: 'done',
          }),
        ),
      ).toEqual(['project-1', 'project-0']);
    });
  });

  describe('when the updated project has no status', () => {
    it('treats it as ready', () => {
      const projects = createProjects(['in_progress', 'ready', 'done']);

      expect(
        getIds(
          moveProjectToEndOfList(projects, 0, {
            ...projects[0],
            status: undefined,
          }),
        ),
      ).toEqual(['project-1', 'project-0', 'project-2']);
    });
  });

  it('renumbers positions', () => {
    const projects = createProjects(['in_progress', 'ready', 'done']);

    expect(
      moveProjectToEndOfList(projects, 0, {
        ...projects[0],
        status: 'ready',
      }).map((project) => project.position),
    ).toEqual([0, 1, 2]);
  });
});
