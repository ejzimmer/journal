import { getDayIntensity } from './dayIntensity';

describe('getDayIntensity', () => {
  describe('on a deficit day', () => {
    it.each([370, 900])('is at its strongest for %i', (diff) => {
      expect(getDayIntensity(diff, 900)).toBe(1);
    });

    it('scales smaller deficits against 370', () => {
      expect(getDayIntensity(185, 900)).toBe(0.5);
    });
  });

  describe('on a surplus day', () => {
    it('scales against the largest difference shown', () => {
      expect(getDayIntensity(-450, 900)).toBe(0.5);
    });
  });
});
