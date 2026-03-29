import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { getStartingSoonConfig, getAllClips } from '../../lib/db';
import { getTheme } from '../../lib/themes';
import { randomizePresentation } from '../../lib/animations';
import { shuffleNoRepeat } from '../../lib/shuffle';
import type { StartingSoonConfig, Clip, ThemeDefinition, FloaterStyle } from '../../types';

type Presentation = ReturnType<typeof randomizePresentation>;

export function StartingSoonDisplay() {
  const [config, setConfig] = useState<StartingSoonConfig | null>(null);
  const [clips, setClips] = useState<Clip[]>([]);
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [theme, setTheme] = useState<ThemeDefinition | null>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    setPresentation(randomizePresentation());

    Promise.all([getStartingSoonConfig(), getAllClips()]).then(([cfg, allClips]) => {
      setConfig(cfg);
      setTheme(getTheme(cfg.theme));
      setClips(allClips);
      if (cfg.clipsMuted !== false || allClips.length === 0) {
        setStarted(true);
      }
    });
  }, []);

  if (!config || !presentation || !theme) {
    return <div className="w-screen h-screen bg-black" />;
  }

  if (!started && clips.length > 0) {
    return (
      <div
        className="w-screen h-screen flex items-center justify-center cursor-pointer"
        style={{ backgroundColor: theme.colors.bg, fontFamily: theme.fontFamily }}
        onClick={() => setStarted(true)}
      >
        <div className="text-center">
          <div
            className="text-4xl font-bold tracking-wider uppercase mb-4 animate-countdown-pulse"
            style={{
              color: theme.colors.primary,
              textShadow: `0 0 ${theme.glowStrength}px ${theme.colors.glow}`,
            }}
          >
            {config.message || 'Starting Soon'}
          </div>
          <div
            className="text-sm tracking-widest uppercase animate-pulse"
            style={{ color: theme.colors.textMuted }}
          >
            Click anywhere to start
          </div>
        </div>
      </div>
    );
  }

  const textScale = config.textScale ?? 1;
  const logoScale = config.logoScale ?? 1;

  const socials = [
    { key: 'twitch', value: config.socials.twitch, label: 'twitch.tv/' },
    { key: 'youtube', value: config.socials.youtube, label: 'youtube.com/' },
    { key: 'twitter', value: config.socials.twitter, label: '' },
    { key: 'discord', value: config.socials.discord, label: '' },
  ].filter((s) => s.value);

  return (
    <div
      className="relative w-screen h-screen overflow-hidden"
      style={{ backgroundColor: theme.colors.bg, fontFamily: theme.fontFamily, color: theme.colors.text }}
    >
      {/* Background Animation */}
      <BackgroundLayer animation={presentation.backgroundAnimation} theme={theme} />

      {/* Theme-specific overlays */}
      {theme.name === 'cyberpunk' && <Scanlines />}
      {theme.name === 'retro' && <CrtOverlay />}

      {/* Floating decorative elements — more energetic */}
      <Floaters style={presentation.floaterStyle} theme={theme} energetic />

      {/* ─── Frame Layout ─── */}
      <div className="absolute inset-0 flex flex-col">

        {/* Top bar: message + channel name */}
        <div className="relative z-10 flex items-center justify-between px-10 py-6" style={{ minHeight: '80px' }}>
          {config.channelName && (
            <div
              className="tracking-[0.25em] uppercase font-medium"
              style={{ color: theme.colors.textMuted, fontSize: `${0.875 * textScale}rem` }}
            >
              {config.channelName}
            </div>
          )}
          {!config.channelName && <div />}

          <MessageText message={config.message} animation={presentation.textAnimation} theme={theme} scale={textScale} />
        </div>

        {/* Center area: clip viewport with border frame */}
        <div className="flex-1 min-h-0 relative flex items-center justify-center px-10">
          {/* Glow behind the clip — more intense for hype */}
          <div
            className="absolute animate-pulse-glow rounded-3xl"
            style={{
              width: '70%',
              maxHeight: '100%',
              aspectRatio: '16/9',
              background: `radial-gradient(ellipse, ${theme.colors.primary}44, ${theme.colors.secondary}11, transparent 70%)`,
            }}
          />

          {/* Clip container */}
          <div
            className="relative rounded-xl overflow-hidden animate-energy-pulse"
            style={{
              width: '70%',
              maxHeight: '100%',
              aspectRatio: '16/9',
              border: `1px solid ${theme.colors.border}`,
              boxShadow: `0 0 ${theme.glowStrength}px ${theme.colors.glow}33, inset 0 0 ${theme.glowStrength}px ${theme.colors.glow}11`,
            }}
          >
            {clips.length > 0 ? (
              <ClipPlayer clips={clips} muted={config.clipsMuted ?? false} />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: theme.colors.bgAlt }}>
                <span className="text-sm" style={{ color: theme.colors.textMuted }}>No clips uploaded</span>
              </div>
            )}

            <CornerAccents color={theme.colors.primary} />
          </div>

          {/* Floating logo */}
          {config.logoDataUrl && (
            <FloatingLogo src={config.logoDataUrl} theme={theme} scale={logoScale} />
          )}
        </div>

        {/* Bottom bar: socials + countdown */}
        <div className="relative z-10 flex items-center justify-center gap-6 px-10 py-5" style={{ minHeight: '64px' }}>
          {socials.map((s) => (
            <div
              key={s.key}
              className="flex items-center gap-2 tracking-wide"
              style={{ color: theme.colors.textMuted, fontSize: `${0.75 * textScale}rem` }}
            >
              <SocialIcon platform={s.key} color={theme.colors.primary} size={Math.round(14 * textScale)} />
              <span>
                <span style={{ color: theme.colors.primary + 'aa' }}>{s.label}</span>
                {s.value}
              </span>
            </div>
          ))}

          {/* Countdown timer */}
          {config.countdownEnabled && config.startTime && (
            <CountdownTimer startTime={config.startTime} theme={theme} scale={textScale} />
          )}
        </div>
      </div>

      {/* Decorative border lines with energy pulse */}
      <FrameLines theme={theme} />
    </div>
  );
}

