import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AddYarnPicker } from './AddYarnPicker';

const RAVELRY_YARNS = [
  { id: 1, name: 'Malabrigo Rios' },
  { id: 2, name: 'Malabrigo Mechita' },
];

function mockRavelrySearch() {
  jest
    .spyOn(global, 'fetch')
    .mockResolvedValue(new Response(JSON.stringify({ yarns: RAVELRY_YARNS })));
}

describe('AddYarnPicker', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('when the user types a yarn name', () => {
    it('offers the typed name above the Ravelry yarns', async () => {
      const user = userEvent.setup();
      mockRavelrySearch();
      render(<AddYarnPicker onAdd={jest.fn()} />);

      await user.type(screen.getByRole('combobox'), 'mala');

      await screen.findByRole('option', { name: 'Malabrigo Rios' });

      expect(
        screen.getAllByRole('option').map((option) => option.textContent),
      ).toEqual(['mala', 'Malabrigo Rios', 'Malabrigo Mechita']);
    });

    describe('and picks a Ravelry yarn', () => {
      it('adds a yarn with its name and Ravelry id', async () => {
        const user = userEvent.setup();
        mockRavelrySearch();
        const onAdd = jest.fn();
        render(<AddYarnPicker onAdd={onAdd} />);

        await user.type(screen.getByRole('combobox'), 'mala');
        await user.click(
          await screen.findByRole('option', { name: 'Malabrigo Rios' }),
        );

        expect(onAdd).toHaveBeenCalledWith({
          name: 'Malabrigo Rios',
          ravelryId: 1,
        });
      });
    });

    describe('and picks the typed name', () => {
      it('adds a yarn with that name', async () => {
        const user = userEvent.setup();
        mockRavelrySearch();
        const onAdd = jest.fn();
        render(<AddYarnPicker onAdd={onAdd} />);

        await user.type(screen.getByRole('combobox'), 'Grandma');
        await user.click(screen.getByRole('option', { name: 'Grandma' }));

        expect(onAdd).toHaveBeenCalledWith({ name: 'Grandma' });
      });

      it('empties the picker for the next yarn', async () => {
        const user = userEvent.setup();
        mockRavelrySearch();
        render(<AddYarnPicker onAdd={jest.fn()} />);

        await user.type(screen.getByRole('combobox'), 'Grandma');
        await user.click(screen.getByRole('option', { name: 'Grandma' }));

        expect(screen.getByRole('combobox')).toHaveValue('');
      });
    });
  });
});
