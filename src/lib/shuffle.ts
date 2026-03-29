export function fisherYatesShuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function shuffleNoRepeat<T>(array: T[], lastItem?: T): T[] {
  if (array.length <= 1) return [...array];

  let shuffled = fisherYatesShuffle(array);

  // Ensure first item of new shuffle isn't the same as the last played
  if (lastItem !== undefined && shuffled[0] === lastItem) {
    const swapIdx = 1 + Math.floor(Math.random() * (shuffled.length - 1));
    [shuffled[0], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[0]];
  }

  return shuffled;
}
