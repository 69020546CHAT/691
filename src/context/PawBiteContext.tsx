import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DOG_IMAGES,
  FOOD_FORMULAS,
  INITIAL_DOGS,
  INITIAL_FEEDING_LOGS,
  INITIAL_PANTRY,
} from '../data/initialData';
import {
  CaregiverName,
  DogProfile,
  FeedingLogEntry,
  FormulaId,
  NavPage,
  PantryItem,
  ToastMessage,
} from '../types';
import { diffDaysFromReference } from '../utils/format';

const STORAGE_KEY = 'pawbite_state_v1';

interface PersistedState {
  dogs: DogProfile[];
  pantry: PantryItem[];
  logs: FeedingLogEntry[];
  caregiver: CaregiverName;
  duplicateBlocksCount: number;
}

interface PawBiteContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  selectedDogId: string;
  setSelectedDogId: (id: string) => void;
  selectedDog: DogProfile;
  dogs: DogProfile[];
  pantry: PantryItem[];
  logs: FeedingLogEntry[];
  caregiver: CaregiverName;
  setCaregiver: (name: CaregiverName) => void;
  duplicateBlocksCount: number;
  confirmMeal: (dogId: string, slot: 'morning' | 'evening') => void;
  undoMeal: (dogId: string, slot: 'morning' | 'evening') => void;
  rollbackLogEntry: (logId: string) => void;
  savePortionPlan: (dogId: string, formulaId: FormulaId, dailyGrams: number) => boolean;
  addPantryItem: (item: Omit<PantryItem, 'id' | 'status'>) => void;
  updatePantryExpiry: (id: string, expiryDate: string) => void;
  toggleShoppingList: (id: string) => void;
  restockPantryItem: (id: string) => void;
  removePantryItem: (id: string) => void;
  addDogProfile: (input: {
    name: string;
    breed: string;
    gender: 'เพศผู้' | 'เพศเมีย';
    ageYears: number;
    weightKg: number;
    allergies: string[];
    imageKey: 'shiba' | 'poodle' | 'beagle';
  }) => void;
  updateDogAllergies: (dogId: string, allergies: string[]) => void;
  deleteDogProfile: (dogId: string) => void;
  toasts: ToastMessage[];
  pushToast: (title: string, detail?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const PawBiteContext = createContext<PawBiteContextValue | null>(null);

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        dogs: INITIAL_DOGS,
        pantry: INITIAL_PANTRY,
        logs: INITIAL_FEEDING_LOGS,
        caregiver: 'สมชาย',
        duplicateBlocksCount: 1,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      dogs: Array.isArray(parsed.dogs) && parsed.dogs.length > 0 ? parsed.dogs : INITIAL_DOGS,
      pantry: Array.isArray(parsed.pantry) ? parsed.pantry : INITIAL_PANTRY,
      logs: Array.isArray(parsed.logs) ? parsed.logs : INITIAL_FEEDING_LOGS,
      caregiver: parsed.caregiver === 'นุ่น' ? 'นุ่น' : 'สมชาย',
      duplicateBlocksCount:
        typeof parsed.duplicateBlocksCount === 'number' ? parsed.duplicateBlocksCount : 1,
    };
  } catch {
    return {
      dogs: INITIAL_DOGS,
      pantry: INITIAL_PANTRY,
      logs: INITIAL_FEEDING_LOGS,
      caregiver: 'สมชาย',
      duplicateBlocksCount: 1,
    };
  }
}

