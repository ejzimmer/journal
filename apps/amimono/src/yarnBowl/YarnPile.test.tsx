import { act, screen } from '@testing-library/react';
import { YarnPile } from './YarnPile';
import { PileBall } from './pileBalls';
import { renderWithYarnStorage } from './yarnStorageTestUtils';

const createWoolBalls = (count: number): PileBall[] =>
  Array.from({ length: count }, (_, id) => ({
    ball: { id, yarnType: 'wool', grams: 200 },
  }));

const getPileHeight = () =>
  screen.getByRole('img', { name: 'Pile of yarn' }).style.height;

describe('YarnPile', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('when the yarn is poured in', () => {
    it('makes room for the settled pile from the start', () => {
      renderWithYarnStorage(<YarnPile balls={createWoolBalls(40)} />);
      const startingHeight = getPileHeight();

      act(() => {
        jest.advanceTimersByTime(30000);
      });

      expect(getPileHeight()).toBe(startingHeight);
    });
  });
});
