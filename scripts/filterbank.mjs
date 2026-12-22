// Reads "filterbank" files, the format Breakthrough Listen publishes its radio recordings in:
// a short header, then one row of power readings (one per frequency channel) for each moment in time.

const INTEGER_KEYS = new Set([
  'machine_id', 'telescope_id', 'data_type', 'nchans', 'nbeams', 'ibeam', 'nbits', 'nifs',
  'barycentric', 'pulsarcentric', 'nsamples',
]);
const TEXT_KEYS = new Set(['rawdatafile', 'source_name']);
const UNIX_EPOCH_AS_MJD = 40587;
const MS_PER_DAY = 86_400_000;

// Sensitivity falls away at the edges of every channel block, which leaves tiny bumps that repeat across the
// whole band. In the TRAPPIST-1 recording they all sit below this height, and the real peaks sit above it.
const MINIMUM_PEAK_DECIBELS = 0.1;

const median = (values) => {
  const sorted = Float64Array.from(values).sort();
  return sorted[Math.floor(sorted.length / 2)];
};

const toDecibels = (power) => 10 * Math.log10(Math.max(power, 1e-12));

const readHeader = (buffer) => {
  let offset = 0;
  const readText = () => {
    const length = buffer.readInt32LE(offset);
    if (length < 1 || length > 255) throw new Error('This is not a filterbank file');
    const value = buffer.toString('latin1', offset + 4, offset + 4 + length);
    offset += 4 + length;
    return value;
  };

  if (readText() !== 'HEADER_START') throw new Error('This is not a filterbank file');

  const header = {};
  for (let key = readText(); key !== 'HEADER_END'; key = readText()) {
    if (TEXT_KEYS.has(key)) {
      header[key] = readText();
    } else if (INTEGER_KEYS.has(key)) {
      header[key] = buffer.readInt32LE(offset);
      offset += 4;
    } else {
      header[key] = buffer.readDoubleLE(offset);
      offset += 8;
    }
  }
  return { header, dataOffset: offset };
};

export const parseFilterbank = (buffer) => {
  const { header, dataOffset } = readHeader(buffer);
  const { nchans, nbits, nifs = 1, fch1, foff, tstart, tsamp } = header;
  if (nbits !== 32 || nifs !== 1) {
    throw new Error('Only 32-bit recordings with one combined polarisation are supported');
  }

  // Copied out because the header can end on any byte, and a Float32Array has to start on a multiple of 4.
  const data = Uint8Array.from(buffer.subarray(dataOffset));
  const rowCount = Math.floor(data.byteLength / 4 / nchans);
  const rows = Array.from({ length: rowCount }, (_, i) => {
    const row = new Float32Array(data.buffer, i * nchans * 4, nchans);
    return foff < 0 ? row.reverse() : row;
  });

  return {
    sourceName: header.source_name,
    startTime: new Date(Math.round((tstart - UNIX_EPOCH_AS_MJD) * MS_PER_DAY)).toISOString(),
    startFrequency: foff < 0 ? fch1 + foff * (nchans - 1) : fch1,
    channelWidth: Math.abs(foff),
    secondsPerRow: tsamp,
    rows,
  };
};

// The receiver adds a false spike to the middle channel of every block. Left in, each one looks like a signal.
const removeReceiverSpikes = (row, channelsPerBlock) => {
  const cleaned = Float32Array.from(row);
  const middle = channelsPerBlock / 2;
  for (let start = 0; start + channelsPerBlock <= row.length; start += channelsPerBlock) {
    // Reversing the channel order can move the spike by one, so replace both possible positions.
    const replacement = (row[start + middle - 2] + row[start + middle + 1]) / 2;
    cleaned[start + middle - 1] = replacement;
    cleaned[start + middle] = replacement;
  }
  return cleaned;
};

const averageIntoBins = (values, binCount) => {
  const size = values.length / binCount;
  if (!Number.isInteger(size)) throw new Error(`${values.length} channels do not divide into ${binCount} bins`);
  return Array.from({ length: binCount }, (_, bin) => {
    let total = 0;
    for (let i = bin * size; i < (bin + 1) * size; i++) total += values[i];
    return total / size;
  });
};

// Compares each channel with its neighbours, because normal background power differs across the band.
export const findPeaks = (spectrum, { halfWindow = 64, threshold = 10, mergeWithin = 8 } = {}) => {
  const background = Array.from(spectrum, (_, i) =>
    median(spectrum.slice(Math.max(0, i - halfWindow), i + halfWindow + 1)));
  const excess = Array.from(spectrum, (power, i) => power - background[i]);

  const peaks = [];
  let lastChannel = -Infinity;
  excess.forEach((value, channel) => {
    const nearby = () => excess.slice(Math.max(0, channel - halfWindow), channel + halfWindow + 1).map(Math.abs);
    // 1.4826 turns a median difference into the usual standard deviation for random noise.
    if (value <= 0 || value <= threshold * 1.4826 * median(nearby())) return;

    const peak = {
      channel,
      power: spectrum[channel],
      decibelsAboveBackground: toDecibels(spectrum[channel] / background[channel]),
    };
    if (peak.decibelsAboveBackground < MINIMUM_PEAK_DECIBELS) return;
    if (channel - lastChannel > mergeWithin) {
      peaks.push(peak);
    } else if (peak.decibelsAboveBackground > peaks[peaks.length - 1].decibelsAboveBackground) {
      peaks[peaks.length - 1] = peak;
    }
    lastChannel = channel;
  });
  return peaks;
};

const round = (value, places) => Number(value.toFixed(places));

export const summariseRecording = (
  recording,
  { waterfallBins = 512, spectrumBins = 1024, channelsPerBlock = 1024, maxPeaks = 40 } = {},
) => {
  const rows = recording.rows.map((row) => removeReceiverSpikes(row, channelsPerBlock));
  const average = Array.from(rows[0], (_, i) => rows.reduce((sum, row) => sum + row[i], 0) / rows.length);
  const peaks = findPeaks(average);
  const { startFrequency, channelWidth } = recording;

  return {
    sourceName: recording.sourceName,
    startTime: recording.startTime,
    secondsPerRow: recording.secondsPerRow,
    lowestFrequency: startFrequency,
    highestFrequency: startFrequency + channelWidth * (average.length - 1),
    peakCount: peaks.length,
    peaks: [...peaks]
      .sort((a, b) => b.decibelsAboveBackground - a.decibelsAboveBackground)
      .slice(0, maxPeaks)
      .map((peak) => ({
        frequency: round(startFrequency + peak.channel * channelWidth, 4),
        decibels: round(toDecibels(peak.power), 2),
        decibelsAboveBackground: round(peak.decibelsAboveBackground, 2),
      })),
    spectrum: averageIntoBins(average, spectrumBins).map((power) => round(toDecibels(power), 2)),
    waterfall: rows.map((row) => averageIntoBins(row, waterfallBins).map((power) => round(toDecibels(power), 1))),
  };
};
