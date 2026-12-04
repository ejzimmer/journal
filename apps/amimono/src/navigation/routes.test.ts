import { createPatternHref, parseRoute } from './routes';

describe('parseRoute', () => {
  describe('with no hash', () => {
    it('shows the projects tab', () => {
      expect(parseRoute('')).toEqual({ tab: 'projects' });
    });
  });

  describe('with a tab', () => {
    it('shows that tab', () => {
      expect(parseRoute('#socks')).toEqual({ tab: 'socks' });
    });
  });

  describe('with a hash that is not a tab', () => {
    it('shows the projects tab', () => {
      expect(parseRoute('#jumpers')).toEqual({ tab: 'projects' });
    });
  });

  describe('with a saved pattern', () => {
    it('shows that pattern on the patterns tab', () => {
      expect(parseRoute(createPatternHref('hooded cardigan'))).toEqual({
        tab: 'patterns',
        patternId: 'hooded cardigan',
      });
    });
  });
});
