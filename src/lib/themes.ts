import type { ThemeDefinition } from '../types';

export const themes: Record<string, ThemeDefinition> = {
  cyberpunk: {
    name: 'cyberpunk',
    label: 'Cyberpunk',
    colors: {
      primary: '#00f0ff',
      secondary: '#ff00e5',
      accent: '#b000ff',
      bg: '#0a0a0f',
      bgAlt: '#12121a',
      text: '#e0e0ff',
      textMuted: '#6a6a8a',
      border: '#1a1a2e',
      glow: '#00f0ff',
    },
    fontFamily: "'JetBrains Mono', monospace",
    animationIntensity: 'high',
    glowStrength: 12,
  },
  minimal: {
    name: 'minimal',
    label: 'Minimal',
    colors: {
      primary: '#ffffff',
      secondary: '#888888',
      accent: '#cccccc',
      bg: '#0a0a0a',
      bgAlt: '#141414',
      text: '#f0f0f0',
      textMuted: '#666666',
      border: '#222222',
      glow: '#ffffff',
    },
    fontFamily: "'Inter', sans-serif",
    animationIntensity: 'low',
    glowStrength: 4,
  },
  retro: {
    name: 'retro',
    label: 'Retro',
    colors: {
      primary: '#ff6b2b',
      secondary: '#33ff33',
      accent: '#ffcc00',
      bg: '#1a0a00',
      bgAlt: '#201008',
      text: '#ffddbb',
      textMuted: '#886644',
      border: '#332211',
      glow: '#ff6b2b',
    },
    fontFamily: "'Press Start 2P', 'Courier New', monospace",
    animationIntensity: 'medium',
    glowStrength: 8,
  },
  neon: {
    name: 'neon',
    label: 'Neon',
    colors: {
      primary: '#39ff14',
      secondary: '#ff1493',
      accent: '#00bfff',
      bg: '#050510',
      bgAlt: '#0a0a1a',
      text: '#ffffff',
      textMuted: '#7a7aaa',
      border: '#1a1a3a',
      glow: '#39ff14',
    },
    fontFamily: "'Orbitron', sans-serif",
    animationIntensity: 'high',
    glowStrength: 16,
  },
};

export function getTheme(name: string): ThemeDefinition {
  return themes[name] ?? themes.cyberpunk;
}
