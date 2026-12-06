export function normalizeJordanPhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, '');
}

export function isValidJordanMobile(raw: string): boolean {
  const cleaned = normalizeJordanPhone(raw);
  return /^(?:\+9620?7|009620?7|07)[789]\d{7}$/.test(cleaned);
}

export function formatJordanMobileE164(raw: string): string {
  const cleaned = normalizeJordanPhone(raw);
  const match = cleaned.match(/^(?:\+9620?|009620?|0)?(7[789]\d{7})$/);
  if (!match?.[1]) return raw;
  const digits = match[1];
  return `+962 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}
