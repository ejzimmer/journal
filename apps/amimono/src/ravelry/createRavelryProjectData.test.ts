import { createRavelryProjectData } from './createRavelryProjectData';
import { RavelryProjectUpload } from './types';

const upload: RavelryProjectUpload = {
  name: 'Telja',
  craft: 'knitting',
  pattern: { name: 'Telja Cardigan' },
  startedOn: '2026-09-01',
  finishedOn: '2026-11-20',
  gauge: { stitches: 22, rows: 30 },
  needleSizesMm: [4, 3.25],
  packs: [
    {
      yarnName: 'Felted Tweed',
      yarnId: 1234,
      colourway: 'Mineral',
      skeins: 1.5,
      dyeLot: '0917',
    },
    { yarnName: 'Leftover mohair', colourway: 'Pink', skeins: 0.5 },
  ],
  notes: 'Went down a needle size for the ribbing',
};

const lookups = { needleSizeIds: [9, 6], finishedStatusId: 2 };

describe('createRavelryProjectData', () => {
  it('fills in the project fields Ravelry expects', () => {
    expect(createRavelryProjectData(upload, lookups)).toEqual(
      expect.objectContaining({
        name: 'Telja',
        craft_id: 2,
        started: '2026-09-01',
        completed: '2026-11-20',
        project_status_id: 2,
        needle_sizes: [9, 6],
        notes: 'Went down a needle size for the ribbing',
      }),
    );
  });

  describe('gauge', () => {
    describe('when the project has a gauge', () => {
      it('sends it per 4 inches', () => {
        expect(createRavelryProjectData(upload, lookups)).toEqual(
          expect.objectContaining({
            gauge: 22,
            row_gauge: 30,
            gauge_divisor: 4,
          }),
        );
      });
    });

    describe('when the project has no gauge', () => {
      it('leaves the gauge divisor out', () => {
        const data = createRavelryProjectData(
          { ...upload, gauge: undefined },
          lookups,
        );

        expect(data).not.toHaveProperty('gauge_divisor');
      });
    });
  });

  describe('the pattern', () => {
    describe('when Ravelry has the pattern', () => {
      it('links the pattern by its id', () => {
        expect(
          createRavelryProjectData(upload, { ...lookups, patternId: 77 }),
        ).toEqual(expect.objectContaining({ pattern_id: 77 }));
      });
    });

    describe('when Ravelry does not have the pattern', () => {
      it('sends the pattern name as a personal pattern name', () => {
        expect(createRavelryProjectData(upload, lookups)).toEqual(
          expect.objectContaining({ personal_pattern_name: 'Telja Cardigan' }),
        );
      });
    });
  });

  describe('yarns', () => {
    it('sends one pack per colourway', () => {
      expect(createRavelryProjectData(upload, lookups).packs).toEqual([
        { yarn_id: 1234, colorway: 'Mineral', dye_lot: '0917', skeins: '1.5' },
        {
          personal_name: 'Leftover mohair',
          colorway: 'Pink',
          dye_lot: undefined,
          skeins: '0.5',
        },
      ]);
    });
  });
});
