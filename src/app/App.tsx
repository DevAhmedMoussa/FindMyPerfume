import { Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import HomePage from './pages/HomePage.tsx';
import PerfumeDetailPage from './pages/PerfumeDetailPage';
import BrandsPage from './pages/BrandsPage.tsx';
import BrandDetailPage from './pages/BrandDetailPage.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import WishlistPage from './pages/WishlistPage.tsx';
import ComparePage from './pages/ComparePage.tsx';
import NewToPerfumesPage from './pages/NewToPerfumesPage.tsx';
import { CompareBar } from './components/CompareBar';
import { CompareContext, MAX_COMPARE, type CompareContextValue } from './context/CompareContext';
import { fetchPerfumes } from './data/perfumes';
import type { Perfume } from './data/perfumes';
import { lazy, Suspense } from 'react';


const ChatWidget = lazy(() => import('./components/ChatWidget'));
export default function App() {
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [allPerfumes, setAllPerfumes] = useState<Perfume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [compareList, setCompareList] = useState<Perfume[]>([]);

  useEffect(() => {
    fetchPerfumes()
      .then(setAllPerfumes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const isInCompare = (id: string) => compareList.some((p) => p.id === id);

  const removeFromCompare = (id: string) => {
    setCompareList((prev) => prev.filter((p) => p.id !== id));
  };

  // Returns false (without changing state) when the perfume isn't already
  // selected and the list is already full, so callers can show a message.
  const toggleCompare = (perfume: Perfume): boolean => {
    if (isInCompare(perfume.id)) {
      removeFromCompare(perfume.id);
      return true;
    }
    if (compareList.length >= MAX_COMPARE) return false;
    setCompareList((prev) => [...prev, perfume]);
    return true;
  };

  const clearCompare = () => setCompareList([]);

  const compareValue: CompareContextValue = {
    compareList,
    isInCompare,
    toggleCompare,
    removeFromCompare,
    clearCompare,
    isFull: compareList.length >= MAX_COMPARE,
  };

  return (
    <CompareContext.Provider value={compareValue}>
      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              allPerfumes={allPerfumes}
              loading={loading}
              error={error}
              selectedNotes={selectedNotes}
              setSelectedNotes={setSelectedNotes}
            />
          }
        />
        <Route path="/perfume/:id" element={<PerfumeDetailPage />} />
        <Route
          path="/brands"
          element={<BrandsPage allPerfumes={allPerfumes} loading={loading} error={error} />}
        />
        <Route
          path="/brands/:brandSlug"
          element={<BrandDetailPage allPerfumes={allPerfumes} loading={loading} error={error} />}
        />
        <Route path="/profile" element={<ProfilePage />} />
        <Route
          path="/wishlist"
          element={<WishlistPage allPerfumes={allPerfumes} loading={loading} error={error} />}
        />
        <Route
          path="/compare"
          element={<ComparePage allPerfumes={allPerfumes} loading={loading} error={error} />}
        />
        <Route path="/new-to-perfumes" element={<NewToPerfumesPage />} />
      </Routes>
      <CompareBar />
      <Suspense fallback={null}>
        <ChatWidget />
      </Suspense>
    </CompareContext.Provider>
  );
}