/** Programme de l'assemblée. Les libellés sont dans messages/*.json, « Schedule ». */
export const gatherings = ['sunday', 'prayer', 'choir', 'youth', 'vigil'] as const;
export type GatheringId = (typeof gatherings)[number];

type FixedGathering = { id: GatheringId; weekday: number; start: number; end: number };

const at = (hours: number) => hours * 60;

/** Rendez-vous ouverts à tous, à jour et heure fixes. */
export const fixedGatherings: FixedGathering[] = [
  { id: 'sunday', weekday: 0, start: at(9.5), end: at(12) },
  { id: 'prayer', weekday: 3, start: at(18), end: at(20) },
];

export function nextGathering(weekday: number, minutes: number): { id: GatheringId; daysAhead: number } {
  const upcoming = fixedGatherings.map((g) => {
    let daysAhead = (g.weekday - weekday + 7) % 7;
    if (daysAhead === 0 && minutes >= g.end) daysAhead = 7;
    return { id: g.id, daysAhead };
  });
  return upcoming.sort((a, b) => a.daysAhead - b.daysAhead)[0];
}
