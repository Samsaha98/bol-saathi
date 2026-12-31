/** Returns digits with the country code, or null if this is not an Indian mobile number. */
export function normaliseIndianMobile(input: string): string | null {
  const digits = input.replace(/[\s()+-]/g, '').replace(/^(?:0091|91(?=\d{10}$)|0)/, '');
  return /^[6-9]\d{9}$/.test(digits) ? `91${digits}` : null;
}

/** Without a number, WhatsApp asks the user to pick a contact. */
export function whatsappLink(message: string, number?: string): string {
  return `https://wa.me/${number ?? ''}?text=${encodeURIComponent(message)}`;
}
