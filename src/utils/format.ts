import { REFERENCE_DATE_ISO } from '../data/initialData';

const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

export function formatThaiShortDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const monthLabel = THAI_MONTHS_SHORT[month - 1] ?? '';
  return `${day} ${monthLabel} ${year}`;
}

export function diffDaysFromReference(isoDate: string): number {
  const ref = new Date(`${REFERENCE_DATE_ISO}T00:00:00Z`).getTime();
  const target = new Date(`${isoDate}T00:00:00Z`).getTime();
  if (Number.isNaN(target)) return 0;
  return Math.round((target - ref) / (1000 * 60 * 60 * 24));
}

export function getAllergyConflictIngredients(
  dogAllergies: string[],
  formulaIngredients: string[]
): string[] {
  return formulaIngredients.filter((ing) =>
    dogAllergies.some((allergy) => ing.includes(allergy) || allergy.includes(ing))
  );
}
