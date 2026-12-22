import React, { useEffect, useRef } from 'react';
import { Source } from '../hooks/useSetiData';
import { Recording } from '../types/seti';
import { SourceStatus } from './SourceStatus';

interface SpectrogramProps {
  source: Source<Recording>;
}

const drawSpectrogram = (canvas: HTMLCanvasElement, { waterfall }: Recording) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // The faintest and brightest 2% are clipped so a few extreme readings don't wash out the colours.
  const sorted = waterfall.flat().sort((a, b) => a - b);
  const lowest = sorted[Math.floor(sorted.length * 0.02)];
  const highest = sorted[Math.floor(sorted.length * 0.98)];
  const cellWidth = canvas.width / waterfall[0].length;
  const cellHeight = canvas.height / waterfall.length;

  waterfall.forEach((row, time) => {
    row.forEach((decibels, frequency) => {
      const level = Math.min(1, Math.max(0, (decibels - lowest) / (highest - lowest)));
      ctx.fillStyle = `hsl(${260 - level * 210}, 90%, ${10 + level * 55}%)`;
      // Rounding up overlaps neighbouring cells slightly, which hides hairline gaps between them.
      ctx.fillRect(frequency * cellWidth, time * cellHeight, Math.ceil(cellWidth), Math.ceil(cellHeight));
    });
  });
};

export const Spectrogram: React.FC<SpectrogramProps> = ({ source }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recording = source.data;

  useEffect(() => {
    if (canvasRef.current && recording) drawSpectrogram(canvasRef.current, recording);
  }, [recording]);

  return (
    <div className="bg-gray-900 rounded-lg p-4 border border-purple-800">
      <h3 className="text-purple-400 font-semibold mb-2">Radio Power over Time: TRAPPIST-1</h3>
      <SourceStatus source={source} />
      <canvas
        ref={canvasRef}
        width={1024}
        height={512}
        role="img"
        aria-label="Colour map of radio power, with frequency from left to right and time from top to bottom"
        className="w-full border border-gray-700 rounded"
      />
      {recording && (
        <>
          <div className="flex justify-between text-sm text-gray-400 mt-2">
            <span>{recording.lowestFrequency.toFixed(0)} MHz</span>
            <span>{recording.highestFrequency.toFixed(0)} MHz</span>
          </div>
          <p className="text-sm text-gray-400 mt-2">
            {(recording.waterfall.length * recording.secondsPerRow).toFixed(0)} seconds recorded by the{' '}
            {recording.telescope} on {new Date(recording.startTime).toLocaleDateString()}, from top to bottom.
            Brighter means stronger. This is a saved recording, not a live feed.
          </p>
        </>
      )}
    </div>
  );
};
