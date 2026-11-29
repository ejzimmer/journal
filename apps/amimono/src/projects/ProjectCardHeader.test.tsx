import { screen, within } from '@testing-library/react';

import { findCard, renderHomePage } from '../homePageTestUtils';

const seed = {
  projects: {
    cardigan: { id: 'cardigan', description: 'Cardigan', type: 'cardigan' },
  },
  lists: {
    priority: { cardigan: { id: 'cardigan', position: 1 } },
  },
};

describe('renaming a project', () => {
  describe('when a new name is entered', () => {
    it('shows the new name on the card', async () => {
      const { user } = renderHomePage(seed);

      await user.click(screen.getByRole('button', { name: 'Project name' }));
      const nameInput = screen.getByRole('textbox', { name: 'Project name' });
      await user.clear(nameInput);
      await user.type(nameInput, 'Telja{Enter}');

      expect(
        within(findCard('Telja')).getByRole('img', { name: 'Cardigan' }),
      ).toBeInTheDocument();
    });

    it('returns focus to the name', async () => {
      const { user } = renderHomePage(seed);

      await user.click(screen.getByRole('button', { name: 'Project name' }));
      await user.type(
        screen.getByRole('textbox', { name: 'Project name' }),
        '!{Enter}',
      );

      expect(
        screen.getByRole('button', { name: 'Project name' }),
      ).toHaveFocus();
    });
  });

  describe('when the name is cleared', () => {
    it('keeps the old name', async () => {
      const { user } = renderHomePage(seed);

      await user.click(screen.getByRole('button', { name: 'Project name' }));
      const nameInput = screen.getByRole('textbox', { name: 'Project name' });
      await user.clear(nameInput);
      await user.type(nameInput, '   {Enter}');

      expect(findCard('Cardigan')).toBeInTheDocument();
    });
  });

  describe('while the edit form is open', () => {
    it('keeps the new name when the form is saved', async () => {
      const { user } = renderHomePage(seed);
      const card = within(findCard('Cardigan'));
      await user.click(card.getByRole('button', { name: 'Expand project' }));
      await user.click(card.getByRole('button', { name: 'Edit project' }));

      await user.click(card.getByRole('button', { name: 'Project name' }));
      const nameInput = card.getByRole('textbox', { name: 'Project name' });
      await user.clear(nameInput);
      await user.type(nameInput, 'Telja{Enter}');
      await user.click(card.getByRole('button', { name: 'Save changes' }));

      expect(findCard('Telja')).toBeInTheDocument();
    });
  });
});