export function PawBiteProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => loadPersistedState(), []);
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [dogs, setDogs] = useState<DogProfile[]>(initial.dogs);
  const [selectedDogId, setSelectedDogId] = useState<string>(initial.dogs[0]?.id ?? 'thungthong');
  const [pantry, setPantry] = useState<PantryItem[]>(initial.pantry);
  const [logs, setLogs] = useState<FeedingLogEntry[]>(initial.logs);
  const [caregiver, setCaregiver] = useState<CaregiverName>(initial.caregiver);
  const [duplicateBlocksCount, setDuplicateBlocksCount] = useState<number>(
    initial.duplicateBlocksCount
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        dogs,
        pantry,
        logs,
        caregiver,
        duplicateBlocksCount,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota failures
    }
  }, [dogs, pantry, logs, caregiver, duplicateBlocksCount]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, detail?: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const selectedDog = useMemo(
    () => dogs.find((d) => d.id === selectedDogId) ?? dogs[0],
    [dogs, selectedDogId]
  );

  const confirmMeal = useCallback(
    (dogId: string, slot: 'morning' | 'evening') => {
      const dog = dogs.find((d) => d.id === dogId);
      if (!dog) return;
      const mealKey = slot === 'morning' ? 'morningMeal' : 'eveningMeal';
      if (dog[mealKey].fed) {
        setDuplicateBlocksCount((c) => c + 1);
        pushToast(
          'ป้องกันการให้ซ้ำแล้ว',
          `${dog.name} ได้รับ${dog[mealKey].label}ไปแล้ว`,
          'warning'
        );
        return;
      }

      const timeStr = slot === 'morning' ? '07:35' : '18:05';
      const meal = dog[mealKey];

      setDogs((prev) =>
        prev.map((d) => {
          if (d.id !== dogId) return d;
          const updatedMeal = {
            ...d[mealKey],
            fed: true,
            fedBy: caregiver,
            fedAt: timeStr,
          };
          const otherMeal = slot === 'morning' ? d.eveningMeal : d.morningMeal;
          const todayKcal =
            (updatedMeal.fed ? updatedMeal.kcal : 0) + (otherMeal.fed ? otherMeal.kcal : 0);
          return {
            ...d,
            [mealKey]: updatedMeal,
            weeklyKcal: d.weeklyKcal.map((day) =>
              day.isToday ? { ...day, kcal: todayKcal } : day
            ),
          };
        })
      );

      const newLog: FeedingLogEntry = {
        id: `log-${Date.now()}`,
        timestampLabel: `วันนี้ ${timeStr}`,
        dogId: dog.id,
        dogName: dog.name,
        mealSlot: slot,
        grams: meal.grams,
        kcal: meal.kcal,
        caregiver,
        status: 'กินหมดชาม',
        canRollback: true,
      };
      setLogs((prev) => [newLog, ...prev]);

      pushToast(
        `บันทึก${meal.label}ของ${dog.name}แล้ว`,
        `โดย ${caregiver} · ${meal.grams} กรัม (${meal.kcal} kcal) · ล็อคกันให้ซ้ำ`,
        'success'
      );
    },
    [caregiver, dogs, pushToast]
  );

  const undoMeal = useCallback(
    (dogId: string, slot: 'morning' | 'evening') => {
      const dog = dogs.find((d) => d.id === dogId);
      if (!dog) return;
      const mealKey = slot === 'morning' ? 'morningMeal' : 'eveningMeal';
      if (!dog[mealKey].fed) return;

      setDogs((prev) =>
        prev.map((d) => {
          if (d.id !== dogId) return d;
          const updatedMeal = {
            ...d[mealKey],
            fed: false,
            fedBy: undefined,
            fedAt: undefined,
          };
          const otherMeal = slot === 'morning' ? d.eveningMeal : d.morningMeal;
          const todayKcal =
            (updatedMeal.fed ? updatedMeal.kcal : 0) + (otherMeal.fed ? otherMeal.kcal : 0);
          return {
            ...d,
            [mealKey]: updatedMeal,
            weeklyKcal: d.weeklyKcal.map((day) =>
              day.isToday ? { ...day, kcal: todayKcal } : day
            ),
          };
        })
      );

      setLogs((prev) => {
        const idx = prev.findIndex(
          (l) =>
            l.dogId === dogId &&
            l.mealSlot === slot &&
            l.timestampLabel.startsWith('วันนี้') &&
            l.status !== 'ยกเลิกแล้ว'
        );
        if (idx === -1) return prev;
        return prev.map((entry, i) =>
          i === idx ? { ...entry, status: 'ยกเลิกแล้ว', canRollback: false } : entry
        );
      });

      pushToast(
        `ยกเลิกบันทึก${dog[mealKey].label}แล้ว`,
        `ปลดล็อคปุ่ม${dog[mealKey].label}ของ${dog.name}เรียบร้อย`,
        'info'
      );
    },
    [dogs, pushToast]
  );

  const rollbackLogEntry = useCallback(
    (logId: string) => {
      const entry = logs.find((l) => l.id === logId);
      if (!entry || !entry.canRollback) return;
      undoMeal(entry.dogId, entry.mealSlot);
    },
    [logs, undoMeal]
  );

  const savePortionPlan = useCallback(
    (dogId: string, formulaId: FormulaId, dailyGrams: number): boolean => {
      const dog = dogs.find((d) => d.id === dogId);
      const formula = FOOD_FORMULAS.find((f) => f.id === formulaId);
      if (!dog || !formula) return false;

      const hasConflict = formula.containsIngredients.some((ing) =>
        dog.allergies.some((a) => ing.includes(a) || a.includes(ing))
      );
      if (hasConflict) {
        pushToast(
          'ไม่สามารถบันทึกแผนอาหารได้',
          `พบส่วนผสมที่${dog.name}แพ้ใน${formula.name}`,
          'warning'
        );
        return false;
      }

      const morningGrams = Math.floor(dailyGrams / 2);
      const eveningGrams = dailyGrams - morningGrams;
      const dailyKcal = Math.round(dailyGrams * formula.kcalPerGram);
      const morningKcal = Math.round(dailyKcal / 2);
      const eveningKcal = dailyKcal - morningKcal;

      setDogs((prev) =>
        prev.map((d) => {
          if (d.id !== dogId) return d;
          const nextMorning = {
            ...d.morningMeal,
            grams: morningGrams,
            kcal: morningKcal,
            description: `${formula.shortName} ${morningGrams} กรัม + น้ำสะอาด (${morningKcal} kcal)`,
          };
          const nextEvening = {
            ...d.eveningMeal,
            grams: eveningGrams,
            kcal: eveningKcal,
            description: `${formula.shortName} ${eveningGrams} กรัม + ผักนึ่ง (${eveningKcal} kcal)`,
          };
          const todayKcal =
            (nextMorning.fed ? nextMorning.kcal : 0) +
            (nextEvening.fed ? nextEvening.kcal : 0);
          return {
            ...d,
            formulaId,
            formulaNote: formula.shortName,
            dailyGrams,
            dailyKcalGoal: dailyKcal,
            morningMeal: nextMorning,
            eveningMeal: nextEvening,
            weeklyKcal: d.weeklyKcal.map((day) =>
              day.isToday ? { ...day, kcal: todayKcal } : day
            ),
          };
        })
      );

      setSelectedDogId(dogId);
      pushToast(
        `บันทึกแผนอาหารของ${dog.name}แล้ว`,
        `${formula.shortName} · ${dailyGrams} ก./วัน (${dailyKcal} kcal)`,
        'success'
      );
      return true;
    },
    [dogs, pushToast]
  );

  const addPantryItem = useCallback(
    (item: Omit<PantryItem, 'id' | 'status'>) => {
      const diff = diffDaysFromReference(item.expiryDate);
      const status: PantryItem['status'] =
        diff < 0 ? 'expired' : item.daysLeft <= 5 ? 'low' : 'active';
      const newItem: PantryItem = {
        ...item,
        id: `bag-${Date.now()}`,
        status,
        remainingPct: status === 'expired' ? 0 : status === 'low' ? 20 : 100,
        remainingLabel:
          status === 'expired'
            ? `หมดอายุแล้ว ${Math.abs(diff)} วัน`
            : item.remainingLabel,
      };
      setPantry((prev) => [newItem, ...prev]);
      pushToast(
        status === 'expired'
          ? 'เพิ่มรายการแล้ว (ล็อคหมดอายุ)'
          : `เพิ่ม ${item.name} เข้าคลังแล้ว`,
        status === 'expired'
          ? 'ตรวจพบวันหมดอายุย้อนหลัง ระบบล็อคการใช้งานอัตโนมัติ'
          : `${item.bagSizeLabel} · หมดอายุ ${item.expiryDate}`,
        status === 'expired' ? 'warning' : 'success'
      );
    },
    [pushToast]
  );

  const updatePantryExpiry = useCallback(
    (id: string, expiryDate: string) => {
      const diff = diffDaysFromReference(expiryDate);
      setPantry((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextStatus: PantryItem['status'] =
            diff < 0 ? 'expired' : item.daysLeft <= 5 ? 'low' : 'active';
          return {
            ...item,
            expiryDate,
            status: nextStatus,
            remainingLabel:
              nextStatus === 'expired'
                ? `หมดอายุแล้ว ${Math.abs(diff)} วัน`
                : item.status === 'expired'
                  ? 'คงเหลือพร้อมใช้'
                  : item.remainingLabel,
          };
        })
      );
      pushToast(
        diff < 0 ? 'อัปเดตแล้ว · พบสินค้าหมดอายุ' : 'อัปเดตวันหมดอายุเรียบร้อย',
        expiryDate,
        diff < 0 ? 'warning' : 'info'
      );
    },
    [pushToast]
  );

  const toggleShoppingList = useCallback(
    (id: string) => {
      setPantry((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const next = !item.inShoppingList;
          pushToast(
            next ? `เพิ่ม ${item.name} ลงรายการสั่งซื้อแล้ว` : `นำ ${item.name} ออกจากรายการสั่งซื้อแล้ว`,
            next ? 'เตรียมสั่งซื้อล่วงหน้าก่อนอาหารหมด' : undefined,
            next ? 'success' : 'info'
          );
          return { ...item, inShoppingList: next };
        })
      );
    },
    [pushToast]
  );

  const restockPantryItem = useCallback(
    (id: string) => {
      setPantry((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            status: 'active',
            inShoppingList: false,
            remainingLabel: `เติมเต็ม (${item.bagSizeLabel})`,
            remainingPct: 100,
            daysLeft: Math.max(item.daysLeft, 21),
          };
        })
      );
      pushToast('เติมสต็อกเรียบร้อย', 'สถานะเปลี่ยนเป็นพร้อมใช้งาน', 'success');
    },
    [pushToast]
  );

  const removePantryItem = useCallback(
    (id: string) => {
      const target = pantry.find((p) => p.id === id);
      setPantry((prev) => prev.filter((item) => item.id !== id));
      if (target) {
        pushToast(`นำ ${target.name} ออกจากคลังแล้ว`, undefined, 'info');
      }
    },
    [pantry, pushToast]
  );

  const addDogProfile = useCallback(
    (input: {
      name: string;
      breed: string;
      gender: 'เพศผู้' | 'เพศเมีย';
      ageYears: number;
      weightKg: number;
      allergies: string[];
      imageKey: 'shiba' | 'poodle' | 'beagle';
    }) => {
      const dailyKcal = Math.round(70 * Math.pow(Math.max(1, input.weightKg), 0.75) * 1.4);
      const dailyGrams = Math.max(60, Math.round(dailyKcal / 2.55 / 5) * 5);
      const halfGrams = Math.floor(dailyGrams / 2);
      const halfKcal = Math.round(dailyKcal / 2);
      const defaultFormula: FormulaId = input.allergies.includes('ไก่') ? 'lamb' : 'salmon';
      const formula = FOOD_FORMULAS.find((f) => f.id === defaultFormula)!;

      const newDog: DogProfile = {
        id: `dog-${Date.now()}`,
        name: input.name,
        breed: input.breed,
        shortBreed: input.breed.split(' ')[0],
        gender: input.gender,
        ageYears: input.ageYears,
        weightKg: input.weightKg,
        weightTrendLabel: `${input.weightKg} กก. (เริ่มต้น)`,
        statusLabel: input.allergies.length > 0 ? `แพ้${input.allergies[0]}` : 'สุขภาพปกติ',
        statusTone: input.allergies.length > 0 ? 'alert' : 'neutral',
        allergies: input.allergies,
        dailyKcalGoal: dailyKcal,
        dailyGrams,
        recommendedGrams: dailyGrams,
        minSafeGrams: Math.max(40, Math.round(dailyGrams * 0.75 / 5) * 5),
        maxSafeGrams: Math.round(dailyGrams * 1.25 / 5) * 5,
        formulaId: defaultFormula,
        formulaNote: formula.shortName,
        image: DOG_IMAGES[input.imageKey],
        morningMeal: {
          time: '07:30 น.',
          label: 'มื้อเช้า',
          description: `${formula.shortName} ${halfGrams} กรัม + น้ำสะอาด (${halfKcal} kcal)`,
          grams: halfGrams,
          kcal: halfKcal,
          fed: false,
        },
        eveningMeal: {
          time: '18:00 น.',
          label: 'มื้อเย็น',
          description: `${formula.shortName} ${dailyGrams - halfGrams} กรัม + ผักนึ่ง (${dailyKcal - halfKcal} kcal)`,
          grams: dailyGrams - halfGrams,
          kcal: dailyKcal - halfKcal,
          fed: false,
        },
        weeklyKcal: [
          { day: 'ศ.', kcal: dailyKcal },
          { day: 'ส.', kcal: dailyKcal },
          { day: 'อา.', kcal: dailyKcal },
          { day: 'จ.', kcal: dailyKcal },
          { day: 'อ.', kcal: dailyKcal },
          { day: 'พ.', kcal: dailyKcal },
          { day: 'วันนี้', kcal: 0, isToday: true },
        ],
      };

      setDogs((prev) => [...prev, newDog]);
      setSelectedDogId(newDog.id);
      pushToast(`เพิ่มโปรไฟล์ ${input.name} เรียบร้อย`, `${dailyKcal} kcal/วัน`, 'success');
    },
    [pushToast]
  );

  const updateDogAllergies = useCallback(
    (dogId: string, allergies: string[]) => {
      setDogs((prev) =>
        prev.map((d) => {
          if (d.id !== dogId) return d;
          return {
            ...d,
            allergies,
            statusLabel:
              allergies.length > 0
                ? `แพ้${allergies[0]}`
                : d.id === 'brownie'
                  ? 'ควบคุมน้ำหนัก'
                  : 'สุขภาพปกติ',
            statusTone:
              allergies.length > 0
                ? 'alert'
                : d.id === 'brownie'
                  ? 'warning'
                  : 'neutral',
          };
        })
      );
      pushToast('อัปเดตรายการแพ้อาหารแล้ว', 'ระบบป้องกันเชื่อมต่ออัตโนมัติในหน้าคำนวณ', 'success');
    },
    [pushToast]
  );

  const deleteDogProfile = useCallback(
    (dogId: string) => {
      if (dogs.length <= 1) {
        pushToast('ไม่สามารถลบได้', 'ต้องมีโปรไฟล์สุนัขอย่างน้อย 1 ตัวในระบบ', 'warning');
        return;
      }
      const target = dogs.find((d) => d.id === dogId);
      setDogs((prev) => {
        const next = prev.filter((d) => d.id !== dogId);
        if (selectedDogId === dogId && next[0]) {
          setSelectedDogId(next[0].id);
        }
        return next;
      });
      if (target) {
        pushToast(`ลบโปรไฟล์ ${target.name} แล้ว`, undefined, 'info');
      }
    },
    [dogs, pushToast, selectedDogId]
  );

  const value: PawBiteContextValue = {
    activePage,
    setActivePage,
    selectedDogId,
    setSelectedDogId,
    selectedDog,
    dogs,
    pantry,
    logs,
    caregiver,
    setCaregiver,
    duplicateBlocksCount,
    confirmMeal,
    undoMeal,
    rollbackLogEntry,
    savePortionPlan,
    addPantryItem,
    updatePantryExpiry,
    toggleShoppingList,
    restockPantryItem,
    removePantryItem,
    addDogProfile,
    updateDogAllergies,
    deleteDogProfile,
    toasts,
    pushToast,
    dismissToast,
  };

  return <PawBiteContext.Provider value={value}>{children}</PawBiteContext.Provider>;
}

export function usePawBite() {
  const ctx = useContext(PawBiteContext);
  if (!ctx) throw new Error('usePawBite must be used within PawBiteProvider');
  return ctx;
}
