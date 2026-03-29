import { useCallback, useRef, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useClipLibrary } from '../../hooks/useClipLibrary';
import { useStartingSoonConfig } from '../../hooks/useStartingSoonConfig';
import { themes } from '../../lib/themes';
import type { ThemeName } from '../../types';

export function StartingSoonSetup() {
  const { clips, addClip, removeClip } = useClipLibrary();
  const { config, updateConfig } = useStartingSoonConfig();
  const [dragOver, setDragOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (file.type.startsWith('video/')) {
        await addClip(file);
      }
    }
  }, [addClip]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleLogoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      updateConfig({ logoDataUrl: reader.result as string });
    };
    reader.readAsDataURL(file);
  }, [updateConfig]);

  const copyObsUrl = useCallback(() => {
    const url = `${window.location.origin}/starting-soon/display`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Starting Soon Screen</h1>
          <p className="text-sm text-white/40 mt-1">Upload clips, set your start time, and copy the OBS URL.</p>
        </div>
        <Button onClick={copyObsUrl} variant="primary">
          {copied ? 'Copied!' : 'Copy OBS URL'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Clips + Config */}
        <div className="lg:col-span-2 space-y-6">
          {/* Clip Upload */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-white/50">Clip Library</h2>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs text-white/40">{config.clipsMuted ? 'Muted' : 'Sound on'}</span>
                <button
                  type="button"
                  onClick={() => updateConfig({ clipsMuted: !config.clipsMuted })}
                  className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${
                    config.clipsMuted ? 'bg-white/10' : 'bg-accent/30'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full transition-all ${
                      config.clipsMuted
                        ? 'left-0.5 bg-white/40'
                        : 'left-[18px] bg-accent shadow-[0_0_6px_var(--color-accent)]'
                    }`}
                  />
                </button>
              </label>
            </div>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                dragOver
                  ? 'border-accent/50 bg-accent/5'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <p className="text-sm text-white/40">
                Drag & drop video files here, or <span className="text-accent">browse</span>
              </p>
              <p className="text-xs text-white/20 mt-1">MP4, WebM supported</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm"
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>

            {clips.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4">
                {clips.map((clip) => (
                  <div key={clip.id} className="group relative rounded-lg overflow-hidden border border-white/[0.06] bg-white/[0.02]">
                    {clip.thumbnail ? (
                      <img src={clip.thumbnail} alt={clip.name} className="w-full aspect-video object-cover" />
                    ) : (
                      <div className="w-full aspect-video bg-white/5 flex items-center justify-center text-white/20 text-xs">
                        No preview
                      </div>
                    )}
                    <div className="p-2">
                      <p className="text-xs text-white/60 truncate">{clip.name}</p>
                    </div>
                    <button
                      onClick={() => removeClip(clip.id)}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500/80 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Config Form */}
          <Card className="p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">Configuration</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Channel Name"
                placeholder="YourChannel"
                value={config.channelName}
                onChange={(e) => updateConfig({ channelName: e.target.value })}
              />
              <Input
                label="Message"
                placeholder="Starting Soon"
                value={config.message}
                onChange={(e) => updateConfig({ message: e.target.value })}
              />
              <Input
                label="Twitch"
                placeholder="username"
                value={config.socials.twitch ?? ''}
                onChange={(e) => updateConfig({ socials: { ...config.socials, twitch: e.target.value } })}
              />
              <Input
                label="YouTube"
                placeholder="channel name"
                value={config.socials.youtube ?? ''}
                onChange={(e) => updateConfig({ socials: { ...config.socials, youtube: e.target.value } })}
              />
              <Input
                label="Twitter / X"
                placeholder="@handle"
                value={config.socials.twitter ?? ''}
                onChange={(e) => updateConfig({ socials: { ...config.socials, twitter: e.target.value } })}
              />
              <Input
                label="Discord"
                placeholder="invite link or server name"
                value={config.socials.discord ?? ''}
                onChange={(e) => updateConfig({ socials: { ...config.socials, discord: e.target.value } })}
              />
            </div>
          </Card>

          {/* Countdown Section */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-white/50">Countdown Timer</h2>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs text-white/40">{config.countdownEnabled ? 'Enabled' : 'Disabled'}</span>
                <button
                  type="button"
                  onClick={() => updateConfig({ countdownEnabled: !config.countdownEnabled })}
                  className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${
                    config.countdownEnabled ? 'bg-accent/30' : 'bg-white/10'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full transition-all ${
                      config.countdownEnabled
                        ? 'left-[18px] bg-accent shadow-[0_0_6px_var(--color-accent)]'
                        : 'left-0.5 bg-white/40'
                    }`}
                  />
                </button>
              </label>
            </div>
            {config.countdownEnabled && (
              <div>
                <label className="block text-xs font-medium text-white/50 uppercase tracking-wider mb-2">
                  Start Time
                </label>
                <input
                  type="datetime-local"
                  value={config.startTime ? toLocalDatetimeString(config.startTime) : ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateConfig({ startTime: val ? new Date(val).toISOString() : undefined });
                  }}
                  className="w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm text-white/80 outline-none focus:border-accent/40 transition-colors [color-scheme:dark]"
                />
                <p className="text-xs text-white/30 mt-2">
                  Set when your stream starts. The display will count down to this time.
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* Right column: Theme + Logo + Scaling + Preview */}
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">Theme</h2>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(themes).map((theme) => (
                <button
                  key={theme.name}
                  onClick={() => updateConfig({ theme: theme.name as ThemeName })}
                  className={`relative rounded-lg p-3 border transition-all cursor-pointer ${
                    config.theme === theme.name
                      ? 'border-accent/50 bg-accent/10'
                      : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  <div className="flex gap-1.5 mb-2">
                    {[theme.colors.primary, theme.colors.secondary, theme.colors.accent].map((c, i) => (
                      <div key={i} className="w-4 h-4 rounded-full" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-white/70">{theme.label}</span>
                </button>
              ))}
            </div>
          </Card>

          {/* Logo Upload */}
          <Card className="p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">Floating Logo</h2>
            {config.logoDataUrl ? (
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg border border-white/[0.08] bg-white/[0.02] flex items-center justify-center overflow-hidden">
                  <img src={config.logoDataUrl} alt="Logo" className="w-full h-full object-contain p-1" />
                </div>
                <div className="flex flex-col gap-2">
                  <Button size="sm" variant="secondary" onClick={() => logoInputRef.current?.click()}>
                    Change
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => updateConfig({ logoDataUrl: undefined })}>
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => logoInputRef.current?.click()}
                className="w-full border-2 border-dashed border-white/10 rounded-lg p-6 text-center cursor-pointer hover:border-white/20 transition-colors"
              >
                <p className="text-sm text-white/40">Upload a logo image</p>
                <p className="text-xs text-white/20 mt-1">PNG, SVG, JPG — will float on the screen</p>
              </button>
            )}
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoUpload}
            />
          </Card>

          {/* Scaling */}
          <Card className="p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">Scaling</h2>
            <div className="space-y-4">
              <RangeSlider
                label="Text Size"
                value={config.textScale ?? 1}
                min={0.5}
                max={3}
                step={0.1}
                onChange={(v) => updateConfig({ textScale: v })}
              />
              {config.logoDataUrl && (
                <RangeSlider
                  label="Logo Size"
                  value={config.logoScale ?? 1}
                  min={0.5}
                  max={3}
                  step={0.1}
                  onChange={(v) => updateConfig({ logoScale: v })}
                />
              )}
            </div>
          </Card>

          {/* Live Preview */}
          <Card className="p-4 overflow-hidden">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-3">Preview</h2>
            <MiniPreview config={config} hasClips={clips.length > 0} />
          </Card>

          <a href="/starting-soon/display" target="_blank" rel="noopener noreferrer" className="block">
            <Button variant="secondary" className="w-full">
              Open Full Preview
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}

function toLocalDatetimeString(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function MiniPreview({ config, hasClips }: { config: ReturnType<typeof useStartingSoonConfig>['config']; hasClips: boolean }) {
  const theme = themes[config.theme] ?? themes.cyberpunk;

  return (
    <div
      className="relative rounded-lg aspect-video overflow-hidden"
      style={{ backgroundColor: theme.colors.bg }}
    >
      {/* Background gradient */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(ellipse at 30% 50%, ${theme.colors.primary}22, transparent 60%), radial-gradient(ellipse at 70% 50%, ${theme.colors.secondary}22, transparent 60%)`,
        }}
      />

      {/* Frame lines */}
      <div className="absolute inset-3 border rounded-md pointer-events-none animate-energy-pulse" style={{ borderColor: theme.colors.primary + '18' }} />

      {/* Top bar: channel name + message */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-1.5">
        {config.channelName && (
          <span className="text-[7px] tracking-widest uppercase" style={{ color: theme.colors.textMuted }}>
            {config.channelName}
          </span>
        )}
        <span
          className="text-[9px] font-bold tracking-[0.15em] uppercase"
          style={{
            color: theme.colors.primary,
            textShadow: `0 0 ${theme.glowStrength * 0.5}px ${theme.colors.glow}`,
            fontFamily: theme.fontFamily,
          }}
        >
          {config.message || 'Starting Soon'}
        </span>
      </div>

      {/* Center: clip area */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="w-[65%] aspect-video rounded border overflow-hidden"
          style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.bgAlt }}
        >
          {hasClips ? (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.primary + '44' }} />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-[7px]" style={{ color: theme.colors.textMuted }}>
              clip
            </div>
          )}
        </div>
      </div>

      {/* Floating logo */}
      {config.logoDataUrl && (
        <div className="absolute top-3 left-3">
          <img src={config.logoDataUrl} alt="" className="w-5 h-5 object-contain opacity-70" />
        </div>
      )}

      {/* Mini floaters — more than BRB for energy */}
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: 3,
            height: 3,
            backgroundColor: [theme.colors.primary, theme.colors.secondary, theme.colors.accent, theme.colors.primary, theme.colors.secondary][i] + '33',
            top: `${15 + i * 16}%`,
            right: `${6 + i * 4}%`,
          }}
        />
      ))}

      {/* Bottom: socials + countdown indicator */}
      <div className="absolute bottom-1.5 left-0 right-0 flex items-center justify-center gap-2">
        {config.socials.twitch && <MiniSocial color={theme.colors.primary} text={config.socials.twitch} />}
        {config.socials.youtube && <MiniSocial color={theme.colors.secondary} text={config.socials.youtube} />}
        {config.socials.twitter && <MiniSocial color={theme.colors.accent} text={config.socials.twitter} />}
        {config.socials.discord && <MiniSocial color={theme.colors.textMuted} text={config.socials.discord} />}
        {config.countdownEnabled && (
          <span className="text-[6px] px-1 py-0.5 animate-countdown-pulse" style={{ color: theme.colors.primary }}>
            0:00:00
          </span>
        )}
      </div>
    </div>
  );
}

function MiniSocial({ color, text }: { color: string; text: string }) {
  return (
    <span className="text-[6px] px-1 py-0.5" style={{ color: color + 'aa' }}>
      {text}
    </span>
  );
}

function RangeSlider({ label, value, min, max, step, onChange }: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-medium text-white/50 uppercase tracking-wider">{label}</label>
        <span className="text-xs tabular-nums text-white/40">{Math.round(value * 100)}%</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-[var(--color-accent)] cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:shadow-[0_0_6px_var(--color-accent)]"
      />
    </div>
  );
}
