import {
  diffSchedule,
  fingerprintOf,
  nextOccurrence,
  sameSchedule,
  type ScheduleCandidate,
} from '@/services/notifications/logic';

function candidate(patch: Partial<ScheduleCandidate> = {}): ScheduleCandidate {
  return {
    sourceKey: 'routine:r1',
    title: 'Lembretes',
    body: 'Hora do seu cuidado: Pele',
    time: '07:30',
    weekdays: [1, 2, 3],
    active: true,
    ...patch,
  };
}

describe('nextOccurrence', () => {
  it('returns today when the time is still ahead', () => {
    const from = new Date(2026, 11, 7, 6, 0); // segunda-feira
    const next = nextOccurrence('07:30', [], from);
    expect(next).not.toBeNull();
    expect(next?.getDate()).toBe(7);
    expect(next?.getHours()).toBe(7);
    expect(next?.getMinutes()).toBe(30);
  });

  it('rolls to tomorrow once the time has passed', () => {
    const from = new Date(2026, 11, 7, 8, 0);
    const next = nextOccurrence('07:30', [], from);
    expect(next?.getDate()).toBe(8);
  });

  it('skips weekdays not in the schedule', () => {
    const from = new Date(2026, 11, 4, 6, 0); // sexta-feira
    const next = nextOccurrence('07:30', [1], from); // só segunda
    expect(next?.getDay()).toBe(1);
    expect(next?.getDate()).toBe(7);
  });

  it('returns null for paused sources and invalid times', () => {
    const from = new Date(2026, 11, 7, 6, 0);
    expect(nextOccurrence('07:30', [], from, false)).toBeNull();
    expect(nextOccurrence('25:00', [], from)).toBeNull();
    expect(nextOccurrence('abc', [], from)).toBeNull();
  });
});

describe('fingerprintOf / sameSchedule / diffSchedule', () => {
  it('is stable regardless of weekday order', () => {
    expect(fingerprintOf(candidate({ weekdays: [3, 1, 2] }))).toBe(
      fingerprintOf(candidate({ weekdays: [1, 2, 3] })),
    );
  });

  it('detects equal schedules', () => {
    expect(sameSchedule([candidate()], [candidate()])).toBe(true);
    expect(sameSchedule([candidate()], [candidate({ time: '08:00' })])).toBe(false);
    expect(sameSchedule([candidate()], [])).toBe(false);
  });

  it('diffs to schedule and to cancel', () => {
    const scheduled = new Map<string, string>([
      ['routine:r1', fingerprintOf(candidate())],
      ['routine:gone', 'x'],
    ]);
    const desired = [
      candidate(), // já agendado, sem mudança
      candidate({ sourceKey: 'task:t1', time: '09:00' }), // novo
    ];
    const diff = diffSchedule(desired, scheduled);
    expect(diff.toCancel).toEqual(['routine:gone']);
    expect(diff.toSchedule.map((item) => item.sourceKey)).toEqual(['task:t1']);
  });
});
