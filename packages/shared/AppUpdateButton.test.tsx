import { act, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { AppUpdateButton } from './AppUpdateButton';
import { markUpdateReady } from './appUpdateStore';

describe('AppUpdateButton', () => {
  describe('when a new version takes over the page', () => {
    it('offers to update to it', () => {
      render(<AppUpdateButton tabListRef={createRef()} />);

      act(() => markUpdateReady());

      expect(
        screen.getByRole('button', { name: 'Update to the new version' }),
      ).toBeInTheDocument();
    });
  });
});
