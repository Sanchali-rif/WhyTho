import { useState, useCallback } from 'react';
import Analysis from './components/Analysis';
import FlowVisualizer from './components/FlowVisualizer';
import Insights from './components/Insights';

const SESSION_ID = `session-${Date.now()}`;

export default function App() {
  const [page, setPage] = useState('analysis');
  const [isDark, setIsDark] = useState(true);

  // ── Shared analysis state ────────────────────────────────────────────────
  const [code, setCode] = useState(
    `public class Main {\n    public static void main(String[] args) {\n        int[] arr = {1, 2, 3, 4, 5};\n        for(int i = 0; i <= arr.length; i++) {\n            System.out.println(arr[i]);\n        }\n    }\n}`
  );
  const [language, setLanguage] = useState('java');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [simulationResult, setSimulationResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [reportContent, setReportContent] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const runAnalysis = useCallback(async () => {
    if (!code.trim()) return;
    setIsAnalyzing(true);
    setApiError(null);
    try {
      const res = await fetch('/api/v1/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language, sessionId: SESSION_ID }),
      });
      const json = await res.json();
      if (json.success) {
        setAnalysisResult(json.data);
      } else {
        setApiError('Analysis failed. Please try again.');
      }
    } catch (err) {
      setApiError('Could not reach the backend. Is the server running?');
    } finally {
      setIsAnalyzing(false);
    }
  }, [code, language]);

  const runSimulation = useCallback(async () => {
    if (!code.trim()) return;
    setIsSimulating(true);
    try {
      const res = await fetch('/api/v1/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language, sessionId: SESSION_ID }),
      });
      const json = await res.json();
      if (json.success) setSimulationResult(json.data);
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setIsSimulating(false);
    }
  }, [code, language]);

  const generateReport = useCallback(async () => {
    if (!code.trim()) return;
    setIsGeneratingReport(true);
    try {
      const res = await fetch('/api/v1/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language, analysisResult }),
      });
      const json = await res.json();
      if (json.success) setReportContent(json.data.report);
    } catch (err) {
      console.error('Report error:', err);
    } finally {
      setIsGeneratingReport(false);
    }
  }, [code, language, analysisResult]);

  // ────────────────────────────────────────────────────────────────────────
  const navigate = (p) => setPage(p);
  const toggleTheme = () => setIsDark((d) => !d);

  const sharedProps = {
    navigate, isDark, toggleTheme,
    code, setCode, language, setLanguage,
    analysisResult, simulationResult,
    isAnalyzing, isSimulating, apiError,
    runAnalysis, runSimulation,
    sessionId: SESSION_ID,
    reportContent, setReportContent,
    isGeneratingReport, generateReport,
  };

  return (
    <div className={isDark ? '' : 'light'}>
      {page === 'analysis' && <Analysis {...sharedProps} />}
      {page === 'flow'     && <FlowVisualizer {...sharedProps} />}
      {page === 'insights' && <Insights {...sharedProps} />}
    </div>
  );
}
