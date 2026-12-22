import { Exoplanet, ExoplanetArchive } from '../types/seti';
import { fetchJson } from './fetchJson';

const SOURCE = 'NASA Exoplanet Archive';
const LIGHT_YEARS_PER_PARSEC = 3.26156;

// pscomppars has one row per planet. The ps table repeats a planet for every paper written about it.
const RECENT_QUERY =
  'select top 5 pl_name,disc_pubdate,disc_year,hostname,sy_dist,pl_rade,pl_bmasse,pl_eqt from pscomppars order by disc_pubdate desc';
const COUNT_QUERY = 'select count(*) as n from pscomppars';

interface PlanetRow {
  pl_name: string;
  disc_pubdate: string | null;
  disc_year: number;
  hostname: string;
  sy_dist: number | null;
  pl_rade: number | null;
  pl_bmasse: number | null;
  pl_eqt: number | null;
}

export const toExoplanet = (row: PlanetRow): Exoplanet => ({
  name: row.pl_name,
  published: row.disc_pubdate ?? String(row.disc_year),
  starName: row.hostname,
  distance: row.sy_dist === null ? null : row.sy_dist * LIGHT_YEARS_PER_PARSEC,
  radius: row.pl_rade,
  mass: row.pl_bmasse,
  temperature: row.pl_eqt,
  temperate: row.pl_eqt !== null && row.pl_eqt > 200 && row.pl_eqt < 350,
});

const query = <T>(sql: string) =>
  fetchJson<T>(`/api/exoplanets?${new URLSearchParams({ query: sql, format: 'json' })}`, SOURCE);

export const fetchExoplanets = async (): Promise<ExoplanetArchive> => {
  const [rows, [count]] = await Promise.all([
    query<PlanetRow[]>(RECENT_QUERY),
    query<[{ n: number }]>(COUNT_QUERY),
  ]);
  return { recent: rows.map(toExoplanet), confirmedCount: count.n };
};
