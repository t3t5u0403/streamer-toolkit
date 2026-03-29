export interface Clip {
  id: string;
  name: string;
  mimeType: string;
  blob: Blob;
  thumbnail?: string;
  duration?: number;
  createdAt: number;
}

export interface BrbConfig {
  channelName: string;
  brbMessage: string;
  socials: {
    twitch?: string;
    youtube?: string;
    twitter?: string;
    discord?: string;
  };
  theme: ThemeName;
  countdownMinutes?: number;
  logoDataUrl?: string;
  logoScale?: number;   // 0.5–3, default 1
  textScale?: number;   // 0.5–3, default 1
  clipsMuted?: boolean; // default false (unmuted)
}

export type ThemeName = 'cyberpunk' | 'minimal' | 'retro' | 'neon';

export interface ThemeDefinition {
  name: ThemeName;
  label: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
    bgAlt: string;
    text: string;
    textMuted: string;
    border: string;
    glow: string;
  };
  fontFamily: string;
  animationIntensity: 'low' | 'medium' | 'high';
  glowStrength: number;
}

export interface StartingSoonConfig {
  channelName: string;
  message: string;
  socials: {
    twitch?: string;
    youtube?: string;
    twitter?: string;
    discord?: string;
  };
  theme: ThemeName;
  logoDataUrl?: string;
  logoScale?: number;
  textScale?: number;
  clipsMuted?: boolean;
  countdownEnabled?: boolean;
  startTime?: string; // ISO string — the target start time
}

export type BackgroundAnimation = 'particles' | 'gradient' | 'glitch' | 'slowpan';
export type TextAnimation = 'typing' | 'fade' | 'glitchtext' | 'slidein';
export type FloaterStyle = 'orbs' | 'rings' | 'diamonds' | 'dots';
