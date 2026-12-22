import React, { useEffect, useRef } from 'react';
import { Source } from '../hooks/useSetiData';
import { Recording } from '../types/seti';
import { SourceStatus } from './SourceStatus';

interface SignalVisualizerProps {
  source: Source<Recording>;
}

const HYDROGEN_MHZ = 1420.4058;

const drawSpectrum = (canvas: HTMLCanvasElement, recording: Recording) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = canvas;
  const { spectrum, peaks, lowestFrequency, highestFrequency } = recording;
  const levels = [...spectrum, ...peaks.map((peak) => peak.decibels)];
  const lowest = Math.min(...levels) - 1;
  const highest = Math.max(...levels) + 1;
  const toX = (frequency: number) =>
    ((frequency - lowestFrequency) / (highestFrequency - lowestFrequency)) * width;
  const toY = (decibels: number) => height - ((decibels - lowest) / (highest - lowest)) * height;

  ctx.clearRect(0, 0, width, height);

  ctx.strokeStyle = '#1E3A8A';
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo((i / 10) * width, 0);
    ctx.lineTo((i / 10) * width, height);
    ctx.moveTo(0, (i / 10) * height);
    ctx.lineTo(width, (i / 10) * height);
    ctx.stroke();
  }

  ctx.strokeStyle = '#9CA3AF';
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(toX(HYDROGEN_MHZ), 0);
  ctx.lineTo(toX(HYDROGEN_MHZ), height);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#00F5FF';
  ctx.beginPath();
  spectrum.forEach((decibels, i) => ctx.lineTo(((i + 0.5) / spectrum.length) * width, toY(decibels)));
  ctx.stroke();

  ctx.fillStyle = '#FBBF24';
  peaks.forEach((peak) => {
    ctx.beginPath();
    ctx.arc(toX(peak.frequency), toY(peak.decibels), 4, 0, Math.PI * 2);
    ctx.fill();
  });
};

export const SignalVisualizer: React.FC<SignalVisualizerProps> = ({ source }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recording = source.data;

  useEffect(() => {
    if (canvasRef.current && recording) drawSpectrum(canvasRef.current, recording);
  }, [recording]);

  return (
    <div className="bg-gray-900 rounded-lg p-4 border border-blue-800">
      <h3 className="text-cyan-400 font-semibold mb-2">Radio Power by Frequency: TRAPPIST-1</h3>
      <SourceStatus source={source} />
      <canvas
        ref={canvasRef}
        width={600}
        height={300}
        role="img"
        aria-label="Line chart of average radio power at each frequency, with narrow peaks marked"
        className="w-full border border-gray-700 rounded"
      />
      {recording && (
        <>
          <div className="flex justify-between text-sm text-gray-400 mt-2">
            <span>{recording.lowestFrequency.toFixed(0)} MHz</span>
            <span>{recording.highestFrequency.toFixed(0)} MHz</span>
          </div>
          <p className="text-sm text-gray-400 mt-2">
            Yellow dots are narrow peaks above the background. The dashed line is 1420.4 MHz, where hydrogen in
            space naturally gives off radio waves. The other peaks have not been checked, and most peaks like these
            turn out to be human-made interference.
          </p>
        </>
      )}
    </div>
  );
};
