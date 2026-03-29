import { useState, useEffect, useCallback } from 'react';
import { getAllClips, addClip as dbAddClip, deleteClip as dbDeleteClip } from '../lib/db';
import type { Clip } from '../types';

export function useClipLibrary() {
  const [clips, setClips] = useState<Clip[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const all = await getAllClips();
    setClips(all.sort((a, b) => b.createdAt - a.createdAt));
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const addClip = useCallback(async (file: File) => {
    const clip: Clip = {
      id: crypto.randomUUID(),
      name: file.name,
      mimeType: file.type,
      blob: file,
      createdAt: Date.now(),
    };

    // Generate thumbnail
    try {
      clip.thumbnail = await generateThumbnail(file);
    } catch {
      // thumbnail is optional
    }

    await dbAddClip(clip);
    await refresh();
    return clip;
  }, [refresh]);

  const removeClip = useCallback(async (id: string) => {
    await dbDeleteClip(id);
    await refresh();
  }, [refresh]);

  return { clips, loading, addClip, removeClip, refresh };
}

function generateThumbnail(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    const url = URL.createObjectURL(file);
    video.src = url;

    video.onloadeddata = () => {
      video.currentTime = Math.min(1, video.duration / 4);
    };

    video.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 192;
      canvas.height = 108;
      const ctx = canvas.getContext('2d');
      if (!ctx) { reject(new Error('no canvas ctx')); return; }
      ctx.drawImage(video, 0, 0, 192, 108);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
      URL.revokeObjectURL(url);
      resolve(dataUrl);
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('video load failed'));
    };
  });
}
