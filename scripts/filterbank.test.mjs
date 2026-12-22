import { describe, expect, it } from 'vitest';
import { findPeaks, parseFilterbank, summariseRecording } from './filterbank.mjs';

const text = (value) => {
  const length = Buffer.alloc(4);
  length.writeInt32LE(value.length);
  return Buffer.concat([length, Buffer.from(value)]);
};
const int = (value) => { const b = Buffer.alloc(4); b.writeInt32LE(value); return b; };
const double = (value) => { const b = Buffer.alloc(8); b.writeDoubleLE(value); return b; };

const buildFile = (rows, { nbits = 32 } = {}) => Buffer.concat([
  text('HEADER_START'),
  text('source_name'), text('TEST_STAR'),
  text('fch1'), double(1500),
  text('foff'), double(-1),
  text('nchans'), int(rows[0].length),
  text('nbits'), int(nbits),
  text('nifs'), int(1),
  text('tstart'), double(40587),
  text('tsamp'), double(2),
  text('HEADER_END'),
  Buffer.from(Float32Array.from(rows.flat()).buffer),
]);

describe('parseFilterbank', () => {
  it('reads the header and orders channels from low to high frequency', () => {
    const recording = parseFilterbank(buildFile([[4, 3, 2, 1], [8, 7, 6, 5]]));
    expect(recording.sourceName).toBe('TEST_STAR');
    expect(recording.startFrequency).toBe(1497);
    expect(recording.channelWidth).toBe(1);
    expect(recording.startTime).toBe('1970-01-01T00:00:00.000Z');
    expect(recording.rows.map((row) => [...row])).toEqual([[1, 2, 3, 4], [5, 6, 7, 8]]);
  });

  it('rejects a web page returned in place of a recording', () => {
    expect(() => parseFilterbank(Buffer.from('<html>404 Not Found</html>'))).toThrow(/not a filterbank/i);
  });

  it('rejects a number format it cannot decode', () => {
    expect(() => parseFilterbank(buildFile([[1, 2]], { nbits: 8 }))).toThrow(/32-bit/);
  });
});

describe('findPeaks', () => {
  const noise = Array.from({ length: 600 }, (_, i) => 100 + Math.sin(i * 12.9898));

  it('reports a narrow spike once, at the right channel', () => {
    const spectrum = [...noise];
    spectrum[299] = 150;
    spectrum[300] = 200;
    const peaks = findPeaks(spectrum);
    expect(peaks).toHaveLength(1);
    expect(peaks[0].channel).toBe(300);
    expect(peaks[0].decibelsAboveBackground).toBeCloseTo(3, 0);
  });

  it('reports nothing for plain noise', () => {
    expect(findPeaks(noise)).toEqual([]);
  });

  it('ignores ripples too small to tell apart from the receiver itself', () => {
    const spectrum = Array.from({ length: 600 }, () => 100);
    spectrum[300] = 101;
    expect(findPeaks(spectrum)).toEqual([]);
  });
});

describe('summariseRecording', () => {
  it('ignores the receiver spike in the middle of each block of channels', () => {
    const row = Array.from({ length: 1024 }, (_, i) => 100 + Math.sin(i * 12.9898));
    row[512] = 100000;
    const summary = summariseRecording(
      { sourceName: 'X', startTime: '', startFrequency: 1400, channelWidth: 0.001, secondsPerRow: 1, rows: [Float32Array.from(row)] },
      { waterfallBins: 8, spectrumBins: 16, channelsPerBlock: 1024 },
    );
    expect(summary.peakCount).toBe(0);
    expect(summary.waterfall[0]).toHaveLength(8);
    expect(summary.spectrum).toHaveLength(16);
    expect(summary.spectrum[8]).toBeCloseTo(20, 0);
  });
});
