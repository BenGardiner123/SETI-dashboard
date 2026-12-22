import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchArchive, toObservations } from './breakthroughListen';

const file = {
  id: 1, target: 'TRAPPIST1', telescope: 'GBT', utc: 'Thu, 23 Feb 2017 21:02:05 GMT',
  center_freq: 1407.7, file_type: 'filterbank', size: 100, url: 'http://example.test/a.fil',
};

afterEach(() => vi.unstubAllGlobals());

describe('toObservations', () => {
  it('groups the files of one observation and puts the newest first', () => {
    const observations = toObservations([
      file,
      { ...file, id: 2, center_freq: 1970.2 },
      { ...file, id: 3, utc: 'Fri, 24 Feb 2017 21:02:05 GMT' },
    ]);
    expect(observations).toHaveLength(2);
    expect(observations[0].date.toISOString()).toBe('2017-02-24T21:02:05.000Z');
    expect(observations[1]).toMatchObject({ fileCount: 2, lowestFrequency: 1407.7, highestFrequency: 1970.2 });
  });
});

describe('fetchArchive', () => {
  it('fails when the archive reports an error inside a 200 reply', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) =>
      Response.json(url.includes('query-files') ? { result: 'error' } : [])));
    await expect(fetchArchive()).rejects.toThrow(/Breakthrough Listen/);
  });
});
