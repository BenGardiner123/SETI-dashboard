// Downloads one real recording and shrinks it to a file small enough for the browser to draw.
// The original is 14 MB on a server that is often slow, so the dashboard ships with this smaller copy.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { parseFilterbank, summariseRecording } from './filterbank.mjs';

const SOURCE_URL =
  'http://blpd0.ssl.berkeley.edu/trappist/blc04_guppi_57807_75725_DIAG_TRAPPIST1_0015.gpuspec.0002.fil';
const OUTPUT = new URL('../public/data/trappist1-recording.json', import.meta.url);

const download = async (attempts = 4) => {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(SOURCE_URL);
      if (!response.ok) throw new Error(`Download failed with status ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === attempts) throw error;
      console.warn(`Attempt ${attempt} failed (${error.message}), trying again`);
    }
  }
};

// Pass a path to use a copy you have already downloaded.
const localCopy = process.argv[2];
const file = localCopy ? await readFile(localCopy) : await download();
const summary = summariseRecording(parseFilterbank(file));

await mkdir(new URL('.', OUTPUT), { recursive: true });
await writeFile(OUTPUT, JSON.stringify({ telescope: 'Green Bank Telescope', sourceUrl: SOURCE_URL, ...summary }));
console.log(`Saved ${summary.waterfall.length} rows and ${summary.peakCount} peaks from ${summary.sourceName}`);