/* ─── Countdown Timer ─── */

function CountdownTimer({ startTime, theme, scale = 1 }: { startTime: string; theme: ThemeDefinition; scale?: number }) {
  const [remaining, setRemaining] = useState<{ h: number; m: number; s: number } | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const target = new Date(startTime).getTime();

    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setDone(true);
        setRemaining(null);
        return;
      }
      const totalSecs = Math.floor(diff / 1000);
      setRemaining({
        h: Math.floor(totalSecs / 3600),
        m: Math.floor((totalSecs % 3600) / 60),
        s: totalSecs % 60,
      });
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (done) {
    return (
      <div
        className="animate-countdown-pulse font-bold tracking-[0.3em] uppercase"
        style={{
          fontSize: `${1.25 * scale}rem`,
          color: theme.colors.accent,
          textShadow: `0 0 ${theme.glowStrength}px ${theme.colors.accent}, 0 0 ${theme.glowStrength * 3}px ${theme.colors.accent}44`,
        }}
      >
        LIVE NOW
      </div>
    );
  }

  if (!remaining) return null;

  return (
    <div
      className="font-bold tracking-[0.15em] tabular-nums animate-countdown-pulse"
      style={{
        fontSize: `${1.25 * scale}rem`,
        color: theme.colors.primary,
        textShadow: `0 0 ${theme.glowStrength}px ${theme.colors.glow}, 0 0 ${theme.glowStrength * 2}px ${theme.colors.glow}44`,
        fontFamily: theme.fontFamily,
      }}
    >
      {remaining.h > 0 && <span>{remaining.h}:</span>}
      <span>{remaining.h > 0 ? pad(remaining.m) : remaining.m}:</span>
      <span>{pad(remaining.s)}</span>
    </div>
  );
}

