import { Database } from 'firebase/database';
import {
  mockUpdate,
  resetMockDatabase,
  setMockServerData,
} from 'shared/localFirst/firebaseDatabaseTestUtils';
import { renameJumperData } from './renameJumperData';

jest.mock(
  'firebase/database',
  () =>
    jest.requireActual('shared/localFirst/firebaseDatabaseTestUtils')
      .firebaseDatabaseMock,
);

const database = {} as Database;

function setAmimonoData(amimono: object) {
  setMockServerData({ v2: { amimono } });
}

describe('renaming jumper data', () => {
  beforeEach(() => {
    resetMockDatabase();
    mockUpdate.mockClear();
  });

  describe('when blocks and patterns are saved under jumper names', () => {
    it('moves them to the pattern names', async () => {
      const block = { id: 'pullover', name: 'Pullover' };
      const pattern = { id: 'hooded', name: 'Hooded pullover' };
      setAmimonoData({
        jumperBlocks: { pullover: block },
        jumperPatterns: { hooded: pattern },
      });

      await renameJumperData(database);

      expect(mockUpdate).toHaveBeenCalledWith({
        'patternBlocks/pullover': block,
        jumperBlocks: null,
        'customPatterns/hooded': pattern,
        jumperPatterns: null,
      });
    });
  });

  describe('when a project links to a pattern by its jumper name', () => {
    it('links it by the custom pattern name', async () => {
      setAmimonoData({
        projects: {
          cardi: {
            id: 'cardi',
            pattern: { name: 'Hooded', jumperPatternId: 'hooded' },
          },
          hat: { id: 'hat', pattern: { name: 'Tam' } },
        },
      });

      await renameJumperData(database);

      expect(mockUpdate).toHaveBeenCalledWith({
        'projects/cardi/pattern/customPatternId': 'hooded',
        'projects/cardi/pattern/jumperPatternId': null,
      });
    });
  });

  describe('when nothing is saved under jumper names', () => {
    it('saves nothing', async () => {
      setAmimonoData({ customPatterns: { hooded: { id: 'hooded' } } });

      await renameJumperData(database);

      expect(mockUpdate).not.toHaveBeenCalled();
    });
  });
});
