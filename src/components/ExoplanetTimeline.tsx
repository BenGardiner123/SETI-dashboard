import React from 'react';
import { Globe } from 'lucide-react';
import { Source } from '../hooks/useSetiData';
import { ExoplanetArchive } from '../types/seti';
import { SourceStatus } from './SourceStatus';

interface ExoplanetTimelineProps {
  source: Source<ExoplanetArchive>;
}

const format = (value: number | null, decimals: number, unit: string) =>
  value === null ? 'unknown' : `${value.toFixed(decimals)}${unit}`;

export const ExoplanetTimeline: React.FC<ExoplanetTimelineProps> = ({ source }) => (
  <div className="bg-gray-900 rounded-lg p-6 border border-green-800">
    <h3 className="text-green-400 font-semibold mb-4 flex items-center gap-2">
      <Globe className="w-5 h-5" />
      Recent Exoplanet Discoveries
    </h3>
    <SourceStatus source={source} />
    <div className="space-y-4">
      {source.data?.recent.map((planet) => (
        <div key={planet.name} className="p-3 bg-gray-800 rounded-lg border border-gray-700">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-white font-medium">{planet.name}</h4>
              <p className="text-gray-400 text-sm">
                Host: {planet.starName} • Distance: {format(planet.distance, 1, ' ly')}
              </p>
            </div>
            <span className="text-xs text-gray-400">{planet.published}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-400">
            <span>Radius: {format(planet.radius, 1, '⊕')}</span>
            <span>Mass: {format(planet.mass, 1, '⊕')}</span>
            <span>Temperature: {format(planet.temperature, 0, ' K')}</span>
            {planet.temperate && <span className="text-green-400">Temperate</span>}
          </div>
        </div>
      ))}
    </div>
  </div>
);
