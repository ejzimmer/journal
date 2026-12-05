import { findFirstGauge, getNeedleSizes } from './projectGauges';
import { Gauge, Yarn } from './types';

const createGauge = (id: string, needleMm: number, position = 1): Gauge => ({
  id,
  needleMm,
  position,
});

const createYarn = (id: string, position: number, gauges: Gauge[]): Yarn => ({
  id,
  name: id,
  position,
  gauges: Object.fromEntries(gauges.map((gauge) => [gauge.id, gauge])),
});

const project = {
  yarns: {
    mohair: createYarn('mohair', 2, [createGauge('lace', 4)]),
    tweed: createYarn('tweed', 1, [
      createGauge('rib', 3.25, 2),
      createGauge('stocking', 4, 1),
      { id: 'swatch', stitches: 22, position: 3 },
    ]),
  },
};

describe('project gauges', () => {
  describe('findFirstGauge', () => {
    it('finds the first gauge of the first yarn', () => {
      expect(findFirstGauge(project)?.id).toBe('stocking');
    });

    describe('when no yarn has a gauge', () => {
      it('finds nothing', () => {
        expect(
          findFirstGauge({ yarns: { tweed: createYarn('tweed', 1, []) } }),
        ).toBeUndefined();
      });
    });
  });

  describe('getNeedleSizes', () => {
    it('lists each needle size once, in gauge order', () => {
      expect(getNeedleSizes(project)).toEqual([4, 3.25]);
    });
  });
});
