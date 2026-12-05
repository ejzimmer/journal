import { Database } from 'firebase/database';
import {
  mockUpdate,
  resetMockDatabase,
  setMockServerData,
} from 'shared/localFirst/firebaseDatabaseTestUtils';
import { PatternGauge, StepGaugeIds } from '../patterns/types';
import { moveGaugesIntoList } from './moveGaugesIntoList';

jest.mock(
  'firebase/database',
  () =>
    jest.requireActual('shared/localFirst/firebaseDatabaseTestUtils')
      .firebaseDatabaseMock,
);

const database = {} as Database;

const BODY_GAUGE = { stitches: 22, rows: 29, needleMm: 4.5, yarn: 'grey' };
const SLEEVE_GAUGE = { stitches: 24, rows: 31, needleMm: 4 };

function setCustomPatterns(customPatterns: object) {
  setMockServerData({ v2: { amimono: { customPatterns } } });
}

function findUpdates(): Record<string, unknown> {
  return mockUpdate.mock.calls[0][0];
}

function listUpdatedGauges(patternId: string) {
  return Object.values(
    findUpdates()[`${patternId}/gauges`] as Record<string, PatternGauge>,
  );
}

describe('moving pattern gauges into a list', () => {
  beforeEach(() => {
    resetMockDatabase();
    mockUpdate.mockClear();
  });

  describe('when a pattern has a body and a sleeve gauge', () => {
    beforeEach(async () => {
      setCustomPatterns({
        hooded: { id: 'hooded', gauge: BODY_GAUGE, sleeveGauge: SLEEVE_GAUGE },
      });
      await moveGaugesIntoList(database);
    });

    it('lists the body gauge first and the sleeve gauge second', () => {
      expect(
        listUpdatedGauges('hooded').map(({ id, ...gauge }) => gauge),
      ).toEqual([
        { ...BODY_GAUGE, position: 1 },
        { ...SLEEVE_GAUGE, position: 2 },
      ]);
    });

    it('knits every sleeve step in the sleeve gauge', () => {
      const sleeveGauge = listUpdatedGauges('hooded').find(
        ({ position }) => position === 2,
      );
      const stepGauges = findUpdates()['hooded/stepGauges'] as StepGaugeIds;

      expect(new Set(Object.values(stepGauges.sleeves ?? {}))).toEqual(
        new Set([sleeveGauge?.id]),
      );
    });

    it('removes the old gauges', () => {
      expect(findUpdates()).toMatchObject({
        'hooded/gauge': null,
        'hooded/sleeveGauge': null,
      });
    });
  });

  describe('when a pattern has only a body gauge', () => {
    it('makes it the only gauge', async () => {
      setCustomPatterns({ plain: { id: 'plain', gauge: BODY_GAUGE } });

      await moveGaugesIntoList(database);

      expect(listUpdatedGauges('plain')).toHaveLength(1);
      expect(findUpdates()['plain/stepGauges']).toBeNull();
    });
  });

  describe('when every pattern already has a gauge list', () => {
    it('changes nothing', async () => {
      setCustomPatterns({ listed: { id: 'listed', gauges: {} } });

      await moveGaugesIntoList(database);

      expect(mockUpdate).not.toHaveBeenCalled();
    });
  });
});
