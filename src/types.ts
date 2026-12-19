export type NavPage =
  | 'dashboard'
  | 'calculator'
  | 'pantry'
  | 'profiles'
  | 'history';

export type CaregiverName = 'สมชาย' | 'นุ่น';

export type FormulaId = 'salmon' | 'lamb' | 'chicken' | 'lowfat';

export interface FoodFormula {
  id: FormulaId;
  name: string;
  shortName: string;
  description: string;
  kcalPerGram: number;
  proteinPct: number;
  fatPct: number;
  fiberPct: number;
  containsIngredients: string[];
  tags: string[];
}

export interface MealState {
  time: string;
  label: string;
  description: string;
  grams: number;
  kcal: number;
  fed: boolean;
  fedBy?: CaregiverName;
  fedAt?: string;
}

export interface DogProfile {
  id: string;
  name: string;
  breed: string;
  shortBreed: string;
  gender: 'เพศผู้' | 'เพศเมีย';
  ageYears: number;
  weightKg: number;
  weightTrendLabel: string;
  statusLabel: string;
  statusTone: 'neutral' | 'warning' | 'alert';
  allergies: string[];
  dailyKcalGoal: number;
  dailyGrams: number;
  recommendedGrams: number;
  minSafeGrams: number;
  maxSafeGrams: number;
  formulaId: FormulaId;
  formulaNote: string;
  image: string;
  morningMeal: MealState;
  eveningMeal: MealState;
  weeklyKcal: {
    day: string;
    kcal: number;
    isToday?: boolean;
  }[];
}

export type PantryStatus = 'active' | 'low' | 'expired';

export interface PantryItem {
  id: string;
  name: string;
  bagSizeLabel: string;
  targetDogLabel: string;
  formulaId?: FormulaId;
  remainingLabel: string;
  remainingPct?: number;
  daysLeft: number;
  expiryDate: string; // YYYY-MM-DD
  status: PantryStatus;
  inShoppingList?: boolean;
  note?: string;
  featured?: boolean;
}

export type FeedingLogStatus = 'กินหมดชาม' | 'เหลือเล็กน้อย' | 'ยกเลิกแล้ว';

export interface FeedingLogEntry {
  id: string;
  timestampLabel: string;
  dogId: string;
  dogName: string;
  mealSlot: 'morning' | 'evening';
  grams: number;
  kcal: number;
  caregiver: CaregiverName;
  status: FeedingLogStatus;
  canRollback?: boolean;
}

export interface ToxicFoodItem {
  id: string;
  name: string;
  hazard: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'info' | 'warning' | 'success';
}
