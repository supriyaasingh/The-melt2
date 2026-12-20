import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './styles/fonts';
import './styles/global.css';

const Home = lazy(() => import('./pages/Home'));
const Studio = lazy(() => import('./pages/Studio'));
const Admin = lazy(() => import('./pages/admin/Admin'));
const Directions = lazy(() => import('./pages/Directions'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/studio" element={<Studio />} />
          <Route path="/admin/*" element={<Admin />} />
          <Route path="/directions" element={<Directions />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </StrictMode>,
);