/* ─── Frame Lines ─── */

function FrameLines({ theme }: { theme: ThemeDefinition }) {
  const c = theme.colors.primary + '18';
  return (
    <div className="absolute inset-0 pointer-events-none animate-energy-pulse">
      <div className="absolute top-[76px] left-8 right-8 h-px" style={{ backgroundColor: c }} />
      <div className="absolute bottom-[60px] left-8 right-8 h-px" style={{ backgroundColor: c }} />
      <div className="absolute top-[76px] bottom-[60px] left-8 w-px" style={{ backgroundColor: c }} />
      <div className="absolute top-[76px] bottom-[60px] right-8 w-px" style={{ backgroundColor: c }} />
    </div>
  );
}

/* ─── Corner Accents ─── */

function CornerAccents({ color }: { color: string }) {
  const style = { backgroundColor: color };
  const size = 'w-5 h-px';
  const sizeV = 'w-px h-5';
  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className={`absolute top-0 left-0 ${size}`} style={style} />
      <div className={`absolute top-0 left-0 ${sizeV}`} style={style} />
      <div className={`absolute top-0 right-0 ${size}`} style={style} />
      <div className={`absolute top-0 right-0 ${sizeV}`} style={style} />
      <div className={`absolute bottom-0 left-0 ${size}`} style={style} />
      <div className={`absolute bottom-0 left-0 ${sizeV}`} style={style} />
      <div className={`absolute bottom-0 right-0 ${size}`} style={style} />
      <div className={`absolute bottom-0 right-0 ${sizeV}`} style={style} />
    </div>
  );
}

/* ─── Social Icons ─── */

function SocialIcon({ platform, color, size = 14 }: { platform: string; color: string; size?: number }) {
  const icons: Record<string, React.ReactNode> = {
    twitch: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9V7m5 4V7" />
      </svg>
    ),
    youtube: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19.1c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
        <polygon points="9.75,15.02 15.5,11.75 9.75,8.48" fill={color} stroke="none" />
      </svg>
    ),
    twitter: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
    discord: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.09 9a3 3 0 0 0-2.83 2 3 3 0 0 0 2.83 2m5.82-4a3 3 0 0 0-2.83 2 3 3 0 0 0 2.83 2M7.5 18.5c2.5 1 6.5 1 9 0M5.5 5.5A16.5 16.5 0 0 1 12 4a16.5 16.5 0 0 1 6.5 1.5L20 17l-3.5 3H7.5L4 17z" />
      </svg>
    ),
  };
  return icons[platform] ?? null;
}

/* ─── Message Text ─── */

function MessageText({ message, animation, theme, scale = 1 }: { message: string; animation: string; theme: ThemeDefinition; scale?: number }) {
  const text = message || 'Starting Soon';

  const animClass = {
    typing: 'animate-typing overflow-hidden whitespace-nowrap border-r-2',
    fade: 'animate-fade-in',
    glitchtext: 'animate-glitch-text',
    slidein: 'animate-slide-in',
  }[animation] ?? 'animate-fade-in';

  return (
    <h1
      className={`font-bold tracking-[0.2em] uppercase ${animClass}`}
      style={{
        fontSize: `${1.5 * scale}rem`,
        color: theme.colors.primary,
        textShadow: `0 0 ${theme.glowStrength}px ${theme.colors.glow}, 0 0 ${theme.glowStrength * 3}px ${theme.colors.glow}44`,
        borderColor: animation === 'typing' ? theme.colors.primary : undefined,
        fontFamily: theme.fontFamily,
      }}
    >
      {text}
    </h1>
  );
}

/* ─── Floating Logo ─── */

