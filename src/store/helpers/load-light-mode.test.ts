import { loadLightMode } from './load-light-mode';

describe('loadLightMode', () => {
  beforeEach(() => window.localStorage.clear());

  it('returns the saved global preference, including false', () => {
    window.localStorage.setItem('kwyjibo', JSON.stringify({ lightMode: true }));
    expect(loadLightMode()).toBe(true);
    window.localStorage.setItem('kwyjibo', JSON.stringify({ lightMode: false }));
    expect(loadLightMode()).toBe(false);
  });

  it('returns undefined for missing or invalid preferences', () => {
    expect(loadLightMode()).toBeUndefined();
    window.localStorage.setItem('kwyjibo', JSON.stringify({ lightMode: 'true' }));
    expect(loadLightMode()).toBeUndefined();
  });
});
