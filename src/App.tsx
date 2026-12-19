import { CalculatorScreen } from './components/CalculatorScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HistoryScreen } from './components/HistoryScreen';
import { PantryScreen } from './components/PantryScreen';
import { ProfilesScreen } from './components/ProfilesScreen';
import { ToastContainer } from './components/Toast';
import { PawBiteProvider, usePawBite } from './context/PawBiteContext';

function PawBiteShell() {
  const { activePage } = usePawBite();

  return (
    <div className="bg-white text-neutral-900 font-body min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-[25.888px] py-[25.888px]">
        {activePage === 'dashboard' && <DashboardScreen />}
        {activePage === 'calculator' && <CalculatorScreen />}
        {activePage === 'pantry' && <PantryScreen />}
        {activePage === 'profiles' && <ProfilesScreen />}
        {activePage === 'history' && <HistoryScreen />}
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <PawBiteProvider>
      <PawBiteShell />
    </PawBiteProvider>
  );
}