function FloatingLogo({ src, theme, scale = 1 }: { src: string; theme: ThemeDefinition; scale?: number }) {
  const sizePx = Math.round(80 * scale);
  return (
    <div className="absolute animate-float-logo" style={{ top: '20%', left: '12%' }}>
      <div className="relative">
        <div
          className="absolute inset-0 rounded-full animate-pulse-glow"
          style={{
            background: `radial-gradient(circle, ${theme.colors.primary}33, transparent 70%)`,
            transform: 'scale(1.5)',
          }}
        />
        <img
          src={src}
          alt="Logo"
          className="relative object-contain drop-shadow-lg"
          style={{
            width: sizePx,
            height: sizePx,
            filter: `drop-shadow(0 0 ${theme.glowStrength}px ${theme.colors.glow}66)`,
          }}
        />
      </div>
    </div>
  );
}

/* ─── Floating Decorative Elements (energetic variant) ─── */

function Floaters({ style, theme, energetic }: { style: FloaterStyle; theme: ThemeDefinition; energetic?: boolean }) {
  const floaters = useMemo(() => {
    // More floaters and faster drift for Starting Soon energy
    const baseCount = theme.animationIntensity === 'high' ? 12 : theme.animationIntensity === 'medium' ? 8 : 5;
    const count = energetic ? Math.round(baseCount * 1.5) : baseCount;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 4 + Math.random() * 12,
      delay: Math.random() * 6,
      duration: energetic ? 8 + Math.random() * 14 : 12 + Math.random() * 20,
      driftX: (Math.random() - 0.5) * (energetic ? 300 : 200),
      driftY: (Math.random() - 0.5) * (energetic ? 300 : 200),
      driftR: (Math.random() - 0.5) * 360,
      colorIdx: Math.floor(Math.random() * 3),
    }));
  }, [theme.animationIntensity, energetic]);

  const colors = [theme.colors.primary, theme.colors.secondary, theme.colors.accent];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {floaters.map((f) => {
        const color = colors[f.colorIdx];
        return (
          <div
            key={f.id}
            className="absolute"
            style={{
              left: `${f.x}%`,
              top: `${f.y}%`,
              '--drift-x': `${f.driftX}px`,
              '--drift-y': `${f.driftY}px`,
              '--drift-r': `${f.driftR}deg`,
              animation: `float-drift ${f.duration}s ease-in-out ${f.delay}s infinite`,
            } as React.CSSProperties}
          >
            <FloaterShape style={style} size={f.size} color={color} glowStrength={theme.glowStrength} />
          </div>
        );
      })}
    </div>
  );
}

function FloaterShape({ style, size, color, glowStrength }: { style: FloaterStyle; size: number; color: string; glowStrength: number }) {
  const glow = `0 0 ${glowStrength}px ${color}66`;

  if (style === 'orbs') {
    return (
      <div
        className="rounded-full"
        style={{
          width: size,
          height: size,
          backgroundColor: color + '22',
          border: `1px solid ${color}44`,
          boxShadow: glow,
        }}
      />
    );
  }

  if (style === 'rings') {
    return (
      <div
        className="rounded-full"
        style={{
          width: size,
          height: size,
          border: `1.5px solid ${color}55`,
          boxShadow: glow,
        }}
      />
    );
  }

  if (style === 'diamonds') {
    return (
      <div
        style={{
          width: size * 0.7,
          height: size * 0.7,
          backgroundColor: color + '18',
          border: `1px solid ${color}44`,
          transform: 'rotate(45deg)',
          boxShadow: glow,
        }}
      />
    );
  }

  return (
    <div
      className="rounded-full"
      style={{
        width: size * 0.4,
        height: size * 0.4,
        backgroundColor: color + '55',
        boxShadow: `${glow}, 0 0 ${glowStrength * 2}px ${color}33`,
      }}
    />
  );
}

/* ─── Background Animations ─── */

