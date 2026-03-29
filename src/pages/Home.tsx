import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';

const tools = [
  {
    name: 'BRB Screen Generator',
    description: 'Create a dynamic BRB screen with clip playback, randomized animations, and custom themes.',
    to: '/brb',
    active: true,
    icon: '⏸',
  },
  {
    name: 'Starting Soon Screen',
    description: 'Customizable starting soon screen with countdown and branding.',
    to: '/starting-soon',
    active: true,
    icon: '🎬',
  },
  {
    name: 'Countdown Timer',
    description: 'Full-screen countdown timer for stream events.',
    to: '#',
    active: false,
    icon: '⏱',
  },
  {
    name: 'Stream Schedule Builder',
    description: 'Build and share your weekly streaming schedule.',
    to: '#',
    active: false,
    icon: '📅',
  },
  {
    name: 'Color Palette Generator',
    description: 'Generate stream-ready color palettes and export for OBS/overlays.',
    to: '#',
    active: false,
    icon: '🎨',
  },
];

export function Home() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      {/* Hero */}
      <div className="text-center mb-20">
        <h1 className="text-5xl font-bold tracking-tight mb-4">
          <span className="text-accent">Free</span> tools for streamers
        </h1>
        <p className="text-lg text-white/40 max-w-xl mx-auto">
          Client-side streamer utilities. No sign-up, no backend, no tracking. Everything runs in your browser.
        </p>
      </div>

      {/* Tool Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool) => (
          <ToolCard key={tool.name} {...tool} />
        ))}
      </div>
    </div>
  );
}

function ToolCard({ name, description, to, active, icon }: (typeof tools)[number]) {
  const content = (
    <Card
      glow={active}
      className={`p-6 h-full transition-all duration-200 ${
        active
          ? 'hover:border-accent/30 hover:bg-accent/[0.03] cursor-pointer'
          : 'opacity-40 cursor-default'
      }`}
    >
      <div className="text-2xl mb-3">{icon}</div>
      <h3 className="text-base font-semibold mb-1.5 text-white">{name}</h3>
      <p className="text-sm text-white/40 leading-relaxed">{description}</p>
      {!active && (
        <span className="inline-block mt-3 text-[10px] uppercase tracking-widest text-white/20 border border-white/10 px-2 py-0.5 rounded">
          Coming Soon
        </span>
      )}
    </Card>
  );

  if (!active) return content;

  return <Link to={to} className="no-underline">{content}</Link>;
}
