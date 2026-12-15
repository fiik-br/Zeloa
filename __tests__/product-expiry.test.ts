import { daysUntilExpiry, expiryStatus } from '@/utils/product-expiry';

const today = '2026-12-10';

describe('daysUntilExpiry', () => {
  it('computes signed day differences', () => {
    expect(daysUntilExpiry('2026-12-25', today)).toBe(15);
    expect(daysUntilExpiry('2026-12-10', today)).toBe(0);
    expect(daysUntilExpiry('2026-12-01', today)).toBe(-9);
  });

  it('returns null without an expiry date', () => {
    expect(daysUntilExpiry(null, today)).toBeNull();
    expect(daysUntilExpiry(undefined, today)).toBeNull();
    expect(daysUntilExpiry('', today)).toBeNull();
  });
});

describe('expiryStatus', () => {
  it('classifies expired / soon / ok / unknown', () => {
    expect(expiryStatus('2026-12-09', today)).toBe('expired');
    expect(expiryStatus('2026-12-10', today)).toBe('soon');
    expect(expiryStatus('2027-01-09', today)).toBe('soon'); // 30 dias
    expect(expiryStatus('2027-01-10', today)).toBe('ok'); // 31 dias
    expect(expiryStatus(null, today)).toBe('unknown');
  });

  it('respeita o parâmetro soonDays', () => {
    expect(expiryStatus('2026-12-20', today, 5)).toBe('ok');
    expect(expiryStatus('2026-12-14', today, 5)).toBe('soon');
  });
});
