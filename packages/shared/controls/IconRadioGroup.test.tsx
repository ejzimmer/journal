import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ArrowDownIcon } from '../icons/ArrowDown';
import { ArrowUpIcon } from '../icons/ArrowUp';
import { IconRadioGroup } from './IconRadioGroup';

type Direction = 'down' | 'up';

const DIRECTIONS = [
  { value: 'down', label: 'Down', Icon: ArrowDownIcon },
  { value: 'up', label: 'Up', Icon: ArrowUpIcon },
] as const;

function renderDirections(onChange = jest.fn()) {
  render(
    <IconRadioGroup<Direction>
      label="Direction"
      options={DIRECTIONS}
      value="down"
      onChange={onChange}
      className="direction"
    />,
  );
  return onChange;
}

describe('IconRadioGroup', () => {
  it('names the group and each option', () => {
    renderDirections();

    const group = screen.getByRole('group', { name: 'Direction' });
    expect(group).toContainElement(screen.getByRole('radio', { name: 'Down' }));
    expect(group).toContainElement(screen.getByRole('radio', { name: 'Up' }));
  });

  it('checks the option matching the value', () => {
    renderDirections();

    expect(screen.getByRole('radio', { name: 'Down' })).toBeChecked();
  });

  describe('when another option is clicked', () => {
    it('reports its value', async () => {
      const onChange = renderDirections();

      await userEvent.click(screen.getByRole('radio', { name: 'Up' }));

      expect(onChange).toHaveBeenCalledWith('up');
    });
  });

  describe('when the pointer moves over an option', () => {
    it('shows its label in a tooltip', async () => {
      renderDirections();
      const tooltip = screen.getByText('Up');

      await userEvent.hover(screen.getByRole('radio', { name: 'Up' }));

      expect(tooltip).toBeVisible();
    });
  });
});
