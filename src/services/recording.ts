import { Recording } from '../types/seti';
import { fetchJson } from './fetchJson';

export const fetchRecording = () =>
  fetchJson<Recording>(`${import.meta.env.BASE_URL}data/trappist1-recording.json`, 'Saved recording');
