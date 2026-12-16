import { screen, within } from '@testing-library/react';
import { UserEvent } from '@testing-library/user-event';

import { findCard, renderHomePage } from '../homePageTestUtils';
import {
  readPatternFile,
  savePatternFile,
} from '../pdfPatterns/patternFileStorage';

jest.mock('../pdfPatterns/patternFileStorage', () => ({
  readPatternFile: jest.fn(),
  savePatternFile: jest.fn(),
}));

const mockReadPatternFile = readPatternFile as jest.Mock;

function createSeed(pdfFileName?: string) {
  return {
    projects: {
      socks: {
        id: 'socks',
        description: 'Socks',
        type: 'socks',
        ...(pdfFileName && { pattern: { pdfFileName } }),
      },
    },
    lists: { priority: { socks: { id: 'socks', position: 1 } } },
  };
}

async function expandSocks(user: UserEvent) {
  await user.click(
    within(findCard('Socks')).getByRole('button', { name: 'Expand project' }),
  );
}

const pdf = new File(['%PDF'], 'Pressed Flowers.pdf', {
  type: 'application/pdf',
});

describe('a project PDF pattern', () => {
  describe('when the project has none', () => {
    it('adds the chosen PDF to the project and this device', async () => {
      mockReadPatternFile.mockResolvedValue(null);
      const { user } = renderHomePage(createSeed());
      await expandSocks(user);
      await screen.findByRole('button', { name: 'Add PDF pattern' });

      await user.upload(screen.getByTestId('pdf-file-input'), pdf);

      expect(savePatternFile).toHaveBeenCalledWith('socks', pdf);
      expect(
        await screen.findByRole('button', { name: 'Show PDF pattern' }),
      ).toBeInTheDocument();
    });
  });

  describe('when it was added on another device', () => {
    it('asks for the PDF to be linked on this device', async () => {
      mockReadPatternFile.mockResolvedValue(null);
      const { user } = renderHomePage(createSeed('Pressed Flowers.pdf'));
      await expandSocks(user);

      expect(
        await screen.findByRole('button', {
          name: 'Link Pressed Flowers.pdf on this device',
        }),
      ).toBeInTheDocument();
    });
  });

  describe('when this device has the PDF', () => {
    it('shows a button on the card to open it', async () => {
      mockReadPatternFile.mockResolvedValue(pdf);
      renderHomePage(createSeed('Pressed Flowers.pdf'));

      expect(
        await within(findCard('Socks')).findByRole('button', {
          name: 'Show PDF pattern',
        }),
      ).toBeInTheDocument();
    });
  });
});
