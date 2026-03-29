import { openDB, type IDBPDatabase } from 'idb';
import type { Clip, BrbConfig } from '../types';

const DB_NAME = 'streamertools';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('clips')) {
          db.createObjectStore('clips', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('config')) {
          db.createObjectStore('config');
        }
      },
    });
  }
  return dbPromise;
}

// Clips
export async function getAllClips(): Promise<Clip[]> {
  const db = await getDb();
  return db.getAll('clips');
}

export async function addClip(clip: Clip): Promise<void> {
  const db = await getDb();
  await db.put('clips', clip);
}

export async function deleteClip(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('clips', id);
}

// Config
const CONFIG_KEY = 'brb';

export const defaultBrbConfig: BrbConfig = {
  channelName: '',
  brbMessage: 'Be Right Back',
  socials: {},
  theme: 'cyberpunk',
};

export async function getBrbConfig(): Promise<BrbConfig> {
  const db = await getDb();
  const config = await db.get('config', CONFIG_KEY);
  return config ?? { ...defaultBrbConfig };
}

export async function saveBrbConfig(config: BrbConfig): Promise<void> {
  const db = await getDb();
  await db.put('config', config, CONFIG_KEY);
}
