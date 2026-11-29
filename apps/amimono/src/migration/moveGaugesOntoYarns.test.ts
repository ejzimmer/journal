import { Database } from 'firebase/database';
import {
  mockUpdate,
  resetMockDatabase,
  setMockServerData,
} from 'shared/localFirst/firebaseDatabaseTestUtils';
import { moveGaugesOntoYarns } from './moveGaugesOntoYarns';

jest.mock(
  'firebase/database',
  () =>
    jest.requireActual('shared/localFirst/firebaseDatabaseTestUtils')
      .firebaseDatabaseMock,
);

const database = {} as Database;
const gauge = { stitches: 22, rows: 30, needleMm: 4 };

function setProjects(projects: Record<string, object>) {
  setMockServerData({ v2: { amimono: { projects } } });
}

describe('moving project gauges onto yarns', () => {
  beforeEach(() => {
    resetMockDatabase();
    mockUpdate.mockClear();
    let uuid = 0;
    jest
      .spyOn(crypto, 'randomUUID')
      .mockImplementation(() => `00000000-0000-0000-0000-00000000000${++uuid}`);
  });

  describe('when a project with a gauge has yarns', () => {
    it('copies the gauge onto every yarn and removes it from the project', async () => {
      setProjects({
        cardi: {
          id: 'cardi',
          gauge,
          yarns: { tweed: { id: 'tweed' }, mohair: { id: 'mohair' } },
        },
      });

      await moveGaugesOntoYarns(database);

      expect(mockUpdate).toHaveBeenCalledWith({
        'cardi/yarns/tweed/gauges': {
          '00000000-0000-0000-0000-000000000001': {
            ...gauge,
            id: '00000000-0000-0000-0000-000000000001',
            position: 1,
          },
        },
        'cardi/yarns/mohair/gauges': {
          '00000000-0000-0000-0000-000000000002': {
            ...gauge,
            id: '00000000-0000-0000-0000-000000000002',
            position: 1,
          },
        },
        'cardi/gauge': null,
      });
    });
  });

  describe('when a project with a gauge has no yarns', () => {
    it('adds an unnamed yarn holding the gauge', async () => {
      setProjects({ hat: { id: 'hat', gauge } });

      await moveGaugesOntoYarns(database);

      expect(mockUpdate).toHaveBeenCalledWith({
        'hat/yarns/00000000-0000-0000-0000-000000000001': {
          id: '00000000-0000-0000-0000-000000000001',
          name: '',
          position: 1,
          gauges: {
            '00000000-0000-0000-0000-000000000002': {
              ...gauge,
              id: '00000000-0000-0000-0000-000000000002',
              position: 1,
            },
          },
        },
        'hat/gauge': null,
      });
    });
  });

  describe('when no project has a gauge of its own', () => {
    it('saves nothing', async () => {
      setProjects({ hat: { id: 'hat', yarns: { tweed: { id: 'tweed' } } } });

      await moveGaugesOntoYarns(database);

      expect(mockUpdate).not.toHaveBeenCalled();
    });
  });
});
