import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@water_sort_progress';

export interface Progress {
  currentLevel: number;
  unlockedLevel: number;
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>({
    currentLevel: 1,
    unlockedLevel: 1,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (json) {
        setProgress(JSON.parse(json));
      }
    } catch (e) {}
    setLoaded(true);
  }

  async function saveProgress(level: number) {
    const newProgress: Progress = {
      currentLevel: level,
      unlockedLevel: Math.max(progress.unlockedLevel, level),
    };
    setProgress(newProgress);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newProgress));
    } catch (e) {}
  }

  async function resetProgress() {
    const fresh = { currentLevel: 1, unlockedLevel: 1 };
    setProgress(fresh);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }

  return { progress, loaded, saveProgress, resetProgress };
}
