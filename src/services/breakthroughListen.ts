import { ListenArchive, Observation } from '../types/seti';
import { fetchJson } from './fetchJson';

const SOURCE = 'Breakthrough Listen archive';
const API = '/api/breakthrough-listen';
const TARGET = 'TRAPPIST';
// The archive does not sort by date, so a limit below the full 1,344 files would silently drop observations.
const FILE_LIMIT = 5000;

interface ArchiveFile {
  id: number;
  target: string;
  telescope: string;
  utc: string;
  center_freq: number;
}

interface FileSearch {
  result: string;
  data?: ArchiveFile[];
}

// One observation is stored as many files, each covering a different slice of frequencies.
export const toObservations = (files: ArchiveFile[]): Observation[] => {
  const observations = new Map<string, Observation>();
  for (const file of files) {
    const id = `${file.telescope} ${file.target} ${file.utc}`;
    const existing = observations.get(id);
    observations.set(id, {
      id,
      target: file.target,
      telescope: file.telescope,
      date: new Date(file.utc),
      lowestFrequency: Math.min(existing?.lowestFrequency ?? Infinity, file.center_freq),
      highestFrequency: Math.max(existing?.highestFrequency ?? -Infinity, file.center_freq),
      fileCount: (existing?.fileCount ?? 0) + 1,
    });
  }
  return [...observations.values()].sort((a, b) => b.date.getTime() - a.date.getTime());
};

export const fetchArchive = async (): Promise<ListenArchive> => {
  const [search, targets, telescopes] = await Promise.all([
    fetchJson<FileSearch>(`${API}/query-files?target=${TARGET}&limit=${FILE_LIMIT}`, SOURCE),
    fetchJson<string[]>(`${API}/list-targets`, SOURCE),
    fetchJson<string[][]>(`${API}/list-telescopes`, SOURCE),
  ]);
  // The archive replies with status 200 even when a search fails, so the reply itself has to be checked.
  if (search.result !== 'success' || !search.data) throw new Error(`${SOURCE} could not run the search`);
  return {
    observations: toObservations(search.data),
    targetCount: targets.filter(Boolean).length,
    telescopeCount: telescopes.length,
  };
};
