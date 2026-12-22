import React from 'react';
import { Source } from '../hooks/useSetiData';

interface SourceStatusProps {
  source: Source<unknown>;
}

export const SourceStatus: React.FC<SourceStatusProps> = ({ source }) => {
  if (source.error) {
    return <p role="alert" className="text-red-400 text-sm mb-2">Could not load the latest data: {source.error}</p>;
  }
  if (!source.data) return <p className="text-gray-400 text-sm mb-2">Loading...</p>;
  return null;
};
