import { cleanup, screen, within } from '@testing-library/react';
import { UserEvent } from '@testing-library/user-event';

import { findCard, renderHomePage } from '../homePageTestUtils';
import { CUSTOM_PATTERNS_KEY, CustomPattern } from '../patterns/types';
import { readPatternFile } from '../pdfPatterns/patternFileStorage';

jest.mock('../pdfPatterns/patternFileStorage', () => ({
  readPatternFile: jest.fn(),
  savePatternFile: jest.fn(),
}));

// pdf.js and the loading animation's SVG measurements don't work in jsdom.
jest.mock('../pdfPatterns/PdfPatternViewer', () => ({
  PdfPatternViewer: () => null,
}));
jest.mock('shared/loading', () => ({ Loading: () => null }));

const mockReadPatternFile = readPatternFile as jest.Mock;

beforeEach(() => {
  mockReadPatternFile.mockResolvedValue(null);
});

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
    gauges: {
      body: { id: 'body', position: 1, stitches: 22, rows: 29, needleMm: 4.5 },
    },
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

const linkedSeed = {
  ...seed,
  projects: {
    jumper: {
      ...seed.projects.jumper,
      pattern: { customPatternId: 'hooded', name: 'Hooded pullover' },
    },
  },
};

async function openWrittenPattern(user: UserEvent, projectName = 'Jumper') {
  const card = findCard(projectName);
  await user.click(
    await within(card).findByRole('button', { name: 'Show pattern' }),
  );
  return within(screen.getByRole('dialog'));
}

function findCurrentStep(overlay: ReturnType<typeof within>) {
  const steps = overlay.getAllByRole('listitem');
  return steps.findIndex(
    (step: HTMLElement) => step.getAttribute('aria-current') === 'step',
  );
}

const twoJumpersSeed = {
  ...linkedSeed,
  projects: {
    ...linkedSeed.projects,
    secondJumper: {
      ...linkedSeed.projects.jumper,
      id: 'secondJumper',
      description: 'Second jumper',
    },
  },
  lists: {
    priority: {
      ...seed.lists.priority,
      secondJumper: { id: 'secondJumper', position: 2 },
    },
  },
};

async function linkPattern(user: UserEvent, patternName: string) {
  await user.click(
    within(findCard('Jumper')).getByRole('button', { name: 'Expand project' }),
  );
  await openEditForm(user);
  await user.click(screen.getByRole('combobox', { name: 'Pattern' }));
  await user.click(screen.getByRole('option', { name: patternName }));
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
}

