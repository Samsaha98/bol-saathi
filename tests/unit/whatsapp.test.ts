import { expect, it } from 'vitest';
import { normaliseIndianMobile, whatsappLink } from '../../src/features/family-share/whatsapp';

it.each(['9876543210', '+91 98765 43210', '09876543210', '0091-9876543210', '919876543210'])('accepts %s', (input) => {
  expect(normaliseIndianMobile(input)).toBe('919876543210');
});
it('keeps a 10-digit number that itself starts with 91', () => {
  expect(normaliseIndianMobile('9198765432')).toBe('919198765432');
});
it.each(['', '12345', '1234567890', '98765432101', 'abcdefghij', '+1 9876543210'])('rejects "%s"', (input) => {
  expect(normaliseIndianMobile(input)).toBeNull();
});
it('encodes the message, with or without a number', () => {
  expect(whatsappLink('a & b?', '919876543210')).toBe('https://wa.me/919876543210?text=a%20%26%20b%3F');
  expect(whatsappLink('hi')).toBe('https://wa.me/?text=hi');
});
