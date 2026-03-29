import { useState, useEffect, useCallback } from 'react';
import { getBrbConfig, saveBrbConfig, defaultBrbConfig } from '../lib/db';
import type { BrbConfig } from '../types';

export function useBrbConfig() {
  const [config, setConfig] = useState<BrbConfig>(defaultBrbConfig);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBrbConfig().then((c) => {
      setConfig(c);
      setLoading(false);
    });
  }, []);

  const updateConfig = useCallback(async (updates: Partial<BrbConfig>) => {
    const next = { ...config, ...updates };
    setConfig(next);
    await saveBrbConfig(next);
  }, [config]);

  return { config, loading, updateConfig };
}
