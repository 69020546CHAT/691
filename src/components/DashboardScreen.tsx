import {
  CheckCircle2,
  Clock,
  Lock,
  Moon,
  Package,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Undo2,
} from 'lucide-react';
import { usePawBite } from '../context/PawBiteContext';
import { SafeImage } from './SafeImage';

export function DashboardScreen() {
  const {
    dogs,
    selectedDog,
    setSelectedDogId,
    setActivePage,
    confirmMeal,
    undoMeal,
    caregiver,
    setCaregiver,
    pantry,
  } = usePawBite();

  const givenKcal =
    (selectedDog.morningMeal.fed ? selectedDog.morningMeal.kcal : 0) +
    (selectedDog.eveningMeal.fed ? selectedDog.eveningMeal.kcal : 0);
  const leftKcal = Math.max(0, selectedDog.dailyKcalGoal - givenKcal);
  const progressPct =
    selectedDog.dailyKcalGoal > 0
      ? Math.min(100, Math.round((givenKcal / selectedDog.dailyKcalGoal) * 100))
      : 0;

  const lowStockItem = pantry.find((p) => p.status === 'low');
  const expiredItem = pantry.find((p) => p.status === 'expired');

  return (
    <div className="flex flex-col gap-[25.888px]">
      {/* Page Title + Dog Switcher */}
      <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-[12.224px] font-medium text-neutral-600 mb-1.5">
            วันพฤหัสบดีที่ 10 ธันวาคม · บ้านคุณสมชาย
          </p>
          <h1 className="text-[25.888px] md:text-[41.888px] leading-[1.24] font-bold tracking-[-0.5px] text-neutral-900 text-balance">
            ตารางมื้ออาหารวันนี้
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="เลือกสุนัข">
          {dogs.map((dog) => {
            const active = dog.id === selectedDog.id;
            return (
              <button
                key={dog.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedDogId(dog.id)}
                className={`inline-flex items-center px-4 py-2 rounded-full text-[13.666px] whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 bg-white ${
                  active
                    ? 'border border-neutral-900 text-neutral-900 font-semibold'
                    : 'border border-neutral-300 text-neutral-600 font-medium hover:border-neutral-900 hover:text-neutral-900'
                }`}
              >
                {dog.name} ({dog.shortBreed})
              </button>
            );
          })}
        </div>
      </section>

      {/* Golden Ratio 5:3 Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.618034fr_1fr] gap-[25.888px] items-start">
        {/* Left Main Stage */}
        <div className="flex flex-col gap-[25.888px]">
          {/* Hero Portrait Card */}
          <article className="bg-white border border-neutral-300 rounded-[12.224px] overflow-hidden grid grid-cols-1 md:grid-cols-3">
            <div className="md:col-span-1 bg-white border-b md:border-b-0 md:border-r border-neutral-300 aspect-[4/3] md:aspect-auto md:min-h-[260px]">
              <SafeImage
                src={selectedDog.image}
                alt={`${selectedDog.name} สุนัขพันธุ์${selectedDog.breed}`}
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="md:col-span-2 p-[25.888px] flex flex-col justify-between gap-[25.888px]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-[25.888px] leading-[35.776px] font-semibold text-neutral-900">
                    {selectedDog.name}
                  </h2>
                  <p className="text-[16px] leading-[25.888px] text-neutral-600 mt-0.5 tabular-nums">
                    {selectedDog.breed} · อายุ {selectedDog.ageYears} ปี · น้ำหนัก{' '}
                    {selectedDog.weightKg} กก. · {selectedDog.statusLabel}
                  </p>
                </div>
                <div className="text-left md:text-right">
                  <span className="text-[12.224px] font-medium text-neutral-600 block">
                    เป้าหมายพลังงานวันนี้
                  </span>
                  <span className="font-mono text-[25.888px] leading-[35.776px] font-semibold text-neutral-900 tabular-nums">
                    {selectedDog.dailyKcalGoal} kcal
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-300 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[12.224px] font-medium text-neutral-600 block">
                    สูตรอาหารหลักที่ใช้งาน
                  </span>
                  <span className="text-[16px] font-semibold text-neutral-900 tabular-nums">
                    {selectedDog.formulaNote} ({selectedDog.dailyGrams} กรัม/วัน)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePage('calculator')}
                  className="inline-flex items-center gap-2 bg-white text-neutral-900 px-4 py-2 rounded-full text-[13.666px] font-semibold border border-neutral-300 hover:border-neutral-900 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                >
                  <SlidersHorizontal className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  <span>ปรับสัดส่วน</span>
                </button>
              </div>
            </div>
          </article>

          {/* Today's Meal Checklist */}
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[22.112px] leading-[30.558px] font-semibold text-neutral-900">
                รายการมื้ออาหารประจำวัน
              </h2>

              <div className="flex items-center gap-2 text-[12.224px] text-neutral-600">
                <span>ผู้บันทึก:</span>
                <div className="inline-flex items-center gap-1 p-0.5 bg-white rounded-full border border-neutral-300">
                  {(['สมชาย', 'นุ่น'] as const).map((person) => (
                    <button
                      key={person}
                      type="button"
                      onClick={() => setCaregiver(person)}
                      className={`px-3 py-1 rounded-full transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 bg-white ${
                        caregiver === person
                          ? 'border border-neutral-900 text-neutral-900 font-semibold'
                          : 'border border-transparent text-neutral-600 hover:text-neutral-900 font-medium'
                      }`}
                    >
                      {person}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Morning Meal Card */}
            <article
              className={`bg-white rounded-[12.224px] p-[25.888px] flex flex-col sm:flex-row sm:items-center justify-between gap-4 border ${
                selectedDog.morningMeal.fed ? 'border-neutral-300' : 'border-neutral-900'
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-[41.888px] h-[41.888px] rounded-full bg-white border flex items-center justify-center shrink-0 ${
                    selectedDog.morningMeal.fed
                      ? 'border-neutral-300 text-neutral-600'
                      : 'border-neutral-900 text-neutral-900'
                  }`}
                >
                  <Sun className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[19.776px] leading-[27.33px] font-semibold text-neutral-900">
                    มื้อเช้า · {selectedDog.morningMeal.time}
                  </h3>
                  <p className="text-[12.224px] font-medium text-neutral-600 mt-0.5">
                    {selectedDog.morningMeal.fed ? (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                        ให้แล้วโดย {selectedDog.morningMeal.fedBy ?? 'สมชาย'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                        รอให้อาหาร
                      </span>
                    )}
                  </p>
                  <p className="text-[16px] leading-[25.888px] text-neutral-600 mt-1.5 tabular-nums">
                    {selectedDog.morningMeal.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {selectedDog.morningMeal.fed ? (
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center justify-center gap-2 bg-white text-neutral-400 px-5 py-2.5 rounded-full text-[13.666px] font-semibold cursor-not-allowed border border-dashed border-neutral-300 whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                    <span>บันทึกแล้ว</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => confirmMeal(selectedDog.id, 'morning')}
                    className="inline-flex items-center justify-center gap-2 bg-white text-neutral-900 border border-neutral-900 px-5 py-2.5 rounded-full text-[13.666px] font-semibold hover:bg-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                  >
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                    <span>ยืนยันให้มื้อเช้า</span>
                  </button>
                )}
              </div>
            </article>

            {/* Evening Meal Card */}
            <article
              className={`bg-white rounded-[12.224px] p-[25.888px] flex flex-col sm:flex-row sm:items-center justify-between gap-4 border ${
                selectedDog.eveningMeal.fed ? 'border-neutral-300' : 'border-neutral-900'
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-[41.888px] h-[41.888px] rounded-full bg-white border flex items-center justify-center shrink-0 ${
                    selectedDog.eveningMeal.fed
                      ? 'border-neutral-300 text-neutral-600'
                      : 'border-neutral-900 text-neutral-900'
                  }`}
                >
                  <Moon className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[19.776px] leading-[27.33px] font-semibold text-neutral-900">
                    มื้อเย็น · {selectedDog.eveningMeal.time}
                  </h3>
                  <p className="text-[12.224px] font-medium text-neutral-600 mt-0.5">
                    {selectedDog.eveningMeal.fed ? (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                        ให้แล้วโดย {selectedDog.eveningMeal.fedBy ?? caregiver} · ล็อคกันให้ซ้ำ
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                        รอให้อาหาร
                      </span>
                    )}
                  </p>
                  <p className="text-[16px] leading-[25.888px] text-neutral-600 mt-1.5 tabular-nums">
                    {selectedDog.eveningMeal.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {selectedDog.eveningMeal.fed ? (
                  <>
                    <button
                      type="button"
                      onClick={() => undoMeal(selectedDog.id, 'evening')}
                      className="inline-flex items-center justify-center gap-1.5 bg-white text-neutral-900 px-4 py-2.5 rounded-full text-[13.666px] font-semibold border border-neutral-300 hover:border-neutral-900 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                    >
                      <Undo2 className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                      <span>เลิกทำ</span>
                    </button>
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center justify-center gap-2 bg-white text-neutral-400 px-5 py-2.5 rounded-full text-[13.666px] font-semibold cursor-not-allowed border border-dashed border-neutral-300 whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                      <span>บันทึกแล้ว</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => confirmMeal(selectedDog.id, 'evening')}
                    className="inline-flex items-center justify-center gap-2 bg-white text-neutral-900 border border-neutral-900 px-5 py-2.5 rounded-full text-[13.666px] font-semibold hover:underline transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                  >
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                    <span>ยืนยันให้มื้อเย็น</span>
                  </button>
                )}
              </div>
            </article>
          </section>
        </div>

        {/* Right Secondary Rail */}
        <aside className="flex flex-col gap-[25.888px]">
          {/* Daily Calorie Progress */}
          <article className="bg-white border border-neutral-300 rounded-[12.224px] p-[25.888px] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[22.112px] leading-[30.558px] font-semibold text-neutral-900">
                พลังงานสะสมวันนี้
              </h2>
              <span className="font-mono text-[13.666px] font-medium text-neutral-900 tabular-nums whitespace-nowrap">
                {givenKcal} / {selectedDog.dailyKcalGoal} kcal
              </span>
            </div>

            <div className="w-full h-3 bg-white border border-neutral-300 rounded-full overflow-hidden p-[2px]">
              <div
                className="h-full bg-white border border-neutral-900 rounded-full transition-[width] duration-300 ease-out"
                style={{ width: `${progressPct}%` }}
                role="progressbar"
                aria-valuenow={givenKcal}
                aria-valuemin={0}
                aria-valuemax={selectedDog.dailyKcalGoal}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-neutral-300">
              <div>
                <span className="text-[12.224px] font-medium text-neutral-600 block">
                  ให้ไปแล้ว
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-[25.888px] leading-[35.776px] font-semibold text-neutral-900 tabular-nums">
                    {givenKcal}
                  </span>
                  <span className="text-[13.666px] text-neutral-600">kcal</span>
                </div>
              </div>
              <div>
                <span className="text-[12.224px] font-medium text-neutral-600 block">
                  คงเหลือวันนี้
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-[25.888px] leading-[35.776px] font-semibold text-neutral-600 tabular-nums">
                    {leftKcal}
                  </span>
                  <span className="text-[13.666px] text-neutral-600">kcal</span>
                </div>
              </div>
            </div>
          </article>

          {/* Guardrail Summary */}
          <section className="flex flex-col gap-4">
            <h2 className="text-[22.112px] leading-[30.558px] font-semibold text-neutral-900">
              ระบบป้องกันความผิดพลาด
            </h2>

            <div
              role="status"
              className="flex items-start gap-3.5 bg-white text-neutral-900 border border-neutral-900 rounded-[12.224px] p-4"
            >
              <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
              <div>
                <p className="text-[16px] font-semibold">
                  {selectedDog.morningMeal.fed
                    ? 'ล็อคปุ่มมื้อเช้าแล้ว'
                    : 'พร้อมบันทึกมื้อเช้า'}
                </p>
                <p className="text-[13.666px] leading-[22.112px] mt-0.5 text-neutral-600">
                  {selectedDog.morningMeal.fed
                    ? 'ป้องกันคนในบ้านตักอาหารให้ซ้ำซ้อนโดยไม่ได้ตั้งใจ'
                    : 'เมื่อกดยืนยันแล้ว ปุ่มจะถูกล็อคอัตโนมัติเพื่อกันการให้ซ้ำ'}
                </p>
              </div>
            </div>

            {lowStockItem ? (
              <button
                type="button"
                onClick={() => setActivePage('pantry')}
                className="text-left flex items-start gap-3.5 bg-white text-neutral-900 border border-neutral-300 hover:border-neutral-900 rounded-[12.224px] p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              >
                <Package className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <p className="text-[16px] font-semibold">
                    {lowStockItem.name} เหลือ {lowStockItem.daysLeft} วัน
                  </p>
                  <p className="text-[13.666px] leading-[22.112px] mt-0.5 text-neutral-600">
                    {expiredItem
                      ? `และมี ${expiredItem.name} หมดอายุแล้ว กดเพื่อตรวจสอบคลังอาหาร`
                      : 'ควรเตรียมสั่งซื้อเพิ่มล่วงหน้า กดเพื่อเปิดคลังอาหาร'}
                  </p>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActivePage('pantry')}
                className="text-left flex items-start gap-3.5 bg-white text-neutral-900 border border-neutral-300 hover:border-neutral-900 rounded-[12.224px] p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              >
                <Package className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <p className="text-[16px] font-semibold">คลังอาหารพร้อมใช้งาน</p>
                  <p className="text-[13.666px] leading-[22.112px] mt-0.5 text-neutral-600">
                    ไม่มีรายการใกล้หมดในสัปดาห์นี้
                  </p>
                </div>
              </button>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
