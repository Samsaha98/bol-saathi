export interface Place {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

const UNIVERSAL_URL = 'https://m.uber.com/looking';

function param(key: string, value: string): string {
  return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
}

function clientParam(clientId: string): string[] {
  return clientId ? [param('client_id', clientId)] : [];
}

/**
 * Default link. Format: https://developer.uber.com/docs/deep-linking
 * Without `pickup`, Uber decides the pickup. Phase 0 checks what it picks.
 */
export function universalLink(
  drop: Place,
  options: { clientId: string; pickup?: 'my_location' },
): string {
  const location = {
    latitude: drop.latitude,
    longitude: drop.longitude,
    addressLine1: drop.name,
    addressLine2: drop.address,
  };
  return `${UNIVERSAL_URL}?${[
    ...clientParam(options.clientId),
    ...(options.pickup ? [param('pickup', options.pickup)] : []),
    param('drop[0]', JSON.stringify(location)),
  ].join('&')}`;
}

/** Challenger link. Kept only if phase 0 shows it is clearly better. */
export function schemeLink(drop: Place, options: { clientId: string }): string {
  return `uber://?${[
    'action=setPickup',
    ...clientParam(options.clientId),
    'pickup=my_location',
    param('dropoff[latitude]', String(drop.latitude)),
    param('dropoff[longitude]', String(drop.longitude)),
    param('dropoff[nickname]', drop.name),
    param('dropoff[formatted_address]', drop.address),
  ].join('&')}`;
}
