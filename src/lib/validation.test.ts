import { describe, expect, it } from 'vitest';
import {
  formatCardNumber,
  formatExpiry,
  isValidCardNumber,
  isValidCvc,
  isValidEmail,
  isValidExpiry,
  isValidPhone,
  luhn,
  passwordStrength,
  TEST_CARD_NUMBER,
} from './validation';

describe('validation', () => {
  it('validates emails', () => {
    expect(isValidEmail('leyla@example.com')).toBe(true);
    expect(isValidEmail(' leyla@example.com ')).toBe(true);
    expect(isValidEmail('leyla@example')).toBe(false);
    expect(isValidEmail('leyla example.com')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });

  it('validates phone numbers', () => {
    expect(isValidPhone('+994 50 123 45 67')).toBe(true);
    expect(isValidPhone('(012) 345-67-89')).toBe(true);
    expect(isValidPhone('12345')).toBe(false);
    expect(isValidPhone('phone-number')).toBe(false);
  });

  it('rates passwords from weak to strong', () => {
    expect(passwordStrength('')).toBe(0);
    expect(passwordStrength('abc')).toBe(1);
    expect(passwordStrength('abcdefgh')).toBe(1);
    expect(passwordStrength('Abcdefgh')).toBe(2);
    expect(passwordStrength('Abcdefgh1234')).toBe(3);
    expect(passwordStrength('Abcdefgh123!')).toBe(4);
  });
});

describe('payment card', () => {
  it('accepts the published test card and rejects typos', () => {
    expect(luhn('4242424242424242')).toBe(true);
    expect(isValidCardNumber(TEST_CARD_NUMBER)).toBe(true);
    expect(isValidCardNumber('4242 4242 4242 4241')).toBe(false);
    expect(isValidCardNumber('1234')).toBe(false);
  });

  it('formats card numbers and expiry dates while typing', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
    expect(formatCardNumber('42a42')).toBe('4242');
    expect(formatExpiry('1')).toBe('1');
    expect(formatExpiry('1228')).toBe('12/28');
    expect(formatExpiry('12/28')).toBe('12/28');
  });

  it('treats a card as valid through the last day of its expiry month', () => {
    const now = new Date(2026, 9, 15);
    expect(isValidExpiry('10/26', now)).toBe(true);
    expect(isValidExpiry('09/26', now)).toBe(false);
    expect(isValidExpiry('01/27', now)).toBe(true);
    expect(isValidExpiry('13/27', now)).toBe(false);
    expect(isValidExpiry('1/27', now)).toBe(false);
  });

  it('validates CVC codes', () => {
    expect(isValidCvc('123')).toBe(true);
    expect(isValidCvc('1234')).toBe(true);
    expect(isValidCvc('12')).toBe(false);
    expect(isValidCvc('12a')).toBe(false);
  });
});
