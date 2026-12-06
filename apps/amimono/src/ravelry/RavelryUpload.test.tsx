import { screen, within } from '@testing-library/react';

import { findCard, renderHomePage } from '../homePageTestUtils';
import { uploadProjectToRavelry } from './uploadProjectToRavelry';

jest.mock('./uploadProjectToRavelry');
const mockUploadProjectToRavelry = jest.mocked(uploadProjectToRavelry);

const RAVELRY_URL = 'https://www.ravelry.com/projects/erin/telja';

const seed = {
  projects: {
    telja: {
      id: 'telja',
      description: 'Telja',
      type: 'cardigan',
      craft: 'knitting',
      startedOn: '2026-09-01',
      finishedOn: '2026-11-20',
      notes: 'Went down a needle size for the ribbing',
      yarns: {
        tweed: {
          id: 'tweed',
          name: 'Felted Tweed',
          ravelryId: 1234,
          colourways: {
            mineral: {
              id: 'mineral',
              name: 'Mineral',
              skeins: 6,
              position: 1,
            },
          },
          position: 1,
        },
      },
      subtasks: {
        knit: { id: 'knit', description: 'Knit', status: 'done', position: 1 },
      },
    },
  },
  lists: { done: { telja: { id: 'telja', position: 1 } } },
};

async function uploadTelja() {
  const { user } = renderHomePage(seed);
  const card = within(findCard('Telja'));
  await user.click(card.getByRole('button', { name: 'Expand project' }));
  await user.click(card.getByRole('button', { name: 'Upload to Ravelry' }));
  await user.click(screen.getByRole('button', { name: 'Upload' }));
  return { user };
}

describe('uploading a finished project to Ravelry', () => {
  describe('when Ravelry takes the project and photos', () => {
    beforeEach(() => {
      mockUploadProjectToRavelry.mockResolvedValue({
        project: { id: 99, url: RAVELRY_URL },
        failedPhotoCount: 0,
      });
    });

    it('sends the project as filled in', async () => {
      await uploadTelja();

      expect(mockUploadProjectToRavelry).toHaveBeenCalledWith(
        {
          name: 'Telja',
          craft: 'knitting',
          pattern: undefined,
          startedOn: '2026-09-01',
          finishedOn: '2026-11-20',
          gauge: undefined,
          needleSizesMm: [],
          packs: [
            {
              yarnName: 'Felted Tweed',
              yarnId: 1234,
              colourway: 'Mineral',
              skeins: 6,
              dyeLot: undefined,
            },
          ],
          notes: 'Went down a needle size for the ribbing',
        },
        [],
      );
    });

    it('swaps the upload button for a link to the Ravelry project', async () => {
      await uploadTelja();

      expect(
        within(findCard('Telja')).getByRole('link', {
          name: 'Open on Ravelry',
        }),
      ).toHaveAttribute('href', RAVELRY_URL);
    });
  });

  describe('when some photos fail to upload', () => {
    it('says which part needs doing on Ravelry', async () => {
      mockUploadProjectToRavelry.mockResolvedValue({
        project: { id: 99, url: RAVELRY_URL },
        failedPhotoCount: 2,
      });

      await uploadTelja();

      expect(screen.getByRole('alert')).toHaveTextContent(
        "Your project is on Ravelry, but 2 photos didn't upload.",
      );
    });
  });

  describe('when Ravelry rejects the project', () => {
    it('keeps the upload button and explains', async () => {
      mockUploadProjectToRavelry.mockRejectedValue(new Error('502'));

      await uploadTelja();

      expect(screen.getByRole('alert')).toHaveTextContent(
        "Couldn't upload to Ravelry.",
      );
      expect(
        within(findCard('Telja')).getByRole('button', {
          name: 'Upload to Ravelry',
        }),
      ).toBeInTheDocument();
    });
  });
});
