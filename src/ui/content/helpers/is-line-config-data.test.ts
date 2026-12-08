import { isLineConfigData } from './is-line-config-data';

describe('isLineConfigData', () => {
  it('accepts valid plain-object line config payloads', () => {
    expect(isLineConfigData({ start: true })).toBe(true);
    expect(isLineConfigData({ end: true, order: 2 })).toBe(true);
  });

  it('rejects null, non-plain objects, and unknown keys', () => {
    expect(isLineConfigData(null)).toBe(false);
    expect(isLineConfigData([])).toBe(false);
    expect(isLineConfigData({ extra: true })).toBe(false);
    expect(isLineConfigData(Object.create({ start: true }))).toBe(false);
    expect(isLineConfigData({ order: '2' })).toBe(true);
    expect(isLineConfigData({ order: 'later' })).toBe(true);
    expect(isLineConfigData({ order: Number.POSITIVE_INFINITY })).toBe(false);
  });
});
