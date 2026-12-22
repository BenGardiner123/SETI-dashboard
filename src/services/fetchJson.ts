export const fetchJson = async <T>(url: string, sourceName: string): Promise<T> => {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${sourceName} replied with status ${response.status}`);
  return response.json();
};
