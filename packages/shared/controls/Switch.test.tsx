import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Switch } from './Switch';

type Direction = 'down' | 'up';

function renderDirectionSwitch(
  props: Partial<Parameters<typeof Switch<Direction>>[0]> = {},
) {
  const onChange = jest.fn();
  render(
    <Switch<Direction>
      label="Direction"
      options={['down', 'up']}
      value="down"
      onChange={onChange}
      name="direction"
      {...props}
    />,
  );
  return onChange;
}

describe('Switch', () => {
  it('names the group', () => {
    renderDirectionSwitch();

    expect(
      screen.getByRole('radiogroup', { name: 'Direction' }),
    ).toBeInTheDocument();
  });

  it('checks the option matching the value', () => {
    renderDirectionSwitch();

    expect(screen.getByRole('radio', { name: 'down' })).toBeChecked();
  });

  describe('when another option is clicked', () => {
    it('reports its value', async () => {
      const onChange = renderDirectionSwitch();

      await userEvent.click(screen.getByRole('radio', { name: 'up' }));

      expect(onChange).toHaveBeenCalledWith('up');
    });
  });

  describe('orientation', () => {
    describe('by default', () => {
      it('is horizontal', () => {
        renderDirectionSwitch();

        expect(screen.getByRole('radiogroup')).toHaveAttribute(
          'aria-orientation',
          'horizontal',
        );
      });
    });

    describe('when vertical', () => {
      it('says so', () => {
        renderDirectionSwitch({ orientation: 'vertical' });

        expect(screen.getByRole('radiogroup')).toHaveAttribute(
          'aria-orientation',
          'vertical',
        );
      });
    });
  });
});
