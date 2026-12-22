# SETI Dashboard 🌌

A dashboard for exploring real data from the Search for Extraterrestrial Intelligence (SETI) and real exoplanet discoveries. Nothing on it is simulated: if a source cannot be reached, the dashboard says so.

## ✨ Features

- **Radio Power by Frequency** - The average power at each frequency in a real Green Bank Telescope recording of TRAPPIST-1, with narrow peaks marked
- **Radio Power over Time** - The same recording drawn second by second
- **SETI Observations** - TRAPPIST-1 observations listed by the Breakthrough Listen archive
- **Exoplanet Discoveries** - The newest confirmed planets from the NASA Exoplanet Archive

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/SETI-dashboard.git
cd SETI-dashboard
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
npm run preview
```

## 🛠️ Tech Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Data**: NASA Exoplanet Archive and Breakthrough Listen
- **Tests**: Vitest
- **Deployment**: Vercel, or any host that can forward requests (see Hosting)

## 📊 Data Sources

NASA does not publish a SETI data feed, so the radio data comes from Breakthrough Listen, the SETI programme that publishes its telescope recordings.

| Data | Source | When it is read |
| --- | --- | --- |
| Confirmed planets | [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/) | On page load, then hourly |
| Observation list, target and telescope counts | [Breakthrough Listen Open Data Archive](http://seti.berkeley.edu/opendata) | On page load, then hourly |
| Radio recording of TRAPPIST-1, 23 February 2017 | Breakthrough Listen, saved in `public/data` | Only when `npm run recording` is run |

The recording is stored in this repository because the original is 14 MB on a server that is often slow. `npm run recording` downloads it again and rebuilds the smaller copy.

**About the peaks:** the strongest one, near 1420.4 MHz, is where hydrogen in space naturally gives off radio waves. The rest have not been checked against a recording taken beside the star, so they are not candidate signals.

### Hosting
Browsers are not allowed to read either archive directly from another website, so requests to `/api/...` are forwarded by the server. `vite.config.ts` does this for `npm run dev` and `npm run preview`, and `vercel.json` has the matching rules for Vercel. Any other host needs the same two rules.

## 🎯 Use Cases

- **Research & Education** - Perfect for astronomy classes and research projects
- **Public Outreach** - Engaging way to share SETI research with the public
- **Data Visualization** - Exploring a real radio telescope recording
- **Interactive Learning** - Hands-on exploration of exoplanet discoveries and SETI concepts

## 🔧 Development

### Project Structure
```
scripts/                # Builds the saved recording
public/data/            # The saved recording
src/
├── components/          # React components
│   ├── ArchiveObservations.tsx
│   ├── ExoplanetTimeline.tsx
│   ├── Header.tsx
│   ├── LiveStats.tsx
│   ├── SignalVisualizer.tsx
│   ├── SourceStatus.tsx
│   ├── Spectrogram.tsx
│   └── StarField.tsx
├── hooks/              # Custom React hooks
├── services/           # API services
├── types/              # TypeScript type definitions
└── App.tsx            # Main application component
```

### Architecture Highlights
- **Independent Sources** - One slow or broken archive does not affect the others
- **Type-Safe Interfaces** - Well-defined data structures for astronomical data
- **Responsive Components** - Reusable UI components for various data types

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm test` - Run the tests
- `npm run recording` - Download and rebuild the saved recording
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## 🚀 Future Development & Contributing

This project is designed to be a foundation for real SETI monitoring systems. We welcome contributions that move it toward production use:

### High-Priority Extensions
- **Real Observatory Integration** - Connect to actual radio telescopes (Green Bank, Parkes, FAST)
- **Live Data Streams** - Implement WebSocket connections for real-time observatory feeds
- **Signal Analysis** - Add machine learning models for anomaly detection
- **Multi-Observatory Support** - Coordinate data from multiple telescopes worldwide

### Contributing
Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

**Looking for contributors with experience in:**
- Radio astronomy and signal processing
- Real-time data streaming and WebSockets
- Machine learning for signal analysis
- Observatory API integration

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🌟 Acknowledgments & Resources

- **NASA** for providing astronomical data APIs
- **The SETI Institute** for ongoing research in extraterrestrial intelligence
- **The astronomical community** for continuous discoveries and observations

### Related Projects & APIs
- [SETI Institute API](https://www.seti.org/) - Official SETI research data
- [Breakthrough Listen](https://breakthroughinitiatives.org/initiative/1) - Global SETI program
- [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/) - Exoplanet database
- [Green Bank Observatory](https://greenbankobservatory.org/) - Radio telescope data

---

**Explore the cosmos from your browser** 🚀✨

*Planets from NASA • Radio observations from Breakthrough Listen*

---

**Ready to take this further?** This project is designed to be the foundation for real SETI monitoring systems. Whether you're a researcher, developer, or astronomy enthusiast, there's plenty of room to expand and improve! 🌌
