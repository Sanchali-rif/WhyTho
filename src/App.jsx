import { useState } from 'react';
import Analysis from './components/Analysis';
import FlowVisualizer from './components/FlowVisualizer';
import Insights from './components/Insights';

export default function App() {
  const [page, setPage] = useState('analysis');
  const navigate = (p) => setPage(p);

  return (
    <>
      {page === 'analysis' && <Analysis navigate={navigate} />}
      {page === 'flow'     && <FlowVisualizer navigate={navigate} />}
      {page === 'insights' && <Insights navigate={navigate} />}
    </>
  );
}
