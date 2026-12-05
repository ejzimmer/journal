import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IconLink } from './IconLink';

function renderRavelryLink() {
  render(
    <IconLink label="Open on Ravelry" href="https://example.com">
      ↗
    </IconLink>,
  );
  return screen.getByRole('link', { name: 'Open on Ravelry' });
}

describe('IconLink', () => {
  it('opens its page in a new tab', () => {
    expect(renderRavelryLink()).toHaveAttribute('target', '_blank');
  });

  describe('when hovered', () => {
    it('shows its label as a tooltip', async () => {
      await userEvent.hover(renderRavelryLink());

      expect(screen.getByRole('tooltip')).toHaveTextContent('Open on Ravelry');
    });
  });
});
