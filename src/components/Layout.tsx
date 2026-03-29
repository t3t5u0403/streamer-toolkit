import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0f] text-white">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-white/[0.06] py-6 text-center text-xs text-white/30">
        StreamerTools &mdash; Free, open-source streamer utilities. No account needed.
      </footer>
    </div>
  );
}
