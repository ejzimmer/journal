import { act, screen } from '@testing-library/react';
import { markUpdateReady } from 'shared/appUpdateStore';

import { renderHomePage } from './homePageTestUtils';

describe('updating the app', () => {
  describe('when a new version has taken over the page', () => {
    it('offers to update to it', () => {
      renderHomePage({});

      act(() => markUpdateReady());

      expect(
        screen.getByRole('button', { name: 'Update to the new version' }),
      ).toBeInTheDocument();
    });
  });
});
