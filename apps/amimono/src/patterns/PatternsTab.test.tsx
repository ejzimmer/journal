import { render, screen, within } from '@testing-library/react';
import userEvent, { UserEvent } from '@testing-library/user-event';
import { FirebaseContext } from 'shared/FirebaseContext';
import { createMockFirebaseContext } from 'shared/mockFirebase';

import { PatternsTab } from './PatternsTab';
import {
  BodyMeasurements,
  CUSTOM_PATTERNS_KEY,
  CustomPattern,
  PATTERN_BLOCKS_KEY,
  PatternBlock,
} from './types';

const bodyMeasurements: Record<string, BodyMeasurements> = {
  erin: {
    id: 'erin',
    name: 'erin',
    measurements: {
      bust: 101.5,
      waist: 86,
      hips: 105,
      waistToHip: 28,
      biceps: 29,
      wrist: 16,
      wristToUnderarm: 50,
      hoodHeight: 32,
      hoodDepth: 47,
      neckToBackOfHead: 7,
      neckWidth: 21,
    },
  },
};

const patternBlocks: Record<string, PatternBlock> = {
  pullover: {
    id: 'pullover',
    name: 'Pullover',
    basedOn: { type: 'bodyMeasurements', id: 'erin' },
    measurements: {
      bust: { easeCm: 5 },
      waist: { easeCm: 12.5 },
      hips: { easeCm: 10 },
      biceps: { easeCm: 5 },
      wrist: { easeCm: 7.5 },
      hoodHeight: { easeCm: 5 },
      hoodDepth: { easeCm: 10 },
      crossChest: { totalCm: 43 },
      armholeDepth: { totalCm: 23 },
      hemToArmhole: { totalCm: 41 },
      hoodWidth: { totalCm: 33 },
      capTopPercent: { totalCm: 30 },
    },
  },
  cardigan: {
    id: 'cardigan',
    name: 'Cardigan',
    basedOn: { type: 'block', id: 'pullover' },
    measurements: { hemToArmhole: { totalCm: 38 } },
  },
  sketch: {
    id: 'sketch',
    name: 'Sketch',
    basedOn: { type: 'bodyMeasurements', id: 'erin' },
    measurements: { bust: { easeCm: 5 } },
  },
};

const customPatterns: Record<string, CustomPattern> = {
  hooded: {
    id: 'hooded',
    name: 'Hooded pullover',
    basedOn: { type: 'block', id: 'pullover' },
    gauges: {
      body: {
        id: 'body',
        position: 1,
        stitches: 22,
        rows: 29,
        needleMm: 4.5,
        yarn: 'grey',
      },
      sleeves: {
        id: 'sleeves',
        position: 2,
        stitches: 24,
        rows: 31,
        needleMm: 4,
        stitchPattern: 'moss stitch',
      },
    },
    stepGauges: { sleeves: { castOn: 'sleeves' } },
  },
};

function renderPatternsTab() {
  const user = userEvent.setup();
  render(
    <FirebaseContext.Provider
      value={createMockFirebaseContext({
        bodyMeasurements,
        [PATTERN_BLOCKS_KEY]: patternBlocks,
        [CUSTOM_PATTERNS_KEY]: customPatterns,
      })}
    >
      <PatternsTab />
    </FirebaseContext.Provider>,
  );
  return { user };
}

function getMeasurement(label: string) {
  return screen.getByRole<HTMLInputElement>('spinbutton', { name: label });
}

async function replaceMeasurement(user: UserEvent, label: string, cm: string) {
  await user.clear(getMeasurement(label));
  await user.type(getMeasurement(label), cm);
}

async function saveAsNew(user: UserEvent, buttonLabel: string, name: string) {
  await user.click(screen.getByRole('button', { name: buttonLabel }));
  await user.type(screen.getByRole('textbox', { name: 'Name' }), name);
  await user.click(screen.getByRole('button', { name: buttonLabel }));
}

function getFirstStep(pieceName: string) {
  const pattern = screen.getByRole('region', { name: 'Written pattern' });
  const piece = within(pattern).getByRole('region', { name: pieceName });
  return within(piece).getAllByRole('listitem')[0];
}

