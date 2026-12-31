import { describe, expect, it } from 'vitest';
import { schemeLink, universalLink } from '../../src/features/ride-handoff/links';

const drop = { name: 'Haldiram & Sons #2', address: 'सेक्टर 18, Noida', latitude: 28.57, longitude: 77.32 };
const clientId = 'abc';

describe('universalLink', () => {
  it('sends the drop as JSON with the four documented keys', () => {
    const url = new URL(universalLink(drop, { clientId }));
    expect(url.origin + url.pathname).toBe('https://m.uber.com/looking');
    expect(url.searchParams.get('client_id')).toBe('abc');
    expect(JSON.parse(url.searchParams.get('drop[0]') ?? '')).toEqual({
      latitude: 28.57,
      longitude: 77.32,
      addressLine1: 'Haldiram & Sons #2',
      addressLine2: 'सेक्टर 18, Noida',
    });
  });
  it('sends no pickup unless asked', () => {
    expect(new URL(universalLink(drop, { clientId })).searchParams.has('pickup')).toBe(false);
    expect(new URL(universalLink(drop, { clientId, pickup: 'my_location' })).searchParams.get('pickup')).toBe('my_location');
  });
  it('leaves out an empty client ID', () => {
    expect(universalLink(drop, { clientId: '' })).not.toContain('client_id');
  });
});

describe('schemeLink', () => {
  it('uses setPickup with the current location and an encoded drop', () => {
    const url = new URL(schemeLink(drop, { clientId }));
    expect(url.protocol).toBe('uber:');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      action: 'setPickup',
      client_id: 'abc',
      pickup: 'my_location',
      'dropoff[latitude]': '28.57',
      'dropoff[longitude]': '77.32',
      'dropoff[nickname]': 'Haldiram & Sons #2',
      'dropoff[formatted_address]': 'सेक्टर 18, Noida',
    });
  });
});
