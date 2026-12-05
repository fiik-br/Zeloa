import {
  buildDayStats,
  buildHeatmapColumns,
  computeStreaks,
  rateLevel,
  summarize,
} from '@/utils/progress';

const days = buildDayStats([
  { dateKey: '2026-12-01', scheduled: 4, done: 4 },
  { dateKey: '2026-12-02', scheduled: 4, done: 2 },
  { dateKey: '2026-12-03', scheduled: 0, done: 1 },
  { dateKey: '2026-12-04', scheduled: 2, done: 0 },
]);

describe('buildDayStats', () => {
  it('computes rates and caps at 100%', () => {
    expect(days.map((day) => day.rate)).toEqual([1, 0.5, null, 0]);
    expect(days.map((day) => day.active)).toEqual([true, true, true, false]);
    expect(days.map((day) => day.complete)).toEqual([true, false, false, false]);
  });

  it('handles negative and fractional input safely', () => {
    const [day] = buildDayStats([{ dateKey: '2026-12-01', scheduled: -2, done: 3 }]);
    expect(day.scheduled).toBe(0);
    expect(day.done).toBe(3);
    expect(day.rate).toBeNull();
    expect(day.complete).toBe(false);
  });
});

describe('summarize', () => {
  it('averages only days with something scheduled and counts active/complete days', () => {
    const summary = summarize(days);
    expect(summary.avgRate).toBeCloseTo((1 + 0.5 + 0) / 3);
    expect(summary.activeDays).toBe(3);
    expect(summary.completeDays).toBe(1);
    expect(summary.totalDone).toBe(7);
    expect(summary.totalScheduled).toBe(10);
  });

  it('returns null avgRate when nothing was ever scheduled', () => {
    const summary = summarize(buildDayStats([{ dateKey: '2026-12-01', scheduled: 0, done: 0 }]));
    expect(summary.avgRate).toBeNull();
    expect(summary.activeDays).toBe(0);
  });
});

describe('computeStreaks', () => {
  it('returns zeroes when there is no activity', () => {
    expect(computeStreaks([], '2026-12-04')).toEqual({ current: 0, best: 0 });
  });

  it('counts the current streak ending today', () => {
    expect(computeStreaks(['2026-12-02', '2026-12-03', '2026-12-04'], '2026-12-04')).toEqual({
      current: 3,
      best: 3,
    });
  });

  it('keeps the streak alive when today has no completions yet', () => {
    expect(computeStreaks(['2026-12-02', '2026-12-03'], '2026-12-04')).toEqual({
      current: 2,
      best: 2,
    });
  });

  it('breaks the streak on missing days and keeps the best run', () => {
    const dates = ['2026-11-01', '2026-11-02', '2026-11-04', '2026-12-02', '2026-12-03'];
    expect(computeStreaks(dates, '2026-12-04')).toEqual({ current: 2, best: 2 });
  });

  it('finds the all-time best even past breaks', () => {
    const dates = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-12-03'];
    expect(computeStreaks(dates, '2026-12-04')).toEqual({ current: 1, best: 3 });
  });

  it('ignores duplicate dates', () => {
    expect(computeStreaks(['2026-12-03', '2026-12-03', '2026-12-04'], '2026-12-04')).toEqual({
      current: 2,
      best: 2,
    });
  });
});

describe('buildHeatmapColumns', () => {
  it('aligns weeks to monday and pads the first week with nulls', () => {
    const range = buildDayStats(
      Array.from({ length: 7 }, (_, index) => ({
        dateKey: `2026-12-0${index + 1}`,
        scheduled: 1,
        done: index === 0 ? 1 : 0,
      })),
    );
    const columns = buildHeatmapColumns(range);
    expect(columns.length).toBeGreaterThanOrEqual(1);
    expect(columns[0]).toHaveLength(7);
    // primeira célula da primeira coluna é segunda-feira; o período começa numa terça (2026-12-01)
    expect(columns[0][0]?.dateKey).toBeUndefined();
    expect(columns[0].some((cell) => cell?.dateKey === '2026-12-01')).toBe(true);
  });

  it('returns an empty array without days', () => {
    expect(buildHeatmapColumns([])).toEqual([]);
  });

  it('marks rates with the expected level buckets', () => {
    const range = buildDayStats([
      { dateKey: '2026-12-01', scheduled: 10, done: 5 },
      { dateKey: '2026-12-02', scheduled: 10, done: 10 },
    ]);
    expect(rateLevel(range[0].rate)).toBe(2); // 0.5 -> faixa 2
    expect(rateLevel(range[1].rate)).toBe(4);
    expect(rateLevel(null)).toBe(0);
  });
});
