import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchExoplanets, toExoplanet } from './exoplanetArchive';

const row = {
  pl_name: 'TRAPPIST-1 e', disc_pubdate: '2017-02', disc_year: 2017, hostname: 'TRAPPIST-1',
  sy_dist: 10, pl_rade: 0.92, pl_bmasse: 0.69, pl_eqt: 250,
};

afterEach(() => vi.unstubAllGlobals());

describe('toExoplanet', () => {
  it('converts the distance from parsecs to light years', () => {
    expect(toExoplanet(row).distance).toBeCloseTo(32.6156, 3);
  });

  it('leaves missing measurements empty', () => {
    const planet = toExoplanet({ ...row, sy_dist: null, pl_rade: null, pl_bmasse: null, pl_eqt: null });
    expect(planet).toMatchObject({ distance: null, radius: null, mass: null, temperature: null, temperate: false });
  });
});

describe('fetchExoplanets', () => {
  it('fails instead of inventing planets when NASA is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 503 })));
    await expect(fetchExoplanets()).rejects.toThrow('503');
  });
});
