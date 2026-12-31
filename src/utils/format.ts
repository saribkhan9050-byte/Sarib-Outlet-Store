export function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `PKR ${safe.toLocaleString('en-PK')}`;
}

export function getDiscountedPrice(pricePkr: number, discountPercent: number): number {
  if (!discountPercent || discountPercent <= 0) return Math.round(pricePkr);
  const clamped = Math.min(95, Math.max(0, discountPercent));
  return Math.round(pricePkr * (1 - clamped / 100));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `SOS-${year}-${suffix}`;
}

export function isValidPakistaniPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^(\+92|0092|0)?3[0-9]{9}$/.test(cleaned) || /^(\+92|0)?[1-9][0-9]{7,10}$/.test(cleaned);
}

export function toWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  if (digits.startsWith('0092')) return digits.slice(2);
  if (digits.startsWith('0') && digits.length >= 10) return `92${digits.slice(1)}`;
  return digits;
}

export function sanitizeImageUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (
    trimmed.includes('..')
  ) {
    return '';
  }
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return '';
}

export const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Peshawar',
  'Multan',
  'Gujranwala',
  'Hyderabad',
  'Sialkot',
  'Sargodha',
  'Bahawalpur',
  'Abbottabad',
  'Mardan',
  'Swat (Mingora)',
  'Dera Ismail Khan',
  'Gujrat',
  'Sheikhupura',
  'Sahiwal',
  'Okara',
  'Jhelum',
  'Wah Cantt',
  'Nowshera',
  'Kohat',
  'Sukkur',
];

export const COLOR_SWATCH_MAP: Record<string, string> = {
  Obsidian: '#0A0A0A',
  Black: '#0A0A0A',
  Charcoal: '#2E3033',
  Slate: '#4A5058',
  Espresso: '#3D2B22',
  Mocha: '#6B4F3B',
  Camel: '#B78E5D',
  Oatmeal: '#D9CFC1',
  Sand: '#C9B99F',
  Sandstone: '#D6C6AE',
  Champagne: '#C5A059',
  'Warm Taupe': '#9A8C7D',
  Taupe: '#9A8C7D',
  Bone: '#EDE8DF',
  Stone: '#DFD8CC',
  Ivory: '#F7F4EE',
  Cream: '#F4EFE6',
  Pearl: '#F3F0EA',
  'Chalk White': '#F5F3EE',
  Burgundy: '#5C1E26',
};
