import { compareVersions, isNewerVersion, parseVersion } from '@/utils/version';

describe('parseVersion', () => {
  it('parses full and partial versions with or without the v prefix', () => {
    expect(parseVersion('1.2.3')).toEqual([1, 2, 3]);
    expect(parseVersion('v0.10.2')).toEqual([0, 10, 2]);
    expect(parseVersion(' 2 ')).toEqual([2, 0, 0]);
    expect(parseVersion('1.2')).toEqual([1, 2, 0]);
  });

  it('rejects invalid input', () => {
    expect(parseVersion('')).toBeNull();
    expect(parseVersion(null)).toBeNull();
    expect(parseVersion(undefined)).toBeNull();
    expect(parseVersion('abc')).toBeNull();
    expect(parseVersion('1.2.3-beta')).toBeNull();
    expect(parseVersion('v1.x.0')).toBeNull();
  });
});

describe('compareVersions / isNewerVersion', () => {
  it('compares numerically, not lexicographically', () => {
    expect(isNewerVersion('v0.10.0', '0.9.9')).toBe(true);
    expect(isNewerVersion('0.9.9', 'v0.10.0')).toBe(false);
    expect(isNewerVersion('1.0.0', '1.0.0')).toBe(false);
    expect(isNewerVersion('v1.0.1', '1.0.0')).toBe(true);
    expect(compareVersions([1, 0, 0], [1, 0, 0])).toBe(0);
    expect(compareVersions([0, 2, 0], [0, 10, 0])).toBeLessThan(0);
  });

  it('is false for invalid versions', () => {
    expect(isNewerVersion('nope', '1.0.0')).toBe(false);
    expect(isNewerVersion('2.0.0', undefined)).toBe(false);
    expect(isNewerVersion(null, null)).toBe(false);
  });
});
