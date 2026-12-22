export interface Exoplanet {
  name: string;
  published: string; // year and month, for example 2026-12
  starName: string;
  // NASA leaves a measurement empty when nobody has made it yet
  distance: number | null; // light years
  radius: number | null; // Earth radii
  mass: number | null; // Earth masses
  temperature: number | null; // Kelvin
  temperate: boolean;
}

export interface ExoplanetArchive {
  recent: Exoplanet[];
  confirmedCount: number;
}

export interface Observation {
  id: string;
  target: string;
  telescope: string;
  date: Date;
  lowestFrequency: number; // MHz
  highestFrequency: number; // MHz
  fileCount: number;
}

export interface ListenArchive {
  observations: Observation[];
  targetCount: number;
  telescopeCount: number;
}

export interface RecordingPeak {
  frequency: number; // MHz
  decibels: number;
  decibelsAboveBackground: number;
}

export interface Recording {
  telescope: string;
  sourceUrl: string;
  sourceName: string;
  startTime: string;
  secondsPerRow: number;
  lowestFrequency: number; // MHz
  highestFrequency: number; // MHz
  peakCount: number;
  peaks: RecordingPeak[]; // strongest first
  spectrum: number[]; // average power per frequency step, in decibels
  waterfall: number[][]; // one row per moment in time, in decibels
}
