import { useState, useEffect, useCallback } from 'react';
import { getStartingSoonConfig, saveStartingSoonConfig, defaultStartingSoonConfig } from '../lib/db';
import type { StartingSoonConfig } from '../types';

export function useStartingSoonConfig() {
  const [config, setConfig] = useState<StartingSoonConfig>(defaultStartingSoonConfig);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStartingSoonConfig().then((c) => {
      setConfig(c);
      setLoading(false);
    });
  }, []);

  const updateConfig = useCallback(async (updates: Partial<StartingSoonConfig>) => {
    const next = { ...config, ...updates };
    setConfig(next);
    await saveStartingSoonConfig(next);
  }, [config]);

  return { config, loading, updateConfig };
}
