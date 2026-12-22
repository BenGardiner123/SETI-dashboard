import React from 'react';
import { Radio, Activity } from 'lucide-react';
import { Source } from '../hooks/useSetiData';

interface HeaderProps {
  sources: Source<unknown>[];
}

export const Header: React.FC<HeaderProps> = ({ sources }) => {
  const isConnected = sources.every((source) => source.data && !source.error);
  const updateTimes = sources.flatMap((source) => source.updatedAt?.getTime() ?? []);

  return (
    <header className="mb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Radio className="w-8 h-8 text-cyan-400" />
          <div>
            <h1 className="text-3xl font-bold text-white">SETI Data Explorer</h1>
            <p className="text-gray-400">Real data from NASA and Breakthrough Listen</p>
          </div>
        </div>
        <div className="text-right">
          {isConnected && (
            <div className="flex items-center justify-end gap-2 text-green-400">
              <Activity className="w-4 h-4" />
              <span className="text-sm">Archives connected</span>
            </div>
          )}
          {updateTimes.length > 0 && (
            <p className="text-gray-400 text-sm">
              Last update: {new Date(Math.max(...updateTimes)).toLocaleTimeString()}
            </p>
          )}
        </div>
      </div>
    </header>
  );
};