function BackgroundLayer({ animation, theme }: { animation: string; theme: ThemeDefinition }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (animation !== 'particles') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particles: { x: number; y: number; vx: number; vy: number; size: number; alpha: number }[] = [];

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        size: Math.random() * 2.5 + 0.5,
        alpha: Math.random() * 0.6 + 0.1,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = theme.colors.primary + Math.round(p.alpha * 255).toString(16).padStart(2, '0');
        ctx.fill();
      }
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, [animation, theme]);

  if (animation === 'particles') return <canvas ref={canvasRef} className="absolute inset-0" />;

  if (animation === 'gradient') {
    return (
      <div className="absolute inset-0 animate-gradient-shift" style={{
        background: `linear-gradient(135deg, ${theme.colors.bg}, ${theme.colors.primary}15, ${theme.colors.secondary}15, ${theme.colors.bg})`,
        backgroundSize: '400% 400%',
      }} />
    );
  }

  if (animation === 'glitch') {
    return (
      <div className="absolute inset-0">
        <div className="absolute inset-0 opacity-5 animate-glitch-bg" style={{
          background: `repeating-linear-gradient(0deg, ${theme.colors.primary}11 0px, transparent 2px, transparent 4px)`,
        }} />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 animate-slow-pan" style={{
      background: `radial-gradient(ellipse at 30% 50%, ${theme.colors.primary}0d, transparent 50%), radial-gradient(ellipse at 70% 60%, ${theme.colors.secondary}0d, transparent 50%)`,
      backgroundSize: '200% 200%',
    }} />
  );
}

function Scanlines() {
  return (
    <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{
      background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 4px)',
    }} />
  );
}

function CrtOverlay() {
  return (
    <div className="absolute inset-0 pointer-events-none" style={{
      background: 'radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.4) 100%)',
    }} />
  );
}

/* ─── Clip Player ─── */

function ClipPlayer({ clips, muted = false }: { clips: Clip[]; muted?: boolean }) {
  const videoARef = useRef<HTMLVideoElement>(null);
  const videoBRef = useRef<HTMLVideoElement>(null);
  const [activeVideo, setActiveVideo] = useState<'a' | 'b'>('a');
  const playlistRef = useRef<Clip[]>([]);
  const indexRef = useRef(0);
  const lastClipRef = useRef<Clip | undefined>(undefined);

  const getNextClip = useCallback(() => {
    if (playlistRef.current.length === 0 || indexRef.current >= playlistRef.current.length) {
      playlistRef.current = shuffleNoRepeat(clips, lastClipRef.current);
      indexRef.current = 0;
    }
    const clip = playlistRef.current[indexRef.current];
    indexRef.current++;
    lastClipRef.current = clip;
    return clip;
  }, [clips]);

  const playOnElement = useCallback((el: HTMLVideoElement, clip: Clip) => {
    const url = URL.createObjectURL(clip.blob);
    el.muted = muted;
    el.src = url;
    el.onloadeddata = () => {
      el.play().catch(() => {
        el.muted = true;
        el.play().catch(() => {});
      });
    };
    el.onended = () => URL.revokeObjectURL(url);
  }, [muted]);

  useEffect(() => {
    if (clips.length === 0) return;
    const firstClip = getNextClip();
    const elA = videoARef.current;
    if (elA && firstClip) playOnElement(elA, firstClip);
  }, [clips, getNextClip, playOnElement]);

  const handleEnded = useCallback(() => {
    const nextClip = getNextClip();
    const nextEl = activeVideo === 'a' ? videoBRef.current : videoARef.current;
    if (nextEl && nextClip) {
      playOnElement(nextEl, nextClip);
      setActiveVideo((prev) => (prev === 'a' ? 'b' : 'a'));
    }
  }, [activeVideo, getNextClip, playOnElement]);

  return (
    <>
      <video
        ref={videoARef}
        muted
        playsInline
        onEnded={handleEnded}
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
        style={{ opacity: activeVideo === 'a' ? 1 : 0 }}
      />
      <video
        ref={videoBRef}
        muted
        playsInline
        onEnded={handleEnded}
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
        style={{ opacity: activeVideo === 'b' ? 1 : 0 }}
      />
    </>
  );
}
