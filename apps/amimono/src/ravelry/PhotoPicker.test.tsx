import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { PhotoPicker } from './PhotoPicker';

function PhotoPickerWithState() {
  const [photos, setPhotos] = useState<File[]>([]);
  return <PhotoPicker photos={photos} onChange={setPhotos} />;
}

const createPhoto = (name: string) =>
  new File(['photo'], name, { type: 'image/jpeg' });

beforeEach(() => {
  URL.createObjectURL = jest.fn((photo: File) => `blob:${photo.name}`);
  URL.revokeObjectURL = jest.fn();
});

describe('PhotoPicker', () => {
  describe('when photos are added', () => {
    it('shows them after the ones already chosen', async () => {
      const user = userEvent.setup();
      render(<PhotoPickerWithState />);
      const input = screen.getByLabelText('Add photos');

      await user.upload(input, createPhoto('front.jpg'));
      await user.upload(input, [
        createPhoto('back.jpg'),
        createPhoto('cuff.jpg'),
      ]);

      expect(
        screen.getAllByRole('img').map((image) => image.getAttribute('alt')),
      ).toEqual(['front.jpg', 'back.jpg', 'cuff.jpg']);
    });
  });

  describe('when a photo is removed', () => {
    it('takes it out of the chosen photos', async () => {
      const user = userEvent.setup();
      render(<PhotoPickerWithState />);
      await user.upload(screen.getByLabelText('Add photos'), [
        createPhoto('front.jpg'),
        createPhoto('back.jpg'),
      ]);
      const front = screen.getByRole('img', { name: 'front.jpg' });

      await user.click(
        screen.getByRole('button', { name: 'Remove front.jpg' }),
      );

      expect(front).not.toBeInTheDocument();
    });
  });
});
