import { screen, within } from '@testing-library/react';

import { findCard, renderHomePage } from '../homePageTestUtils';

const createSeed = (listKey: string, fields: Record<string, unknown> = {}) => ({
  projects: {
    hat: {
      id: 'hat',
      description: 'Hat',
      type: 'hat',
      subtasks: {
        brim: {
          id: 'brim',
          description: 'Brim',
          status: 'ready',
          position: 1,
        },
      },
      ...fields,
    },
  },
  lists: { [listKey]: { hat: { id: 'hat', position: 1 } } },
});

describe('starting a project', () => {
  describe('in a queue, before anything is ticked', () => {
    it('hides the start button once it is clicked', async () => {
      const { user } = renderHomePage(createSeed('priority'));
      const card = within(findCard('Hat'));
      await user.click(card.getByRole('button', { name: 'Expand project' }));
      const startButton = card.getByRole('button', { name: 'Start' });

      await user.click(startButton);

      expect(startButton).not.toBeInTheDocument();
    });

    it('hides the start button once a subtask is ticked', async () => {
      const { user } = renderHomePage(createSeed('portable'));
      const card = within(findCard('Hat'));
      await user.click(card.getByRole('button', { name: 'Expand project' }));
      const startButton = card.getByRole('button', { name: 'Start' });

      await user.click(card.getByRole('checkbox', { name: /^Brim/ }));

      expect(startButton).not.toBeInTheDocument();
    });
  });
});

describe('project notes', () => {
  describe('when a card is expanded', () => {
    it('shows the saved notes', async () => {
      const { user } = renderHomePage(
        createSeed('priority', { notes: 'Went down a needle size' }),
      );
      const card = within(findCard('Hat'));

      await user.click(card.getByRole('button', { name: 'Expand project' }));

      expect(card.getByRole('textbox', { name: 'Notes' })).toHaveValue(
        'Went down a needle size',
      );
    });

    it('saves notes typed in view mode', async () => {
      const { user } = renderHomePage(createSeed('priority'));
      const expandHat = () =>
        user.click(
          within(findCard('Hat')).getByRole('button', {
            name: 'Expand project',
          }),
        );

      await expandHat();
      await user.type(
        within(findCard('Hat')).getByRole('textbox', { name: 'Notes' }),
        'Brim in a contrast colour',
      );
      await user.tab();
      await user.click(screen.getByRole('tab', { name: 'Socks' }));
      await user.click(screen.getByRole('tab', { name: 'Projects' }));
      await expandHat();

      expect(
        within(findCard('Hat')).getByRole('textbox', { name: 'Notes' }),
      ).toHaveValue('Brim in a contrast colour');
    });
  });
});

describe('finishing a project', () => {
  describe('when the last subtask is ticked', () => {
    it('leaves the card bright while it is expanded', async () => {
      const { user } = renderHomePage(createSeed('priority'));
      const cardElement = findCard('Hat');
      const card = within(cardElement);
      await user.click(card.getByRole('button', { name: 'Expand project' }));

      await user.click(card.getByRole('checkbox', { name: /^Brim/ }));

      expect(cardElement).not.toHaveClass('dimmed');
    });

    it('dims the card once it is collapsed', async () => {
      const { user } = renderHomePage(createSeed('priority'));
      const cardElement = findCard('Hat');
      const card = within(cardElement);
      await user.click(card.getByRole('button', { name: 'Expand project' }));
      await user.click(card.getByRole('checkbox', { name: /^Brim/ }));

      await user.click(card.getByRole('button', { name: 'Collapse project' }));

      expect(cardElement).toHaveClass('dimmed');
    });
  });

  describe('when a subtask of a finished project is unticked', () => {
    it('brightens the card', async () => {
      const { user } = renderHomePage(
        createSeed('done', {
          subtasks: {
            brim: {
              id: 'brim',
              description: 'Brim',
              status: 'done',
              position: 1,
            },
          },
        }),
      );
      const cardElement = findCard('Hat');
      const card = within(cardElement);
      expect(cardElement).toHaveClass('dimmed');
      await user.click(card.getByRole('button', { name: 'Expand project' }));

      await user.click(card.getByRole('checkbox', { name: /^Brim/ }));
      await user.click(card.getByRole('button', { name: 'Collapse project' }));

      expect(cardElement).not.toHaveClass('dimmed');
    });
  });
});
