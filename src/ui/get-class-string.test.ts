import { getClassString } from './get-class-string';

describe('getClassString', () => {
  it('returns the base class when no variants are supplied', () => {
    expect(getClassString('button')).toBe('button');
    expect(getClassString('button', '   ')).toBe('button');
  });

  it('converts space-separated variants into modifier classes', () => {
    expect(getClassString('button', ' primary  compact ')).toBe('button button--primary button--compact');
  });
});
