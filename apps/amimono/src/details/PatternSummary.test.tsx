import { screen, within } from '@testing-library/react';
import { UserEvent } from '@testing-library/user-event';

import { findCard, renderHomePage } from '../homePageTestUtils';
import { CUSTOM_PATTERNS_KEY, CustomPattern } from '../patterns/types';

const customPatterns: Record<string, CustomPattern> = {
  aran: {
    id: 'aran',
    name: 'Aran pullover',
    basedOn: { type: 'block', id: 'pullover' },
  },
  hooded: {
    id: 'hooded',
    name: 'Hooded pullover',
    basedOn: { type: 'block', id: 'pullover' },
    measurements: {
      bust: 106.5,
      waist: 98.5,
      hips: 115,
      biceps: 34,
      wrist: 23.5,
      hoodHeight: 37,
      hoodDepth: 57,
      crossChest: 43,
      armholeDepth: 23,
      hemToArmhole: 41,
      hoodWidth: 33,
      capTopPercent: 30,
      neckWidth: 21,
      waistToHip: 28,
      wristToUnderarm: 50,
      neckToBackOfHead: 7,
    },
    gauge: { stitches: 22, rows: 29, needleMm: 4.5 },
    sleeveGauge: { stitches: 24, rows: 31, needleMm: 4 },
  },
};

const seed = {
  [CUSTOM_PATTERNS_KEY]: customPatterns,
  projects: {
    jumper: {
      id: 'jumper',
      description: 'Jumper',
      type: 'jumper',
      craft: 'knitting',
    },
  },
  lists: {
    priority: { jumper: { id: 'jumper', position: 1 } },
  },
};

async function openEditForm(user: UserEvent) {
  await user.click(
    within(findCard('Jumper')).getByRole('button', { name: 'Edit project' }),
  );
}

async function linkPattern(user: UserEvent, patternName: string) {
  await user.click(
    within(findCard('Jumper')).getByRole('button', { name: 'Expand project' }),
  );
  await openEditForm(user);
  await user.click(screen.getByRole('combobox', { name: 'Pattern' }));
  await user.click(screen.getByRole('option', { name: patternName }));
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
}

async function openDetails(user: UserEvent) {
  await user.click(
    within(findCard('Jumper')).getByRole('button', { name: 'Details' }),
  );
}

describe('a project linked to a saved custom pattern', () => {
  describe('in the project details', () => {
    it('opens the pattern on the Patterns tab', async () => {
      const { user } = renderHomePage(seed);
      await linkPattern(user, 'Hooded pullover');
      await openDetails(user);

      await user.click(screen.getByRole('link', { name: 'Hooded pullover' }));

      expect(
        await screen.findByRole('combobox', { name: 'Patterns' }),
      ).toHaveValue('hooded');
      expect(
        within(screen.getByRole('tablist', { name: 'Amimono' })).getByRole(
          'tab',
          { name: 'Patterns' },
        ),
      ).toHaveAttribute('aria-selected', 'true');
    });

    it('shows the written pattern in an overlay', async () => {
      const { user } = renderHomePage(seed);
      await linkPattern(user, 'Hooded pullover');
      await openDetails(user);

      await user.click(
        screen.getByRole('button', { name: 'Show written pattern' }),
      );

      const overlay = within(screen.getByRole('dialog'));
      expect(
        overlay.getByRole('heading', { name: 'Hooded pullover' }),
      ).toBeInTheDocument();
      expect(
        overlay.getByRole('region', { name: 'Written pattern' }),
      ).toBeInTheDocument();
    });
  });

  describe('when the project becomes socks', () => {
    it('keeps the pattern name as plain text', async () => {
      const { user } = renderHomePage(seed);
      await linkPattern(user, 'Hooded pullover');
      await openEditForm(user);
      const form = within(screen.getByRole('form', { name: 'Edit project' }));

      await user.click(form.getByRole('combobox', { name: 'Type' }));
      await user.click(form.getByRole('option', { name: 'Socks' }));
      await user.click(screen.getByRole('button', { name: 'Save changes' }));
      await openDetails(user);

      expect(
        within(findCard('Jumper')).getByText('Hooded pullover').tagName,
      ).toBe('SPAN');
    });
  });
});