describe('a project linked to a saved custom pattern', () => {
  describe('in the project drawer', () => {
    it('opens the pattern on the Patterns tab', async () => {
      const { user } = renderHomePage(seed);
      await linkPattern(user, 'Hooded pullover');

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
  });

  describe('on the project card', () => {
    const pdf = new File(['%PDF'], 'Pressed Flowers.pdf', {
      type: 'application/pdf',
    });
    const seedWithPdf = {
      ...linkedSeed,
      projects: {
        jumper: {
          ...linkedSeed.projects.jumper,
          pattern: {
            ...linkedSeed.projects.jumper.pattern,
            pdfFileName: 'Pressed Flowers.pdf',
          },
        },
      },
    };

    async function openPatternFromCard(user: UserEvent) {
      await user.click(
        await within(findCard('Jumper')).findByRole('button', {
          name: 'Show pattern',
        }),
      );
      return within(screen.getByRole('dialog'));
    }

    describe('when the project has no PDF', () => {
      it('shows the written pattern in an overlay', async () => {
        const { user } = renderHomePage(linkedSeed);

        const overlay = await openPatternFromCard(user);

        expect(
          overlay.getByRole('heading', { name: 'Hooded pullover' }),
        ).toBeInTheDocument();
        expect(
          overlay.getByRole('region', { name: 'Written pattern' }),
        ).toBeInTheDocument();
      });
    });

    describe('when the project also has a PDF', () => {
      describe('on this device', () => {
        it('shows the PDF instead', async () => {
          mockReadPatternFile.mockResolvedValue(pdf);
          const { user } = renderHomePage(seedWithPdf);

          const overlay = await openPatternFromCard(user);

          expect(
            overlay.getByRole('heading', { name: 'Pressed Flowers' }),
          ).toBeInTheDocument();
        });
      });

      describe('only on another device', () => {
        it('shows the written pattern', async () => {
          const { user } = renderHomePage(seedWithPdf);

          const overlay = await openPatternFromCard(user);

          expect(
            overlay.getByRole('heading', { name: 'Hooded pullover' }),
          ).toBeInTheDocument();
        });
      });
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

      expect(
        within(findCard('Jumper')).getByText('Hooded pullover').tagName,
      ).toBe('SPAN');
    });
  });
});

describe('the written pattern overlay', () => {
  describe('when opened for the first time', () => {
    it('marks the first step as the current one', async () => {
      const { user } = renderHomePage(linkedSeed);

      const overlay = await openWrittenPattern(user);

      expect(findCurrentStep(overlay)).toBe(0);
    });
  });

  describe('moving through the steps', () => {
    it('moves to the next step with the down arrow', async () => {
      const { user } = renderHomePage(linkedSeed);
      const overlay = await openWrittenPattern(user);

      await user.keyboard('{ArrowDown}{ArrowDown}');

      expect(findCurrentStep(overlay)).toBe(2);
    });

    it('moves to the previous step with the up arrow', async () => {
      const { user } = renderHomePage(linkedSeed);
      const overlay = await openWrittenPattern(user);
      await user.keyboard('{ArrowDown}{ArrowDown}');

      await user.keyboard('{ArrowUp}');

      expect(findCurrentStep(overlay)).toBe(1);
    });

    it('moves from the last step of a piece to the first step of the next', async () => {
      const { user } = renderHomePage(linkedSeed);
      const overlay = await openWrittenPattern(user);
      const backStepCount = within(
        overlay.getByRole('region', { name: 'Back' }),
      ).getAllByRole('listitem').length;
      await user.click(overlay.getAllByRole('listitem')[backStepCount - 1]);

      await user.keyboard('{ArrowDown}');

      expect(
        within(
          overlay.getByRole('region', { name: 'Right front' }),
        ).getAllByRole('listitem')[0],
      ).toHaveAttribute('aria-current', 'step');
    });

    it('makes a clicked step the current one', async () => {
      const { user } = renderHomePage(linkedSeed);
      const overlay = await openWrittenPattern(user);

      await user.click(overlay.getAllByRole('listitem')[4]);

      expect(findCurrentStep(overlay)).toBe(4);
    });
  });

  describe('for two projects knitted from the same pattern', () => {
    it('keeps a current step for each project', async () => {
      const { user } = renderHomePage(twoJumpersSeed);
      const firstOverlay = await openWrittenPattern(user, 'Jumper');
      await user.keyboard('{ArrowDown}{ArrowDown}');
      await user.click(
        firstOverlay.getByRole('button', { name: 'close modal' }),
      );

      const secondOverlay = await openWrittenPattern(user, 'Second jumper');

      expect(findCurrentStep(secondOverlay)).toBe(0);
    });
  });

  describe('when the page is opened again', () => {
    describe('after the pattern was left open', () => {
      it('shows the pattern open at the current step', async () => {
        const { user, storage } = renderHomePage(linkedSeed);
        await openWrittenPattern(user);
        await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');

        cleanup();
        renderHomePage(linkedSeed, storage);

        expect(findCurrentStep(within(await screen.findByRole('dialog')))).toBe(
          3,
        );
      });
    });

    describe('after the pattern was closed', () => {
      it('shows the pattern closed', async () => {
        const { user, storage } = renderHomePage(linkedSeed);
        const overlay = await openWrittenPattern(user);
        await user.click(overlay.getByRole('button', { name: 'close modal' }));

        cleanup();
        renderHomePage(linkedSeed, storage);

        expect(screen.queryByRole('dialog')).toBeNull();
      });

      it('reopens the pattern at the current step', async () => {
        const { user, storage } = renderHomePage(linkedSeed);
        const overlay = await openWrittenPattern(user);
        await user.keyboard('{ArrowDown}');
        await user.click(overlay.getByRole('button', { name: 'close modal' }));

        cleanup();
        renderHomePage(linkedSeed, storage);
        await user.click(
          await screen.findByRole('button', { name: 'Show pattern' }),
        );

        expect(findCurrentStep(within(screen.getByRole('dialog')))).toBe(1);
      });
    });

    describe('on another device', () => {
      it('opens the pattern at the current step', async () => {
        const { user, storage } = renderHomePage(linkedSeed);
        await openWrittenPattern(user);
        await user.keyboard('{ArrowDown}{ArrowDown}');

        cleanup();
        localStorage.clear();
        renderHomePage(linkedSeed, storage);
        await openWrittenPattern(user);

        expect(findCurrentStep(within(screen.getByRole('dialog')))).toBe(2);
      });
    });
  });
});
