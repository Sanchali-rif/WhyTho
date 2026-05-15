import { useState } from 'react';
import Analysis from './components/Analysis';
import FlowVisualizer from './components/FlowVisualizer';
import Insights from './components/Insights';

export default function App() {
  const [page, setPage] = useState('analysis');
  const [isDark, setIsDark] = useState(true);

  const navigate = (p) => setPage(p);
  const toggleTheme = () => setIsDark((d) => !d);

  const sharedProps = { navigate, isDark, toggleTheme };

  return (
    // .light class activates the light-mode CSS variable overrides in index.css
    <div className={isDark ? '' : 'light'}>
      {page === 'analysis' && <Analysis {...sharedProps} />}
      {page === 'flow'     && <FlowVisualizer {...sharedProps} />}
      {page === 'insights' && <Insights {...sharedProps} />}
    </div>
  );
}
