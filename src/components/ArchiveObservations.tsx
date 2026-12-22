import React from 'react';
import { Telescope } from 'lucide-react';
import { Source } from '../hooks/useSetiData';
import { ListenArchive } from '../types/seti';
import { SourceStatus } from './SourceStatus';

interface ArchiveObservationsProps {
  source: Source<ListenArchive>;
}

export const ArchiveObservations: React.FC<ArchiveObservationsProps> = ({ source }) => (
  <div className="bg-gray-900 rounded-lg p-6 border border-blue-800">
    <h3 className="text-blue-400 font-semibold mb-4 flex items-center gap-2">
      <Telescope className="w-5 h-5" />
      SETI Observations of TRAPPIST-1
    </h3>
    <SourceStatus source={source} />
    <div className="space-y-4">
      {source.data?.observations.slice(0, 5).map((observation) => (
        <div key={observation.id} className="p-3 bg-gray-800 rounded-lg border border-gray-700">
          <div className="flex justify-between items-start">
            <h4 className="text-white font-medium">{observation.target}</h4>
            <span className="text-xs text-gray-400">{observation.date.toLocaleString()}</span>
          </div>
          <p className="text-gray-400 text-sm">
            {observation.telescope} • {observation.fileCount} files • centred between{' '}
            {observation.lowestFrequency.toFixed(0)} and {observation.highestFrequency.toFixed(0)} MHz
          </p>
        </div>
      ))}
    </div>
    <p className="text-sm text-gray-400 mt-4">
      OFF in a name means the telescope pointed just beside the star. A signal that shows up in both is interference.
    </p>
  </div>
);
