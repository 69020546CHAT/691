import { useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Clock,
  Lock,
  PackagePlus,
  QrCode,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { usePawBite } from '../context/PawBiteContext';
import { DOG_IMAGES, QR_SAMPLE_BAGS } from '../data/initialData';
import { PantryStatus } from '../types';
import { formatThaiShortDate } from '../utils/format';
import { SafeImage } from './SafeImage';

export function PantryScreen() {
  const {
    pantry,
    dogs,
    addPantryItem,
    updatePantryExpiry,
    toggleShoppingList,
    restockPantryItem,
    removePantryItem,
  } = usePawBite();

  const [filterStatus, setFilterStatus] = useState<'all' | PantryStatus>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [bagName, setBagName] = useState('');
  const [bagSize, setBagSize] = useState('ถุง 3 กก.');
  const [targetDog, setTargetDog] = useState('ถุงทอง');
  const [daysLeft, setDaysLeft] = useState(20);
  const [expiryDate, setExpiryDate] = useState('2027-08-18');

  const featuredItem = pantry.find((p) => p.featured) ?? pantry[0];
  const readyCount = pantry.filter((p) => p.status === 'active').length;
  const lowCount = pantry.filter((p) => p.status === 'low').length;
  const expiredCount = pantry.filter((p) => p.status === 'expired').length;

  const filteredItems =
    filterStatus === 'all' ? pantry : pantry.filter((item) => item.status === filterStatus);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bagName.trim()) return;
    addPantryItem({
      name: bagName.trim(),
      bagSizeLabel: bagSize.trim() || 'ถุง 2 กก.',
      targetDogLabel: targetDog,
      remainingLabel: `คงเหลือ ${bagSize.trim() || 'เต็มถุง'}`,
      daysLeft: Math.max(1, Number(daysLeft) || 14),
      expiryDate,
    });
    setBagName('');
    setShowAddModal(false);
  };

  const handleQrSelect = (sample: (typeof QR_SAMPLE_BAGS)[number]) => {
    addPantryItem({
      name: sample.name,
      bagSizeLabel: sample.bagSizeLabel,
      targetDogLabel: sample.targetDogLabel,
      formulaId: sample.formulaId,
      remainingLabel: sample.remainingLabel,
      daysLeft: sample.daysLeft,
      expiryDate: sample.expiryDate,
    });
    setShowQrModal(false);
  };

  return (
    <div className="flex flex-col gap-[25.888px]">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12.224px] font-medium text-neutral-600 mb-1.5">
            ติดตามความสดใหม่ · ล็อคอาหารหมดอายุอัตโนมัติ
          </p>
          <h1 className="text-[25.888px] md:text-[41.888px] leading-[1.24] font-bold tracking-[-0.5px] text-neutral-900 text-balance">
            คลังอาหารและวันหมดอายุ
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 bg-white text-neutral-900 border border-neutral-900 px-5 py-2.5 rounded-full text-[13.666px] font-semibold hover:underline transition-colors shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
        >
          <PackagePlus className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          <span>เพิ่มถุงอาหารใหม่</span>
        </button>
      </section>

      {/* Golden Ratio 5:3 Split */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.618034fr_1fr] gap-[25.888px] items-start">
        {/* Left Stage */}
        <section className="flex flex-col gap-4">
          {/* Featured Active Stock Card */}
          {featuredItem && (
            <article className="bg-white border border-neutral-300 rounded-[12.224px] overflow-hidden grid grid-cols-1 sm:grid-cols-3">
              <div className="sm:col-span-1 bg-white border-b sm:border-b-0 sm:border-r border-neutral-300 h-48 sm:h-auto">
                <SafeImage
                  src={DOG_IMAGES.bowl}
                  alt={featuredItem.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-2 p-[25.888px] flex flex-col justify-between gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[22.112px] leading-[30.558px] font-semibold text-neutral-900">
                      คลังอาหารหลักวันนี้
                    </h2>
                    <p className="text-[13.666px] text-neutral-600 mt-0.5">
                      {featuredItem.targetDogLabel} · {featuredItem.name}
                    </p>
                  </div>
                  <span className="font-mono text-[13.666px] font-semibold text-neutral-900 tabular-nums whitespace-nowrap">
                    คงเหลือ {featuredItem.remainingPct ?? 60}%
                  </span>
                </div>

                <div className="pt-3 border-t border-neutral-300 flex flex-wrap items-center justify-between gap-2 text-[13.666px]">
                  <span className="text-neutral-600 tabular-nums">
                    เพียงพอสำหรับอีก {featuredItem.daysLeft} วัน
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-900">
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                    {featuredItem.status === 'expired' ? 'หมดอายุแล้ว' : 'ปลอดภัย · ไม่หมดอายุ'}
                  </span>
                </div>
              </div>
            </article>
          )}

          {/* QR Scanner + Expiry Date Picker Bar */}
          <article className="bg-white border border-neutral-300 rounded-[12.224px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="inline-flex items-center gap-2 bg-white text-neutral-900 border border-neutral-900 px-4 py-2 rounded-full text-[13.666px] font-semibold hover:underline transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              >
                <QrCode className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                <span>สแกน QR / Barcode ถุงอาหาร</span>
              </button>

              {featuredItem && (
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="featured-expiry-picker"
                    className="text-[12.224px] font-medium text-neutral-600 whitespace-nowrap"
                  >
                    วันหมดอายุถุงหลัก:
                  </label>
                  <input
                    id="featured-expiry-picker"
                    type="date"
                    value={featuredItem.expiryDate}
                    onChange={(e) => updatePantryExpiry(featuredItem.id, e.target.value)}
                    className="rounded-[9.889px] border border-neutral-300 bg-white font-mono text-[13.666px] text-neutral-900 px-3 py-1.5 focus:border-neutral-900 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </article>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {(
              [
                { id: 'all', label: `ทั้งหมด (${pantry.length})` },
                { id: 'active', label: `พร้อมใช้ (${readyCount})` },
                { id: 'low', label: `ใกล้หมด (${lowCount})` },
                { id: 'expired', label: `หมดอายุ (${expiredCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-[12.224px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 bg-white ${
                  filterStatus === tab.id
                    ? 'border border-neutral-900 text-neutral-900 font-semibold'
                    : 'border border-neutral-300 text-neutral-600 font-medium hover:border-neutral-900 hover:text-neutral-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Inventory Items */}
          <div className="flex flex-col gap-3">
            {filteredItems.map((item) => {
              const isExpired = item.status === 'expired';
              const isLow = item.status === 'low';
              return (
                <article
                  key={item.id}
                  className={`bg-white rounded-[12.224px] p-5 flex flex-col gap-3 border ${
                    isExpired
                      ? 'border-neutral-900 border-dashed'
                      : isLow
                        ? 'border-neutral-900'
                        : 'border-neutral-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <h3 className="text-[19.776px] leading-[27.33px] font-semibold text-neutral-900">
                        {item.name} ({item.bagSizeLabel})
                      </h3>
                      <p className="text-[13.666px] text-neutral-600 tabular-nums">
                        {isExpired ? (
                          <span className="inline-flex items-center gap-1 font-medium text-neutral-900">
                            <Ban className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                            {item.remainingLabel}
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 font-medium text-neutral-900">
                            <Clock className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                            ใกล้หมด · {item.remainingLabel}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2
                              className="w-3.5 h-3.5"
                              strokeWidth={1.6}
                              aria-hidden="true"
                            />
                            {item.remainingLabel}
                          </span>
                        )}
                        <span className="mx-2" aria-hidden="true">
                          ·
                        </span>
                        <span>สำหรับ: {item.targetDogLabel}</span>
                        <span className="mx-2" aria-hidden="true">
                          ·
                        </span>
                        <span>หมดอายุ {formatThaiShortDate(item.expiryDate)}</span>
                      </p>
                      {item.note && (
                        <p className="text-[12.224px] text-neutral-600 mt-0.5">
                          {item.note}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isExpired ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDeleteId(confirmDeleteId === item.id ? null : item.id)
                            }
                            aria-label={`นำ ${item.name} ออกจากคลัง`}
                            className="inline-flex items-center justify-center p-2.5 rounded-full bg-white text-neutral-900 border border-neutral-300 hover:border-neutral-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled
                            className="inline-flex items-center justify-center gap-1.5 bg-white text-neutral-400 px-4 py-2 rounded-full text-[13.666px] font-semibold cursor-not-allowed border border-dashed border-neutral-300 whitespace-nowrap"
                          >
                            <Lock className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                            <span>ห้ามใช้งาน</span>
                          </button>
                        </>
                      ) : isLow ? (
                        <>
                          <button
                            type="button"
                            onClick={() => toggleShoppingList(item.id)}
                            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-[13.666px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 bg-white ${
                              item.inShoppingList
                                ? 'text-neutral-900 border border-neutral-900'
                                : 'text-neutral-900 border border-neutral-300 hover:border-neutral-900'
                            }`}
                          >
                            <ShoppingCart className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                            <span>{item.inShoppingList ? 'อยู่ในรายการสั่งซื้อ' : 'จดสั่งซื้อ'}</span>
                          </button>
                          {item.inShoppingList && (
                            <button
                              type="button"
                              onClick={() => restockPantryItem(item.id)}
                              className="inline-flex items-center px-3.5 py-2 rounded-full bg-white text-neutral-900 border border-neutral-900 text-[12.224px] font-semibold hover:underline whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                            >
                              รับของเข้าคลัง
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="font-mono text-[13.666px] font-semibold text-neutral-900 tabular-nums whitespace-nowrap">
                          ใช้ได้ {item.daysLeft} วัน
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 2-step removal confirmation for expired items */}
                  {confirmDeleteId === item.id && (
                    <div
                      role="alert"
                      className="flex flex-wrap items-center justify-between gap-3 bg-white text-neutral-900 border border-neutral-900 rounded-[9.889px] px-4 py-2.5 text-[13.666px]"
                    >
                      <span>ยืนยันนำ "{item.name}" ที่หมดอายุออกจากคลัง?</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3.5 py-1.5 rounded-full bg-white border border-neutral-300 text-[12.224px] font-semibold text-neutral-900 hover:border-neutral-900"
                        >
                          ยกเลิก
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removePantryItem(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-white border border-neutral-900 text-neutral-900 text-[12.224px] font-semibold hover:underline"
                        >
                          ยืนยันลบออก
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}

            {filteredItems.length === 0 && (
              <div className="bg-white border border-neutral-300 rounded-[12.224px] p-8 text-center text-neutral-600 text-[15px]">
                ไม่มีรายการอาหารในหมวดที่เลือก
              </div>
            )}
          </div>
        </section>

        {/* Right Rail: Summary & Safety Notice */}
        <aside className="flex flex-col gap-[25.888px]">
          <article className="bg-white border border-neutral-300 rounded-[12.224px] p-[25.888px] flex flex-col gap-5">
            <h2 className="text-[22.112px] leading-[30.558px] font-semibold text-neutral-900">
              สรุปความพร้อมคลังอาหาร
            </h2>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-white border border-neutral-300 text-neutral-900 rounded-[9.889px] p-3">
                <span className="font-mono text-[25.888px] leading-[35.776px] font-semibold block tabular-nums">
                  {readyCount}
                </span>
                <span className="text-[12.224px] font-medium text-neutral-600">พร้อมใช้</span>
              </div>
              <div className="bg-white border border-neutral-300 text-neutral-900 rounded-[9.889px] p-3">
                <span className="font-mono text-[25.888px] leading-[35.776px] font-semibold block tabular-nums">
                  {lowCount}
                </span>
                <span className="text-[12.224px] font-medium text-neutral-600">ใกล้หมด</span>
              </div>
              <div className="bg-white border border-neutral-900 border-dashed text-neutral-900 rounded-[9.889px] p-3">
                <span className="font-mono text-[25.888px] leading-[35.776px] font-semibold block tabular-nums">
                  {expiredCount}
                </span>
                <span className="text-[12.224px] font-medium text-neutral-600">หมดอายุ</span>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-300 flex flex-col gap-1.5">
              <p className="text-[16px] font-semibold text-neutral-900">คำแนะนำการจัดเก็บ</p>
              <p className="text-[13.666px] leading-[22.112px] text-neutral-600">
                ปิดปากถุงอาหารเม็ดให้สนิทหลังตัก และเก็บในภาชนะทึบแสงเพื่อรักษาความกรอบและวิตามิน
              </p>
            </div>
          </article>

          <div
            role="status"
            className="flex items-start gap-3.5 bg-white text-neutral-900 border border-neutral-900 rounded-[12.224px] p-4"
          >
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
            <div>
              <p className="text-[16px] font-semibold">ระบบป้องกันอาหารหมดอายุ</p>
              <p className="text-[13.666px] leading-[22.112px] mt-0.5 text-neutral-600">
                ซองอาหารที่เลยวันหมดอายุจะถูกล็อคอัตโนมัติ ไม่สามารถเลือกใส่ในตารางมื้ออาหารได้
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Add Food Bag Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-white/85 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-bag-title"
        >
          <div className="bg-white border border-neutral-900 rounded-[12.224px] max-w-md w-full p-[25.888px] flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 id="add-bag-title" className="text-[22.112px] font-semibold text-neutral-900">
                เพิ่มถุงอาหารใหม่
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="ปิดหน้าต่าง"
                className="p-1.5 rounded-full border border-transparent hover:border-neutral-300 text-neutral-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-[13.666px] font-semibold mb-1.5" htmlFor="bag-name">
                  ชื่อสูตรอาหาร
                </label>
                <input
                  id="bag-name"
                  required
                  value={bagName}
                  onChange={(e) => setBagName(e.target.value)}
                  placeholder="เช่น อาหารเม็ดปลาเนื้อขาว"
                  className="w-full rounded-[9.889px] border border-neutral-300 bg-white px-3.5 py-2.5 text-[15px] focus:border-neutral-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13.666px] font-semibold mb-1.5" htmlFor="bag-size">
                    ขนาดบรรจุ
                  </label>
                  <input
                    id="bag-size"
                    value={bagSize}
                    onChange={(e) => setBagSize(e.target.value)}
                    className="w-full rounded-[9.889px] border border-neutral-300 bg-white px-3.5 py-2.5 text-[15px] focus:border-neutral-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    className="block text-[13.666px] font-semibold mb-1.5"
                    htmlFor="bag-days"
                  >
                    ใช้ได้กี่วัน
                  </label>
                  <input
                    id="bag-days"
                    type="number"
                    min={1}
                    max={365}
                    value={daysLeft}
                    onChange={(e) => setDaysLeft(Number(e.target.value))}
                    className="w-full rounded-[9.889px] border border-neutral-300 bg-white px-3.5 py-2.5 font-mono text-[15px] tabular-nums focus:border-neutral-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13.666px] font-semibold mb-1.5" htmlFor="bag-dog">
                    สำหรับสุนัข
                  </label>
                  <select
                    id="bag-dog"
                    value={targetDog}
                    onChange={(e) => setTargetDog(e.target.value)}
                    className="w-full rounded-[9.889px] border border-neutral-300 bg-white px-3 py-2.5 text-[15px] focus:border-neutral-900 focus:outline-none"
                  >
                    {dogs.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                    <option value="ทุกตัว">ทุกตัว</option>
                  </select>
                </div>
                <div>
                  <label
                    className="block text-[13.666px] font-semibold mb-1.5"
                    htmlFor="bag-expiry"
                  >
                    วันหมดอายุ
                  </label>
                  <input
                    id="bag-expiry"
                    type="date"
                    required
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full rounded-[9.889px] border border-neutral-300 bg-white px-3 py-2.5 font-mono text-[13.666px] focus:border-neutral-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-full bg-white border border-neutral-300 text-[13.666px] font-semibold text-neutral-900 hover:border-neutral-900"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-white border border-neutral-900 text-neutral-900 text-[13.666px] font-semibold hover:underline"
                >
                  บันทึกเข้าคลัง
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR / Barcode Quick-Import Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 bg-white/85 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-title"
        >
          <div className="bg-white border border-neutral-900 rounded-[12.224px] max-w-md w-full p-[25.888px] flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 id="qr-title" className="text-[22.112px] font-semibold text-neutral-900">
                สแกน QR / Barcode
              </h2>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                aria-label="ปิดหน้าต่าง"
                className="p-1.5 rounded-full border border-transparent hover:border-neutral-300 text-neutral-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[13.666px] text-neutral-600">
              เลือกฉลากสินค้าตัวอย่างเพื่อนำเข้าคลังอาหารโดยไม่ต้องพิมพ์รหัสและวันหมดอายุเอง
            </p>
            <div className="flex flex-col gap-2.5">
              {QR_SAMPLE_BAGS.map((sample) => (
                <button
                  key={sample.code}
                  type="button"
                  onClick={() => handleQrSelect(sample)}
                  className="text-left p-4 rounded-[12.224px] border border-neutral-300 bg-white hover:border-neutral-900 transition-colors flex flex-col gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[15px] text-neutral-900">{sample.name}</span>
                    <span className="font-mono text-[12.224px] text-neutral-600">
                      {sample.code}
                    </span>
                  </div>
                  <span className="text-[13.666px] text-neutral-600 tabular-nums">
                    {sample.bagSizeLabel} · {sample.targetDogLabel} · หมดอายุ{' '}
                    {formatThaiShortDate(sample.expiryDate)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
