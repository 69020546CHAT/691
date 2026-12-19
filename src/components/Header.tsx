import { BarChart3, Calculator, CalendarDays, IdCard, Package, PawPrint } from 'lucide-react';
import { usePawBite } from '../context/PawBiteContext';
import { NavPage } from '../types';

const NAV_ITEMS: { id: NavPage; label: string; icon: typeof CalendarDays }[] = [
  { id: 'dashboard', label: 'หน้าหลัก', icon: CalendarDays },
  { id: 'calculator', label: 'คำนวณปริมาณ', icon: Calculator },
  { id: 'pantry', label: 'คลังอาหาร', icon: Package },
  { id: 'profiles', label: 'โปรไฟล์สุนัข', icon: IdCard },
  { id: 'history', label: 'ประวัติการกิน', icon: BarChart3 },
];

export function Header() {
  const { activePage, setActivePage } = usePawBite();

  return (
    <header className="bg-white border-b border-neutral-300 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 md:px-[25.888px] py-3.5 md:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-8">
        <button
          type="button"
          onClick={() => setActivePage('dashboard')}
          className="flex items-center gap-2.5 text-left text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-md whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <PawPrint className="w-6 h-6 shrink-0" strokeWidth={1.6} aria-hidden="true" />
          <span className="text-[19.776px] leading-[27.33px] font-semibold tracking-tight text-neutral-900">
            PawBite
          </span>
        </button>

        <nav
          aria-label="เมนูหลัก"
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0 -mx-1 px-1"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActivePage(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13.666px] leading-[18.886px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 bg-white ${
                  isActive
                    ? 'border border-neutral-900 text-neutral-900'
                    : 'border border-transparent text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
