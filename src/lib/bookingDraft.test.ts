import { describe, expect, it } from 'vitest';
import { EMPTY_DRAFT, parseDraft, resolveStep, serializeDraft } from './bookingDraft';
import { getTrips } from './trips';

const [trip, otherTrip] = getTrips('baku', 'ganja', '2026-10-05');

describe('booking draft', () => {
  const draft = { seats: ['1A', '2B'], names: { '1A': 'Leyla Aliyeva' }, email: 'leyla@example.com', phone: '+994501234567' };

  it('is restored for the trip it belongs to, and only for that one', () => {
    expect(parseDraft(serializeDraft(draft, trip), trip)).toEqual(draft);
    expect(parseDraft(serializeDraft(draft, trip), otherTrip)).toEqual(EMPTY_DRAFT);
  });

  it('survives missing, corrupted or tampered data', () => {
    expect(parseDraft(null, trip)).toEqual(EMPTY_DRAFT);
    expect(parseDraft('{oops', trip)).toEqual(EMPTY_DRAFT);
    expect(parseDraft('[]', trip)).toEqual(EMPTY_DRAFT);
    const tampered = JSON.stringify({ tripId: trip.id, seats: ['1A', '99Z', 7], names: { '1A': 5 }, email: 1, phone: null });
    expect(parseDraft(tampered, trip)).toEqual({ ...EMPTY_DRAFT, seats: ['1A'] });
  });
});

describe('resolveStep', () => {
  const complete = { seats: ['1A'], required: 1, names: ['Leyla Aliyeva'], email: 'leyla@example.com', phone: '+994501234567' };

  it('opens the requested step once everything before it is complete', () => {
    expect(resolveStep(null, complete)).toBe('seats');
    expect(resolveStep('passengers', complete)).toBe('passengers');
    expect(resolveStep('payment', complete)).toBe('payment');
    expect(resolveStep('nonsense', complete)).toBe('seats');
  });

  it('sends people back to the first incomplete step', () => {
    expect(resolveStep('payment', { ...complete, phone: '' })).toBe('passengers');
    expect(resolveStep('payment', { ...complete, names: [''] })).toBe('passengers');
    expect(resolveStep('payment', { ...complete, seats: [], names: [] })).toBe('seats');
    expect(resolveStep('payment', { ...complete, required: 2 })).toBe('seats');
  });
});
