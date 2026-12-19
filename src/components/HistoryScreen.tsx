import { ShieldCheck, Undo2 } from 'lucide-react';
import { usePawBite } from '../context/PawBiteContext';
import { SafeImage } from './SafeImage';

export function HistoryScreen() {
  const {
    dogs,
    selectedDog,
    setSelectedDogId,
    logs,
    rollbackLogEntry,
    duplicateBlocksCount,
  } = usePawBite();

  const maxWeeklyKcal = Math.max(
    selectedDog.dailyKcalGoal,
    ...selectedDog.weeklyKcal.map((d) => d.kcal),
    1
  );
  const completedDays = selectedDog.weeklyKcal.filter((d) => !d.isToday);
  const avgKcal =
    completedDays.length > 0
      ? Math.round(completedDays.reduce((sum, d) => sum + d.kcal, 0) / completedDays.length)
      : selectedDog.dailyKcalGoal;

  const activeLogsCount = logs.filter((l) => l.status !== 'ยกเลิกแล้ว').length;
  const completedMealsTotal = 35 + activeLogsCount;
  const adherencePct = Math.min(
    100,
    Math.round((completedMealsTotal / (completedMealsTotal + 2)) * 100)
  );

  return (
    <div className="flex flex-col gap-[25.888px]">
      <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-[12.224px] font-medium text-neutral-600 mb-1.5">
            บันทึกย้อนหลัง 7 วัน · ระบุผู้ให้อาหารชัดเจน
          </p>
          <h1 className="text-[25.888px] md:text-[41.888px] leading-[1.24] font-bold tracking-[-0.5px] text-neutral-900 text-balance">
            ประวัติการกินและรายงานสุขภาพ
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="เลือกสุนัข">
          {dogs.map((dog) => (
            <button
              key={dog.id}
              type="button"
              role="tab"
              aria-selected={dog.id === selectedDog.id}
              onClick={() => setSelectedDogId(dog.id)}
              className={`px-4 py-2 rounded-full text-[13.666px] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 bg-white ${
                dog.id === selectedDog.id
                  ? 'border border-neutral-900 text-neutral-900 font-semibold'
                  : 'border border-neutral-300 text-neutral-600 font-medium hover:border-neutral-900 hover:text-neutral-900'
              }`}
            >
              {dog.name}
            </button>
          ))}
        </div>
      </section>

      {/* Golden Ratio 5:3 Split */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.618034fr_1fr] gap-[25.888px] items-start">
        {/* Left Stage */}
        <section className="flex flex-col gap-[25.888px]">
          {/* Weekly Health Hero Card */}
          <article className="bg-white border border-neutral-300 rounded-[12.224px] overflow-hidden grid grid-cols-1 sm:grid-cols-3">
            <div className="sm:col-span-1 bg-white border-b sm:border-b-0 sm:border-r border-neutral-300 aspect-[4/3] sm:aspect-auto sm:min-h-[190px]">
              <SafeImage
                src={selectedDog.image}
                alt={`${selectedDog.name} ${selectedDog.breed}`}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="sm:col-span-2 p-[25.888px] flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-[22.112px] leading-[30.558px] font-semibold text-neutral-900">
                    สรุปสุขภาพรายสัปดาห์ · {selectedDog.name}
                  </h2>
                  <p className="text-[13.666px] text-neutral-600 mt-0.5">
                    กินครบทุกมื้อ · พลังงานคงที่ตามเกณฑ์
                  </p>
                </div>
                <span className="font-mono text-[15px] font-semibold text-neutral-900 tabular-nums whitespace-nowrap">
                  {selectedDog.weightKg} กก.
                </span>
              </div>

              <div className="pt-3 border-t border-neutral-300 flex flex-wrap items-center justify-between gap-2 text-[13.666px]">
                <span className="text-neutral-600">บันทึกครบโดย สมชาย และ นุ่น</span>
                <span className="font-semibold text-neutral-900">ไม่พบการให้ซ้ำ</span>
              </div>
            </div>
          </article>

          {/* Weekly Calorie Wireframe Bar Chart */}
          <article className="bg-white border border-neutral-300 rounded-[12.224px] p-[25.888px] flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[22.112px] leading-[30.558px] font-semibold text-neutral-900">
                ความสม่ำเสมอรายสัปดาห์ ({selectedDog.name})
              </h2>
              <span className="font-mono text-[13.666px] font-semibold text-neutral-900 tabular-nums whitespace-nowrap">
                เฉลี่ย {avgKcal} kcal/วัน
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2.5 sm:gap-4 items-end h-44 pt-4">
              {selectedDog.weeklyKcal.map((day) => {
                const heightPct = Math.max(8, Math.round((day.kcal / maxWeeklyKcal) * 100));
                return (
                  <div
                    key={day.day}
                    className="flex flex-col items-center gap-2 h-full justify-end"
                    title={`${day.day}: ${day.kcal} kcal`}
                  >
                    <span className="font-mono text-[11px] text-neutral-600 tabular-nums">
                      {day.kcal}
                    </span>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-[4px] bg-white transition-all duration-300 border ${
                          day.isToday
                            ? 'border-neutral-900 border-dashed'
                            : 'border-neutral-900'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-[12.224px] whitespace-nowrap ${
                        day.isToday
                          ? 'text-neutral-900 font-semibold'
                          : 'text-neutral-600 font-medium'
                      }`}
                    >
                      {day.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Feeding Audit Log Table */}
          <article className="bg-white border border-neutral-300 rounded-[12.224px] overflow-hidden">
            <div className="p-[25.888px] border-b border-neutral-300">
              <h2 className="text-[22.112px] leading-[30.558px] font-semibold text-neutral-900">
                บันทึกการให้อาหารล่าสุด
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white border-b border-neutral-300 text-[12.224px] font-medium text-neutral-600">
                    <th className="py-3 px-4 whitespace-nowrap">เวลา</th>
                    <th className="py-3 px-4 whitespace-nowrap">สุนัข</th>
                    <th className="py-3 px-4 whitespace-nowrap">ปริมาณ</th>
                    <th className="py-3 px-4 whitespace-nowrap">ผู้บันทึก</th>
                    <th className="py-3 px-4 whitespace-nowrap">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-300 text-[13.666px]">
                  {logs.map((entry) => (
                    <tr key={entry.id} className="bg-white">
                      <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap text-neutral-600">
                        {entry.timestampLabel}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-neutral-900 whitespace-nowrap">
                        {entry.dogName}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap text-neutral-900">
                        {entry.grams} ก.
                      </td>
                      <td className="py-3.5 px-4 text-neutral-900 whitespace-nowrap">
                        {entry.caregiver}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <span
                            className={`text-[13.666px] ${
                              entry.status === 'ยกเลิกแล้ว'
                                ? 'text-neutral-600 line-through'
                                : 'text-neutral-900 font-medium'
                            }`}
                          >
                            {entry.status}
                          </span>
                          {entry.canRollback && entry.status !== 'ยกเลิกแล้ว' && (
                            <button
                              type="button"
                              onClick={() => rollbackLogEntry(entry.id)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-neutral-900 border border-neutral-300 text-[12.224px] font-semibold hover:border-neutral-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                            >
                              <Undo2 className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                              <span>ย้อนกลับ</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </section>

        {/* Right Rail: Adherence Summary & Duplicate Guard Log */}
        <aside className="flex flex-col gap-[25.888px]">
          <article className="bg-white border border-neutral-300 rounded-[12.224px] p-[25.888px] flex flex-col gap-5">
            <h2 className="text-[22.112px] leading-[30.558px] font-semibold text-neutral-900">
              ดัชนีวินัยมื้ออาหาร
            </h2>

            <div className="flex items-baseline gap-3">
              <span className="font-mono text-[41.888px] leading-[1.1] font-bold text-neutral-900 tabular-nums">
                {adherencePct}%
              </span>
              <span className="text-[15px] text-neutral-600">ตรงเวลาใน 7 วันที่ผ่านมา</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center pt-4 border-t border-neutral-300">
              <div className="bg-white border border-neutral-300 text-neutral-900 rounded-[9.889px] p-3">
                <span className="font-mono text-[25.888px] leading-[35.776px] font-semibold block tabular-nums">
                  {completedMealsTotal}
                </span>
                <span className="text-[12.224px] font-medium text-neutral-600">มื้อสำเร็จ</span>
              </div>
              <div className="bg-white border border-neutral-300 text-neutral-900 rounded-[9.889px] p-3">
                <span className="font-mono text-[25.888px] leading-[35.776px] font-semibold block tabular-nums">
                  2
                </span>
                <span className="text-[12.224px] font-medium text-neutral-600">ให้ช้า</span>
              </div>
              <div className="bg-white border border-neutral-300 text-neutral-900 rounded-[9.889px] p-3">
                <span className="font-mono text-[25.888px] leading-[35.776px] font-semibold block tabular-nums">
                  0
                </span>
                <span className="text-[12.224px] font-medium text-neutral-600">ให้ซ้ำ</span>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-300 flex flex-col gap-2.5">
              {dogs.map((dog) => (
                <div key={dog.id} className="flex items-center justify-between gap-2 text-[13.666px]">
                  <span className="text-neutral-600">น้ำหนัก{dog.name}</span>
                  <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                    {dog.weightTrendLabel}
                  </span>
                </div>
              ))}
            </div>
          </article>

          <div
            role="status"
            className="flex items-start gap-3.5 bg-white text-neutral-900 border border-neutral-900 rounded-[12.224px] p-4"
          >
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
            <div>
              <p className="text-[16px] font-semibold">
                ป้องกันการบันทึกซ้ำ {duplicateBlocksCount} ครั้ง
              </p>
              <p className="text-[13.666px] leading-[22.112px] mt-0.5 text-neutral-600">
                เมื่อวาน 18:15 น. ระบบช่วยแจ้งเตือนว่าสมชายได้ให้อาหารบราวนี่ไปแล้ว
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
