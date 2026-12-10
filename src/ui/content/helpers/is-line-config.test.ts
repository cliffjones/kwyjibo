import { isLineConfig } from './is-line-config';

describe('isLineConfig', () => {
  it('accepts valid plain-object line config payloads', () => {
    expect(isLineConfig({ start: true })).toBe(true);
    expect(isLineConfig({ end: true, order: 2 })).toBe(true);
    expect(isLineConfig({ key: 'a', default: '' })).toBe(true);
  });

  it('rejects null, non-plain objects, and unknown keys', () => {
    expect(isLineConfig(null)).toBe(false);
    expect(isLineConfig([])).toBe(false);
    expect(isLineConfig({ extra: true })).toBe(false);
    expect(isLineConfig(Object.create({ start: true }))).toBe(false);
    expect(isLineConfig({ order: '2' })).toBe(true);
    expect(isLineConfig({ order: 'later' })).toBe(true);
    expect(isLineConfig({ order: Number.POSITIVE_INFINITY })).toBe(false);
    expect(isLineConfig({ default: 20 })).toBe(false);
  });
});
