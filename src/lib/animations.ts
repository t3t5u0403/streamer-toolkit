import type { BackgroundAnimation, TextAnimation, FloaterStyle } from '../types';

const backgroundAnimations: BackgroundAnimation[] = ['particles', 'gradient', 'glitch', 'slowpan'];
const textAnimations: TextAnimation[] = ['typing', 'fade', 'glitchtext', 'slidein'];
const floaterStyles: FloaterStyle[] = ['orbs', 'rings', 'diamonds', 'dots'];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomizePresentation() {
  return {
    backgroundAnimation: pickRandom(backgroundAnimations),
    textAnimation: pickRandom(textAnimations),
    floaterStyle: pickRandom(floaterStyles),
    accentShift: Math.floor(Math.random() * 30) - 15,
  };
}
