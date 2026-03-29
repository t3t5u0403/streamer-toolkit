import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { BrbSetup } from './pages/brb/BrbSetup';
import { BrbDisplay } from './pages/brb/BrbDisplay';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/brb" element={<BrbSetup />} />
        </Route>
        <Route path="/brb/display" element={<BrbDisplay />} />
      </Routes>
    </BrowserRouter>
  );
}
