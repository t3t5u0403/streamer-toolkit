import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { BrbSetup } from './pages/brb/BrbSetup';
import { BrbDisplay } from './pages/brb/BrbDisplay';
import { StartingSoonSetup } from './pages/starting-soon/StartingSoonSetup';
import { StartingSoonDisplay } from './pages/starting-soon/StartingSoonDisplay';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/brb" element={<BrbSetup />} />
          <Route path="/starting-soon" element={<StartingSoonSetup />} />
        </Route>
        <Route path="/brb/display" element={<BrbDisplay />} />
        <Route path="/starting-soon/display" element={<StartingSoonDisplay />} />
      </Routes>
    </BrowserRouter>
  );
}
