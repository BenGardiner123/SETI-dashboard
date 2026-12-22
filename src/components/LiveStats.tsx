import React from 'react';
import { ExoplanetArchive, ListenArchive, Recording } from '../types/seti';
import { Activity, Radio, Globe, Telescope } from 'lucide-react';

interface LiveStatsProps {
  exoplanets: ExoplanetArchive | null;
  archive: ListenArchive | null;
  recording: Recording | null;
}

export const LiveStats: React.FC<LiveStatsProps> = ({ exoplanets, archive, recording }) => {
  const statItems = [
    {
      label: 'Confirmed Exoplanets',
      value: exoplanets?.confirmedCount,
      icon: Globe,
      color: 'text-green-400',
      bgColor: 'bg-green-400/10'
    },
    {
      label: 'Target Names in SETI Archive',
      value: archive?.targetCount,
      icon: Radio,
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/10'
    },
    {
      label: 'Telescopes in SETI Archive',
      value: archive?.telescopeCount,
      icon: Telescope,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10'
    },
    {
      label: 'Peaks in Recording Below',
      value: recording?.peakCount,
      icon: Activity,
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-400/10'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statItems.map((item) => (
        <div
          key={item.label}
          className={`${item.bgColor} rounded-lg p-4 border border-gray-700`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">{item.label}</p>
              <p className={`${item.color} text-2xl font-bold mt-1`}>
                {item.value?.toLocaleString() ?? '-'}
              </p>
            </div>
            <item.icon className={`w-8 h-8 ${item.color}`} />
          </div>
        </div>
      ))}
    </div>
  );
};
