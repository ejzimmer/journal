import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  describe('with only a label', () => {
    it('uses the label as its name and its tooltip', async () => {
      render(<IconButton label="Add yarn">+</IconButton>);
      const button = screen.getByRole('button', { name: 'Add yarn' });

      await userEvent.hover(button);

      expect(screen.getByRole('tooltip')).toHaveTextContent('Add yarn');
      expect(button).toHaveAccessibleDescription('Add yarn');
    });
  });

  describe('with a separate tooltip', () => {
    it('keeps the label as its name and shows the tooltip text', async () => {
      render(
        <IconButton label="Reset heel for Sam to 30" tooltip="Reset to 30">
          ↺
        </IconButton>,
      );
      const button = screen.getByRole('button', {
        name: 'Reset heel for Sam to 30',
      });

      await userEvent.hover(button);

      expect(screen.getByRole('tooltip')).toHaveTextContent('Reset to 30');
    });
  });

  describe('when clicked inside a form', () => {
    it('does not submit the form unless it is a submit button', async () => {
      const submitForm = jest.fn((event) => event.preventDefault());
      render(
        <form onSubmit={submitForm}>
          <IconButton label="Cancel">×</IconButton>
          <IconButton label="Save" type="submit">
            ✓
          </IconButton>
        </form>,
      );

      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(submitForm).not.toHaveBeenCalled();

      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
      expect(submitForm).toHaveBeenCalledTimes(1);
    });
  });
});
