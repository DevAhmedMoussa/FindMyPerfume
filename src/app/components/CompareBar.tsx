import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';

// Floating, always-visible entry point into /compare — placed bottom-left so
// it never collides with the ChatWidget's bottom-right toggle button.
export function CompareBar() {
  const { compareList } = useCompare();

  if (compareList.length === 0) return null;

  return (
    <Link
      to="/compare"
      className="fixed bottom-5 left-5 z-[58] flex items-center gap-2.5 cursor-pointer bg-ink text-cream px-5 py-3 text-[13.5px] transition-colors hover:bg-red"
      style={{
        animation: 'panelIn .25s cubic-bezier(.2,.7,.2,1) both',
        boxShadow: '0 20px 50px -20px rgba(14,14,14,.6)',
      }}
    >
      Compare
      <span className="bg-cream text-ink w-5 h-5 rounded-full flex items-center justify-center text-[11px] flex-shrink-0">
        {compareList.length}
      </span>
    </Link>
  );
}