describe('PatternsTab', () => {
  describe('body measurements', () => {
    it('shows the first saved person', () => {
      renderPatternsTab();

      expect(
        screen.getByRole('combobox', { name: 'Body measurements' }),
      ).toHaveDisplayValue('erin');
      expect(getMeasurement('Bust')).toHaveValue(101.5);
    });

    describe('when a new person is saved with a name', () => {
      it('selects them', async () => {
        const { user } = renderPatternsTab();
        await user.selectOptions(
          screen.getByRole('combobox', { name: 'Body measurements' }),
          'New person',
        );

        await user.type(getMeasurement('Bust'), '90');
        await saveAsNew(user, 'Save person', 'Kelly');

        expect(
          screen.getByRole('combobox', { name: 'Body measurements' }),
        ).toHaveDisplayValue('Kelly');
        expect(getMeasurement('Bust')).toHaveValue(90);
      });
    });

    describe('when a saved person is updated', () => {
      it('changes the body measurements their blocks start from', async () => {
        const { user } = renderPatternsTab();

        await replaceMeasurement(user, 'Bust', '110');
        await user.click(screen.getByRole('button', { name: 'Update' }));
        await user.click(screen.getByRole('tab', { name: 'Blocks' }));
        await user.selectOptions(
          screen.getByRole('combobox', { name: 'Blocks' }),
          'Pullover',
        );

        expect(getMeasurement('Bust')).toHaveValue(115);
      });
    });
  });

  describe('blocks', () => {
    async function openBlock(user: UserEvent, name: string) {
      await user.click(screen.getByRole('tab', { name: 'Blocks' }));
      await user.selectOptions(
        screen.getByRole('combobox', { name: 'Blocks' }),
        name,
      );
    }

    describe('based on body measurements', () => {
      it('totals the body measurement and the ease', async () => {
        const { user } = renderPatternsTab();
        await openBlock(user, 'Pullover');

        expect(getMeasurement('Bust')).toHaveValue(106.5);
      });

      describe('when the ease changes', () => {
        it('moves the total with it', async () => {
          const { user } = renderPatternsTab();
          await openBlock(user, 'Pullover');

          await replaceMeasurement(user, 'Bust ease', '8');

          expect(getMeasurement('Bust')).toHaveValue(109.5);
        });
      });

      describe('when the total is typed over', () => {
        it('keeps the typed total', async () => {
          const { user } = renderPatternsTab();
          await openBlock(user, 'Pullover');

          await replaceMeasurement(user, 'Bust', '120');
          await replaceMeasurement(user, 'Bust ease', '8');

          expect(getMeasurement('Bust')).toHaveValue(120);
        });

        it('marks it as changed', async () => {
          const { user } = renderPatternsTab();
          await openBlock(user, 'Pullover');

          await replaceMeasurement(user, 'Bust', '120');

          expect(getMeasurement('Bust')).toHaveClass('changed');
        });
      });

      describe('when a measurement with no body measurement is typed in', () => {
        it('doesn’t mark it as changed', async () => {
          const { user } = renderPatternsTab();
          await openBlock(user, 'Pullover');

          await replaceMeasurement(user, 'Cross chest', '45');

          expect(getMeasurement('Cross chest')).toHaveValue(45);
          expect(getMeasurement('Cross chest')).not.toHaveClass('changed');
        });
      });
    });

    describe('based on another block', () => {
      it('shows the base block’s measurements', async () => {
        const { user } = renderPatternsTab();
        await openBlock(user, 'Cardigan');

        expect(getMeasurement('Cross chest')).toHaveValue(43);
      });

      describe('when a measurement is changed', () => {
        it('marks it as changed', async () => {
          const { user } = renderPatternsTab();
          await openBlock(user, 'Cardigan');

          await replaceMeasurement(user, 'Cross chest', '45');

          expect(getMeasurement('Cross chest')).toHaveClass('changed');
        });

        describe('and then reset', () => {
          it('goes back to the base block’s measurement', async () => {
            const { user } = renderPatternsTab();
            await openBlock(user, 'Cardigan');
            await replaceMeasurement(user, 'Cross chest', '45');

            await user.click(
              screen.getByRole('button', { name: 'Reset cross chest' }),
            );

            expect(getMeasurement('Cross chest')).toHaveValue(43);
            expect(getMeasurement('Cross chest')).not.toHaveClass('changed');
          });
        });
      });

      describe('when the base block is updated', () => {
        it('follows the update', async () => {
          const { user } = renderPatternsTab();
          await openBlock(user, 'Pullover');

          await replaceMeasurement(user, 'Cross chest', '46');
          await user.click(screen.getByRole('button', { name: 'Update' }));
          await openBlock(user, 'Cardigan');

          expect(getMeasurement('Cross chest')).toHaveValue(46);
        });
      });
    });

    describe('when a block is saved as new', () => {
      it('bases the new block on the one it was saved from', async () => {
        const { user } = renderPatternsTab();
        await openBlock(user, 'Pullover');

        await saveAsNew(user, 'Save as new block', 'Fitted pullover');

        expect(
          screen.getByRole('combobox', { name: 'Blocks' }),
        ).toHaveDisplayValue('Fitted pullover');
        expect(screen.getByText('Based on Pullover')).toBeInTheDocument();
      });
    });
  });

  describe('patterns', () => {
    async function openPatterns(user: UserEvent) {
      await user.click(screen.getByRole('tab', { name: 'Patterns' }));
    }

    describe('when every measurement and gauge is filled in', () => {
      it('writes the pattern', async () => {
        const { user } = renderPatternsTab();

        await openPatterns(user);

        expect(getFirstStep('Back')).toHaveTextContent(
          'With 4.5mm needles and the grey yarn, cast on 128 sts.',
        );
        expect(getFirstStep('Sleeves (make 2)')).toHaveTextContent(
          'With 4mm needles, cast on 56 sts in moss stitch.',
        );
        expect(getFirstStep('Hood')).toHaveTextContent(
          'pick up and knit 36 sts along the right front neck edge',
        );
      });

      describe('and a measurement is changed', () => {
        it('rewrites the pattern', async () => {
          const { user } = renderPatternsTab();
          await openPatterns(user);

          await replaceMeasurement(user, 'Hips', '125');

          expect(getFirstStep('Back')).toHaveTextContent('cast on 136 sts');
        });
      });
    });

    describe('gauges', () => {
      describe('when a gauge is added', () => {
        it('asks for its yarn', async () => {
          const { user } = renderPatternsTab();
          await openPatterns(user);
          const gauges = screen.getByRole('region', { name: 'Gauges' });

          await user.click(
            within(gauges).getByRole('button', { name: 'Add gauge' }),
          );

          expect(
            within(gauges).getAllByRole('textbox', { name: 'Yarn' }),
          ).toHaveLength(2);
        });
      });

      describe('when a step’s gauge is changed', () => {
        it('rewrites the step in that gauge', async () => {
          const { user } = renderPatternsTab();
          await openPatterns(user);

          await user.click(
            within(getFirstStep('Back')).getByRole('button', {
              name: 'Gauge: stocking stitch, grey',
            }),
          );
          await user.click(
            screen.getByRole('menuitem', { name: 'moss stitch' }),
          );

          expect(getFirstStep('Back')).toHaveTextContent(
            'With 4mm needles, cast on 140 sts in moss stitch.',
          );
        });

        it('offers to update the pattern', async () => {
          const { user } = renderPatternsTab();
          await openPatterns(user);

          await user.click(
            within(getFirstStep('Back')).getByRole('button', {
              name: 'Gauge: stocking stitch, grey',
            }),
          );
          await user.click(
            screen.getByRole('menuitem', { name: 'moss stitch' }),
          );

          expect(
            screen.getByRole('button', { name: 'Update' }),
          ).toBeInTheDocument();
        });
      });
    });

    describe('when a new pattern is saved', () => {
      it('starts from its base block', async () => {
        const { user } = renderPatternsTab();
        await openPatterns(user);
        await user.selectOptions(
          screen.getByRole('combobox', { name: 'Patterns' }),
          'New pattern',
        );
        await user.selectOptions(
          screen.getByRole('combobox', { name: 'Based on' }),
          'Cardigan',
        );

        await saveAsNew(user, 'Save pattern', 'Striped cardigan');

        expect(
          screen.getByRole('combobox', { name: 'Patterns' }),
        ).toHaveDisplayValue('Striped cardigan');
        expect(getMeasurement('Hem to armhole')).toHaveValue(38);
      });
    });

    describe('when its base block has no value for a measurement', () => {
      describe('and one is typed in', () => {
        it('doesn’t mark it as changed', async () => {
          const { user } = renderPatternsTab();
          await openPatterns(user);
          await user.selectOptions(
            screen.getByRole('combobox', { name: 'Patterns' }),
            'New pattern',
          );
          await user.selectOptions(
            screen.getByRole('combobox', { name: 'Based on' }),
            'Sketch',
          );

          await replaceMeasurement(user, 'Cross chest', '45');

          expect(getMeasurement('Cross chest')).toHaveValue(45);
          expect(getMeasurement('Cross chest')).not.toHaveClass('changed');
        });
      });
    });
  });
});
