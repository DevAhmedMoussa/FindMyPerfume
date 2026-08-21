import { Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import HomePage from './pages/HomePage.tsx';
import PerfumeDetailPage from './pages/PerfumeDetailPage';
import BrandsPage from './pages/BrandsPage.tsx';
import BrandDetailPage from './pages/BrandDetailPage.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import WishlistPage from './pages/WishlistPage.tsx';
import { fetchPerfumes } from './data/perfumes';
import type { Perfume } from './data/perfumes';
import { lazy, Suspense } from 'react';


const ChatWidget = lazy(() => import('./components/ChatWidget'));
export default function App() {
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [allPerfumes, setAllPerfumes] = useState<Perfume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPerfumes()
      .then(setAllPerfumes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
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
      </Routes>
      <Suspense fallback={null}>
        <ChatWidget />
      </Suspense>
    </>
  );

}