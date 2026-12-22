import { StarField } from './components/StarField';
import { Header } from './components/Header';
import { LiveStats } from './components/LiveStats';
import { SignalVisualizer } from './components/SignalVisualizer';
import { Spectrogram } from './components/Spectrogram';
import { ArchiveObservations } from './components/ArchiveObservations';
import { ExoplanetTimeline } from './components/ExoplanetTimeline';
import { useSetiData } from './hooks/useSetiData';

function App() {
  const { exoplanets, archive, recording } = useSetiData();

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <StarField />
      <div className="relative z-10 p-6">
        <Header sources={[exoplanets, archive]} />

        <LiveStats exoplanets={exoplanets.data} archive={archive.data} recording={recording.data} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <SignalVisualizer source={recording} />
          <Spectrogram source={recording} />
          <ArchiveObservations source={archive} />
          <ExoplanetTimeline source={exoplanets} />
        </div>

        <div className="mt-8 text-center text-gray-400 text-sm">
          <p>
            Planets from the{' '}
            <a className="underline" href="https://exoplanetarchive.ipac.caltech.edu/">NASA Exoplanet Archive</a>.
            Radio observations from the{' '}
            <a className="underline" href="http://seti.berkeley.edu/opendata">Breakthrough Listen Open Data Archive</a>.
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
