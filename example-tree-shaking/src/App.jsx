import { lazy, Suspense } from 'react';
import { Routes, Route, Link } from 'react-router-dom';

const PageA = lazy(() => import(/* webpackChunkName: "PageA" */ './pages/PageA'));
const PageB = lazy(() => import(/* webpackChunkName: "PageB" */ './pages/PageB'));

export default function App() {
  return (
    <>
      <nav>
        <Link to="/">Page A</Link>
        <Link to="/b">Page B</Link>
      </nav>
      <Suspense fallback={<div>Loading...</div>}>
        <Routes>
          <Route path="/" element={<PageA />} />
          <Route path="/b" element={<PageB />} />
        </Routes>
      </Suspense>
    </>
  );
}
