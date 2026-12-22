import { useEffect, useState } from 'react';
import { fetchArchive } from '../services/breakthroughListen';
import { fetchExoplanets } from '../services/exoplanetArchive';
import { fetchRecording } from '../services/recording';

export interface Source<T> {
  data: T | null;
  error: string | null;
  updatedAt: Date | null;
}

// Both archives change a few times a week at most, so asking more often only adds load to free public servers.
const REFRESH_MS = 60 * 60 * 1000;

const useSource = <T>(load: () => Promise<T>, refreshMs?: number): Source<T> => {
  const [source, setSource] = useState<Source<T>>({ data: null, error: null, updatedAt: null });

  useEffect(() => {
    let isCurrent = true;
    const refresh = async () => {
      try {
        const data = await load();
        if (isCurrent) setSource({ data, error: null, updatedAt: new Date() });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        // Keep the last good data on screen. The error message tells people it may be out of date.
        if (isCurrent) setSource((previous) => ({ ...previous, error: message }));
      }
    };

    refresh();
    const timer = refreshMs === undefined ? undefined : setInterval(refresh, refreshMs);
    return () => {
      isCurrent = false;
      clearInterval(timer);
    };
  }, [load, refreshMs]);

  return source;
};

// Each source loads on its own, so one slow or broken archive never blanks the others.
export const useSetiData = () => ({
  exoplanets: useSource(fetchExoplanets, REFRESH_MS),
  archive: useSource(fetchArchive, REFRESH_MS),
  recording: useSource(fetchRecording),
});
