import { useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Edit3,
  Lock,
  Plus,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { usePawBite } from '../context/PawBiteContext';
import { ALLERGEN_SUGGESTIONS, DOG_IMAGES, TOXIC_FOODS } from '../data/initialData';
import { DogProfile } from '../types';
import { SafeImage } from './SafeImage';

export function ProfilesScreen() {
  const {
    dogs,
    addDogProfile,
    updateDogAllergies,
    deleteDogProfile,
    setSelectedDogId,
    setActivePage,
  } = usePawBite();

  const [pendingEditDogId, setPendingEditDogId] = useState<string | null>(null);
  const [editingDog, setEditingDog] = useState<DogProfile | null>(null);
  const [draftAllergies, setDraftAllergies] = useState<string[]>([]);
  const [customAllergen, setCustomAllergen] = useState('');
  const [pendingDeleteDogId, setPendingDeleteDogId] = useState<string | null>(null);

  const [showAddDogModal, setShowAddDogModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBreed, setNewBreed] = useState('');
  const [newGender, setNewGender] = useState<'เพศผู้' | 'เพศเมีย'>('เพศผู้');
  const [newAge, setNewAge] = useState(2);
  const [newWeight, setNewWeight] = useState(7.5);
  const [newImageKey, setNewImageKey] = useState<'shiba' | 'poodle' | 'beagle'>('shiba');
  const [newAllergies, setNewAllergies] = useState<string[]>([]);

  const openAllergyEditor = (dog: DogProfile) => {
    setPendingEditDogId(null);
    setEditingDog(dog);
    setDraftAllergies([...dog.allergies]);
    setCustomAllergen('');
  };

  const toggleDraftAllergen = (item: string) => {
    setDraftAllergies((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const addCustomAllergen = () => {
    const trimmed = customAllergen.trim();
    if (!trimmed) return;
    if (!draftAllergies.includes(trimmed)) {
      setDraftAllergies((prev) => [...prev, trimmed]);
    }
    setCustomAllergen('');
  };

  const handleSaveAllergies = () => {
    if (!editingDog) return;
    updateDogAllergies(editingDog.id, draftAllergies);
    setEditingDog(null);
  };

  const handleAddDogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newBreed.trim()) return;
    addDogProfile({
      name: newName.trim(),
      breed: newBreed.trim(),
      gender: newGender,
      ageYears: Math.max(1, Number(newAge) || 1),
      weightKg: Math.max(1, Number(newWeight) || 5),
      allergies: newAllergies,
      imageKey: newImageKey,
    });
    setNewName('');
    setNewBreed('');
    setNewAllergies([]);
    setShowAddDogModal(false);
  };

  return (
    <div className="flex flex-col gap-[25.888px]">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12.224px] font-medium text-neutral-600 mb-1.5">
            ข้อมูลสุขภาพและสิ่งที่แพ้ · เชื่อมโยงระบบป้องกันอัตโนมัติ
          </p>
          <h1 className="text-[25.888px] md:text-[41.888px] leading-[1.24] font-bold tracking-[-0.5px] text-neutral-900 text-balance">
            โปรไฟล์สุนัขและสิ่งที่แพ้
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAddDogModal(true)}
          className="inline-flex items-center justify-center gap-2 bg-white text-neutral-900 border border-neutral-900 px-5 py-2.5 rounded-full text-[13.666px] font-semibold hover:underline transition-colors shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
        >
          <UserPlus className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          <span>เพิ่มโปรไฟล์สุนัข</span>
        </button>
      </section>

      {/* Golden Ratio 5:3 Split */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.618034fr_1fr] gap-[25.888px] items-start">
        {/* Left Stage: Dog Profile Cards */}
        <section className="flex flex-col gap-4">
          {dogs.map((dog) => {
            const hasAllergy = dog.allergies.length > 0;
            const isPendingEdit = pendingEditDogId === dog.id;
            const isPendingDelete = pendingDeleteDogId === dog.id;

            return (
              <article
                key={dog.id}
                className={`bg-white rounded-[12.224px] overflow-hidden grid grid-cols-1 sm:grid-cols-3 border ${
                  hasAllergy ? 'border-neutral-900' : 'border-neutral-300'
                }`}
              >
                <div className="sm:col-span-1 bg-white border-b sm:border-b-0 sm:border-r border-neutral-300 aspect-[4/3] sm:aspect-auto sm:min-h-[200px]">
                  <SafeImage
                    src={dog.image}
                    alt={`${dog.name} ${dog.breed}`}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="sm:col-span-2 p-[25.888px] flex flex-col justify-between gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-[22.112px] leading-[30.558px] font-semibold text-neutral-900">
                        {dog.name} · {dog.breed}
                      </h2>
                      <p className="text-[13.666px] text-neutral-600 tabular-nums mt-0.5">
                        {dog.gender} · อายุ {dog.ageYears} ปี · น้ำหนัก {dog.weightKg} กก.
                      </p>
                      <p className="text-[13.666px] font-medium text-neutral-900 mt-1.5">
                        {hasAllergy ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Ban className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                            ห้ามให้: {dog.allergies.join(', ')}
                          </span>
                        ) : (
                          <span>
                            {dog.statusLabel === 'ควบคุมน้ำหนัก'
                              ? 'จำกัดแคลอรี · ไม่มีประวัติแพ้'
                              : 'ไม่มีประวัติแพ้อาหาร'}
                          </span>
                        )}
                      </p>
                    </div>

                    {dogs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setPendingDeleteDogId(isPendingDelete ? null : dog.id)}
                        aria-label={`ลบโปรไฟล์ ${dog.name}`}
                        className="p-2 rounded-full border border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Action Footer */}
                  <div className="pt-3 border-t border-neutral-300 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.666px]">
                      <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                        {dog.dailyKcalGoal} kcal / วัน
                      </span>
                      <span className="text-neutral-600">อาหารหลัก: {dog.formulaNote}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPendingEditDogId(isPendingEdit ? null : dog.id)}
                        className="inline-flex items-center gap-1.5 bg-white text-neutral-900 px-3.5 py-1.5 rounded-full text-[12.224px] font-semibold border border-neutral-300 hover:border-neutral-900 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                      >
                        <Edit3 className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                        <span>แก้ไขแท็กแพ้อาหาร</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDogId(dog.id);
                          setActivePage('dashboard');
                        }}
                        className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white text-neutral-900 border border-neutral-300 hover:border-neutral-900 text-[12.224px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                      >
                        ดูตารางมื้อ
                      </button>
                    </div>
                  </div>

                  {/* 2-Step Confirmation Banner before Editing Allergies */}
                  {isPendingEdit && (
                    <div
                      role="alert"
                      className="bg-white text-neutral-900 border border-neutral-900 rounded-[9.889px] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13.666px]"
                    >
                      <span>ยืนยันก่อนแก้ไขข้อมูลแพ้อาหารของ{dog.name}?</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPendingEditDogId(null)}
                          className="text-[12.224px] font-semibold bg-white border border-neutral-300 text-neutral-900 px-3.5 py-1 rounded-full hover:border-neutral-900"
                        >
                          ยกเลิก
                        </button>
                        <button
                          type="button"
                          onClick={() => openAllergyEditor(dog)}
                          className="text-[12.224px] font-semibold bg-white border border-neutral-900 text-neutral-900 px-3.5 py-1 rounded-full hover:underline"
                        >
                          ดำเนินการแก้ไข
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 2-Step Delete Confirmation Banner */}
                  {isPendingDelete && (
                    <div
                      role="alert"
                      className="bg-white text-neutral-900 border border-neutral-900 border-dashed rounded-[9.889px] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13.666px]"
                    >
                      <span>ยืนยันลบโปรไฟล์ "{dog.name}" ออกจากระบบ?</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPendingDeleteDogId(null)}
                          className="text-[12.224px] font-semibold bg-white border border-neutral-300 text-neutral-900 px-3.5 py-1 rounded-full hover:border-neutral-900"
                        >
                          ยกเลิก
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteDogProfile(dog.id);
                            setPendingDeleteDogId(null);
                          }}
                          className="text-[12.224px] font-semibold bg-white border border-neutral-900 text-neutral-900 px-3.5 py-1 rounded-full hover:underline"
                        >
                          ยืนยันลบ
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>

        {/* Right Rail: Toxic Foods Blacklist & Destructive Lock Notice */}
        <aside className="flex flex-col gap-[25.888px]">
          <article className="bg-white border border-neutral-300 rounded-[12.224px] p-[25.888px] flex flex-col gap-4">
            <div className="flex items-center gap-2.5 text-neutral-900">
              <AlertTriangle className="w-5 h-5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              <h2 className="text-[22.112px] leading-[30.558px] font-semibold text-neutral-900">
                อาหารต้องห้ามถาวร
              </h2>
            </div>

            <p className="text-[13.666px] leading-[22.112px] text-neutral-600">
              รายการอาหารคนที่เป็นพิษต่อสุนัขทุกตัว ระบบจะบล็อคการบันทึกโดยอัตโนมัติ
            </p>

            <ul className="flex flex-col divide-y divide-neutral-300 border border-neutral-300 rounded-[9.889px]">
              {TOXIC_FOODS.map((food) => (
                <li
                  key={food.id}
                  className="flex items-center justify-between gap-3 bg-white text-neutral-900 px-3.5 py-2.5"
                >
                  <span className="text-[15px] font-semibold">{food.name}</span>
                  <span className="text-[12.224px] font-medium text-neutral-600 whitespace-nowrap">
                    {food.hazard}
                  </span>
                </li>
              ))}
            </ul>
          </article>

          <div
            role="status"
            className="flex items-start gap-3.5 bg-white text-neutral-900 border border-neutral-900 rounded-[12.224px] p-4"
          >
            <Lock className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
            <div>
              <p className="text-[16px] font-semibold">ล็อคการแก้ไขข้อมูลการแพ้อาหาร</p>
              <p className="text-[13.666px] leading-[22.112px] mt-0.5 text-neutral-600">
                การลบแท็กอาหารที่แพ้หรือลบโปรไฟล์สุนัขต้องยืนยัน 2 ขั้นตอนเพื่อป้องกันการกดพลาด
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Allergy Editor Modal */}
      {editingDog && (
        <div
          className="fixed inset-0 z-50 bg-white/85 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="allergy-edit-title"
        >
          <div className="bg-white border border-neutral-900 rounded-[12.224px] max-w-md w-full p-[25.888px] flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 id="allergy-edit-title" className="text-[22.112px] font-semibold text-neutral-900">
                แก้ไขแท็กแพ้อาหาร · {editingDog.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditingDog(null)}
                aria-label="ปิดหน้าต่าง"
                className="p-1.5 rounded-full border border-transparent hover:border-neutral-300 text-neutral-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {ALLERGEN_SUGGESTIONS.map((item) => {
                const active = draftAllergies.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleDraftAllergen(item)}
                    className={`px-3.5 py-1.5 rounded-full text-[13.666px] border transition-colors bg-white ${
                      active
                        ? 'text-neutral-900 border-neutral-900 font-semibold'
                        : 'text-neutral-600 border-neutral-300 font-medium hover:border-neutral-900'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                value={customAllergen}
                onChange={(e) => setCustomAllergen(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomAllergen();
                  }
                }}
                placeholder="เพิ่มส่วนผสมอื่นที่แพ้..."
                className="flex-1 rounded-[9.889px] border border-neutral-300 bg-white px-3.5 py-2 text-[14px] focus:border-neutral-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={addCustomAllergen}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-white text-neutral-900 border border-neutral-300 text-[13.666px] font-semibold hover:border-neutral-900"
              >
                <Plus className="w-4 h-4" />
                เพิ่ม
              </button>
            </div>

            {draftAllergies.length > 0 && (
              <p className="text-[13.666px] text-neutral-600">
                รายการที่เลือก: <strong className="text-neutral-900">{draftAllergies.join(', ')}</strong>
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-neutral-300">
              <button
                type="button"
                onClick={() => setEditingDog(null)}
                className="px-4 py-2 rounded-full bg-white border border-neutral-300 text-[13.666px] font-semibold hover:border-neutral-900"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleSaveAllergies}
                className="px-5 py-2 rounded-full bg-white border border-neutral-900 text-neutral-900 text-[13.666px] font-semibold hover:underline"
              >
                บันทึกการเปลี่ยนแปลง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Dog Profile Modal */}
      {showAddDogModal && (
        <div
          className="fixed inset-0 z-50 bg-white/85 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-dog-title"
        >
          <div className="bg-white border border-neutral-900 rounded-[12.224px] max-w-md w-full p-[25.888px] flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 id="add-dog-title" className="text-[22.112px] font-semibold text-neutral-900">
                เพิ่มโปรไฟล์สุนัข
              </h2>
              <button
                type="button"
                onClick={() => setShowAddDogModal(false)}
                aria-label="ปิดหน้าต่าง"
                className="p-1.5 rounded-full border border-transparent hover:border-neutral-300 text-neutral-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDogSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13.666px] font-semibold mb-1.5" htmlFor="dog-name">
                    ชื่อสุนัข
                  </label>
                  <input
                    id="dog-name"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="เช่น โมจิ"
                    className="w-full rounded-[9.889px] border border-neutral-300 bg-white px-3.5 py-2.5 text-[15px] focus:border-neutral-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13.666px] font-semibold mb-1.5" htmlFor="dog-breed">
                    สายพันธุ์
                  </label>
                  <input
                    id="dog-breed"
                    required
                    value={newBreed}
                    onChange={(e) => setNewBreed(e.target.value)}
                    placeholder="เช่น คอร์กี้"
                    className="w-full rounded-[9.889px] border border-neutral-300 bg-white px-3.5 py-2.5 text-[15px] focus:border-neutral-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    className="block text-[13.666px] font-semibold mb-1.5"
                    htmlFor="dog-gender"
                  >
                    เพศ
                  </label>
                  <select
                    id="dog-gender"
                    value={newGender}
                    onChange={(e) => setNewGender(e.target.value as 'เพศผู้' | 'เพศเมีย')}
                    className="w-full rounded-[9.889px] border border-neutral-300 bg-white px-2.5 py-2.5 text-[14px] focus:border-neutral-900 focus:outline-none"
                  >
                    <option value="เพศผู้">เพศผู้</option>
                    <option value="เพศเมีย">เพศเมีย</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13.666px] font-semibold mb-1.5" htmlFor="dog-age">
                    อายุ (ปี)
                  </label>
                  <input
                    id="dog-age"
                    type="number"
                    min={1}
                    max={25}
                    value={newAge}
                    onChange={(e) => setNewAge(Number(e.target.value))}
                    className="w-full rounded-[9.889px] border border-neutral-300 bg-white px-3 py-2.5 font-mono text-[15px] tabular-nums focus:border-neutral-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    className="block text-[13.666px] font-semibold mb-1.5"
                    htmlFor="dog-weight"
                  >
                    น้ำหนัก (กก.)
                  </label>
                  <input
                    id="dog-weight"
                    type="number"
                    step="0.1"
                    min={1}
                    max={80}
                    value={newWeight}
                    onChange={(e) => setNewWeight(Number(e.target.value))}
                    className="w-full rounded-[9.889px] border border-neutral-300 bg-white px-3 py-2.5 font-mono text-[15px] tabular-nums focus:border-neutral-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="block text-[13.666px] font-semibold mb-2">เลือกภาพประจำตัว</span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['shiba', 'poodle', 'beagle'] as const).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setNewImageKey(key)}
                      className={`aspect-square rounded-[9.889px] overflow-hidden border transition-all ${
                        newImageKey === key
                          ? 'border-neutral-900 ring-1 ring-neutral-900'
                          : 'border-neutral-300 opacity-70'
                      }`}
                    >
                      <SafeImage
                        src={DOG_IMAGES[key]}
                        alt={key}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-[13.666px] font-semibold mb-2">สิ่งที่แพ้ (ถ้ามี)</span>
                <div className="flex flex-wrap gap-1.5">
                  {ALLERGEN_SUGGESTIONS.slice(0, 4).map((item) => {
                    const active = newAllergies.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() =>
                          setNewAllergies((prev) =>
                            prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
                          )
                        }
                        className={`px-3 py-1 rounded-full text-[12.224px] border bg-white ${
                          active
                            ? 'text-neutral-900 border-neutral-900 font-semibold'
                            : 'text-neutral-600 border-neutral-300 font-medium'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDogModal(false)}
                  className="px-4 py-2 rounded-full bg-white border border-neutral-300 text-[13.666px] font-semibold hover:border-neutral-900"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-white border border-neutral-900 text-neutral-900 text-[13.666px] font-semibold hover:underline"
                >
                  สร้างโปรไฟล์
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
