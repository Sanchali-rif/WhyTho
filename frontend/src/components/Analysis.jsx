import { useState } from 'react';

export default function Analysis({
  navigate, isDark, toggleTheme,
  code, setCode, language, setLanguage,
  analysisResult, isAnalyzing, apiError,
  runAnalysis,
  reportContent, setReportContent, isGeneratingReport, generateReport,
}) {
  const [testCases, setTestCases] = useState(null);
  const [isLoadingTests, setIsLoadingTests] = useState(false);

  const hasError        = analysisResult ? analysisResult.hasError        : true;
  const concept         = analysisResult ? analysisResult.concept         : 'Off-by-One Error';
  const explanation     = analysisResult ? analysisResult.explanation     : 'Your loop condition i <= array.length will cause an Index Out of Bounds error on the final iteration.';
  const edgeCaseTrigger = analysisResult ? analysisResult.edgeCaseTrigger : 'Loop condition i <= arr.length';

  const handleGenerateTests = async () => {
    setIsLoadingTests(true);
    try {
      const res = await fetch('/api/v1/generate-tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code || '',
          language: language || 'java',
          concept,
          edgeCaseTrigger,
        }),
      });
      const result = await res.json();
      if (result.success && result.data?.testCases) setTestCases(result.data.testCases);
    } catch (err) {
      console.error('Error generating tests:', err);
    } finally {
      setIsLoadingTests(false);
    }
  };

  return (
    <>
      {/* ── Main App ── */}
      <div className="bg-background text-on-background min-h-screen flex font-['Inter'] text-[12px]">
        <div className="flex flex-1 w-full h-screen overflow-hidden">

          {/* ── Sidebar ── */}
          <nav className="bg-surface flex flex-col h-full w-[350px] border-r border-outline-variant overflow-y-auto shrink-0 z-20">

            {/* Header */}
            <div className="flex flex-col p-[12px] gap-[8px] border-b border-outline-variant">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[8px]">
                  <span className="text-[18px] leading-[24px] font-black tracking-tight text-on-surface">WhyTho</span>
                  <div className="flex items-center gap-[4px] bg-surface-container-high px-[8px] py-[4px] rounded-full border border-outline-variant">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-[10px] leading-[12px] tracking-widest font-bold text-on-surface-variant uppercase">Live Sync: ON</span>
                  </div>
                </div>
                <div className="flex gap-[8px]">
                  <button id="theme-toggle" onClick={toggleTheme} title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    className="text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50 transition-colors p-[4px] rounded">
                    <span className="material-symbols-outlined text-[20px]">{isDark ? 'light_mode' : 'dark_mode'}</span>
                  </button>
                  <button onClick={runAnalysis} disabled={isAnalyzing} title="Analyze Code"
                    className="text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50 transition-colors p-[4px] rounded disabled:opacity-50">
                    <span className={`material-symbols-outlined text-[20px] ${isAnalyzing ? 'animate-spin' : ''}`}>
                      {isAnalyzing ? 'progress_activity' : 'sensors'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-col gap-[4px] py-[8px]">
              <a href="#" id="tab-analysis" onClick={(e) => e.preventDefault()}
                className="flex items-center gap-[12px] bg-secondary-container/30 text-primary border-l-2 border-primary px-[16px] py-[8px] scale-[0.98] transition-transform duration-150">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>analytics</span>
                <span className="text-[12px] leading-[16px] font-medium">Analysis</span>
              </a>
              <a href="#" id="tab-flow" onClick={(e) => { e.preventDefault(); navigate('flow'); }}
                className="flex items-center gap-[12px] text-on-surface-variant hover:text-on-surface px-[16px] py-[8px] hover:bg-surface-container-high transition-all">
                <span className="material-symbols-outlined text-[20px]">account_tree</span>
                <span className="text-[12px] leading-[16px] font-medium">Flow Visualizer</span>
              </a>
              <a href="#" id="tab-insights" onClick={(e) => { e.preventDefault(); navigate && navigate('insights'); }}
                className="flex items-center gap-[12px] text-on-surface-variant hover:text-on-surface px-[16px] py-[8px] hover:bg-surface-container-high transition-all">
                <span className="material-symbols-outlined text-[20px]">psychology</span>
                <span className="text-[12px] leading-[16px] font-medium">Insights</span>
              </a>
            </div>

            {/* ── Main Scrollable Content ── */}
            <div className="flex-1 overflow-y-auto p-[12px] flex flex-col gap-[12px]">

              {/* Status Pulse */}
              <div className="flex items-center gap-[8px] text-primary">
                <span className={`material-symbols-outlined text-[18px] ${isAnalyzing ? 'animate-spin' : 'animate-pulse'}`}>
                  {isAnalyzing ? 'progress_activity' : 'sync'}
                </span>
                <span className="font-['JetBrains_Mono'] text-[11px] leading-[14px]">
                  {isAnalyzing ? 'Sending to AI...' : analysisResult ? 'Analysis complete' : 'Analyzing logic flow...'}
                </span>
              </div>

              {/* API Error Banner */}
              {apiError && (
                <div className="bg-error-container/20 border border-error/50 rounded p-[8px] text-error text-[11px] leading-[14px] font-['JetBrains_Mono']">
                  {apiError}
                </div>
              )}

              {/* Error / Status Card */}
              <div className={`bg-surface-container-low border rounded p-[12px] flex flex-col gap-[12px] ${hasError ? 'border-error/50' : 'border-emerald-500/50'}`}>
                <div className="flex items-start justify-between gap-[8px]">
                  <div className="flex flex-col gap-[4px]">
                    <div className="flex items-center gap-[8px]">
                      <span className={`material-symbols-outlined text-[18px] ${hasError ? 'text-error' : 'text-emerald-400'}`}>
                        {hasError ? 'error' : 'check_circle'}
                      </span>
                      <h3 className={`text-[14px] leading-[20px] font-semibold ${hasError ? 'text-error' : 'text-emerald-400'}`}>
                        {hasError ? 'Logic Error Detected' : 'No Logic Errors Found'}
                      </h3>
                    </div>
                    <span className={`inline-flex items-center px-[8px] py-[4px] rounded font-['JetBrains_Mono'] text-[11px] leading-[14px] w-fit ${hasError ? 'bg-error-container/20 border border-error/30 text-error' : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'}`}>
                      CS Concept: {concept}
                    </span>
                  </div>
                </div>
                <p className="text-[12px] leading-[16px] text-on-surface-variant leading-relaxed">{explanation}</p>
                {hasError && (
                  <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
                    <div className="flex flex-col font-['JetBrains_Mono'] text-[11px] leading-[14px]">
                      <div className="flex w-full bg-error-container/10 text-error px-[8px] py-[4px] border-l-[3px] border-error">
                        <span className="w-6 text-error/50 select-none">-</span>
                        <span>for(int i = 0; i &lt;= arr.length; i++)</span>
                      </div>
                      <div className="flex w-full bg-emerald-500/10 text-emerald-400 px-[8px] py-[4px] border-l-[3px] border-emerald-500">
                        <span className="w-6 text-emerald-500/50 select-none">+</span>
                        <span>for(int i = 0; i &lt; arr.length; i++)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Test Cases Checklist */}
              {testCases && (
                <div className="bg-surface-container-low border border-outline-variant rounded p-[12px] flex flex-col gap-[12px]">
                  <div className="flex items-center gap-[8px]">
                    <span className="material-symbols-outlined text-primary text-[18px]">fact_check</span>
                    <h3 className="text-[14px] leading-[20px] font-semibold text-on-surface">Recommended Test Cases</h3>
                  </div>
                  <div className="flex flex-col gap-[8px]">
                    {testCases.map((tc, idx) => (
                      <div key={idx} className="bg-surface-container-lowest border border-outline-variant rounded p-[8px] flex flex-col gap-[8px]">
                        <div className="flex items-start gap-[8px]">
                          <span className={`material-symbols-outlined text-[16px] mt-[2px] ${tc.exposesTheBug ? 'text-error' : 'text-on-surface-variant'}`}>
                            {tc.exposesTheBug ? 'warning' : 'check_circle'}
                          </span>
                          <span className="text-[12px] leading-[16px] font-medium text-on-surface flex-1">{tc.description}</span>
                        </div>
                        <div className="bg-surface-container-high rounded p-[8px] font-['JetBrains_Mono'] text-[11px] leading-[14px] flex flex-col gap-[4px] relative group">
                          <button
                            onClick={() => navigator.clipboard.writeText(`// ${tc.description}\n${tc.input}\n// Expected: ${tc.expectedOutput}`)}
                            className="absolute top-[4px] right-[4px] opacity-0 group-hover:opacity-100 transition-opacity p-[4px] bg-surface-variant hover:bg-primary text-on-surface hover:text-on-primary rounded border border-outline-variant hover:border-primary"
                            title="Copy for LeetCode"
                          >
                            <span className="material-symbols-outlined text-[14px]">content_copy</span>
                          </button>
                          <div className="text-on-surface-variant"><span className="text-primary/70 mr-[4px]">Input:</span>{tc.input}</div>
                          <div className="text-on-surface-variant"><span className="text-primary/70 mr-[4px]">Expected:</span>{tc.expectedOutput}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Footer ── */}
            <div className="mt-auto border-t border-outline-variant p-[12px] flex flex-col gap-[12px] bg-surface">
              {/*
              <button onClick={handleGenerateTests} disabled={isLoadingTests}
                className="w-full bg-secondary-container hover:bg-secondary-container/90 text-on-secondary-container text-[12px] leading-[16px] font-medium py-[8px] px-[12px] rounded transition-colors flex items-center justify-center gap-[8px] h-8 disabled:opacity-50">
                <span className={`material-symbols-outlined text-[18px] ${isLoadingTests ? 'animate-spin' : ''}`}>
                  {isLoadingTests ? 'progress_activity' : 'science'}
                </span>
                {isLoadingTests ? 'Generating Tests...' : 'Generate Test Cases'}
              </button>
              <button id="generate-report-btn" onClick={generateReport} disabled={isGeneratingReport}
                className="w-full bg-primary-container hover:bg-primary-container/90 text-on-primary-container text-[12px] leading-[16px] font-medium py-[8px] px-[12px] rounded transition-colors flex items-center justify-center gap-[8px] h-8 disabled:opacity-50">
                <span className={`material-symbols-outlined text-[18px] ${isGeneratingReport ? 'animate-spin' : ''}`}>auto_awesome</span>
                {isGeneratingReport ? 'Generating Report...' : 'Generate Detailed Report'}
              </button>
              */}
              <div className="flex items-center justify-center gap-[4px] text-on-surface-variant">
                <span className="text-[10px] leading-[12px] tracking-widest font-bold text-outline-variant uppercase">Powered by AI</span>
              </div>
            </div>

          </nav>

          {/* ── Main Editor Canvas ── */}
          <main className="flex-1 bg-surface-container-lowest flex flex-col min-w-0">

            {/* Editor Tabs Bar */}
            <div className="flex bg-surface-container border-b border-outline-variant h-[37px]">
              <div className="flex items-center gap-[8px] px-[12px] py-[8px] bg-surface-container-lowest border-r border-outline-variant text-on-surface border-t-2 border-t-primary cursor-default">
                <span className="material-symbols-outlined text-[16px] text-[#519aba]">data_object</span>
                <span className="text-[12px] leading-[16px]">
                  Main.{language === 'python' ? 'py' : (language === 'javascript' || language === 'typescript') ? 'js' : 'java'}
                </span>
                <span className="material-symbols-outlined text-[14px] ml-[8px] text-on-surface-variant hover:text-on-surface cursor-pointer">close</span>
              </div>
            </div>

            {/* Language selector + Analyze button */}
            <div className="flex items-center gap-[8px] px-[16px] py-[6px] border-b border-outline-variant bg-surface-container">
              <span className="text-[11px] leading-[14px] text-on-surface-variant font-['JetBrains_Mono']">Language:</span>
              <select value={language} onChange={(e) => setLanguage(e.target.value)}
                className="bg-surface-container-high border border-outline-variant text-on-surface text-[11px] font-['JetBrains_Mono'] rounded px-[6px] py-[2px] focus:outline-none focus:border-primary">
                <option value="java">Java</option>
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="c++">C++</option>
                <option value="c">C</option>
                <option value="typescript">TypeScript</option>
              </select>
              <button onClick={runAnalysis} disabled={isAnalyzing}
                className="ml-auto flex items-center gap-[4px] bg-primary hover:bg-primary/90 text-on-primary text-[11px] font-bold px-[10px] py-[4px] rounded transition-colors disabled:opacity-50">
                <span className={`material-symbols-outlined text-[14px] ${isAnalyzing ? 'animate-spin' : ''}`}>
                  {isAnalyzing ? 'progress_activity' : 'play_arrow'}
                </span>
                {isAnalyzing ? 'Analyzing...' : 'Analyze'}
              </button>
            </div>

            {/* Editable Code Area */}
            <div className="flex-1 p-[16px] font-['JetBrains_Mono'] text-[13px] leading-[18px] overflow-hidden flex">
              <div className="flex w-full h-full">
                <div className="w-10 text-right pr-[8px] select-none text-outline-variant border-r border-outline-variant mr-[12px] opacity-50 flex flex-col overflow-hidden">
                  {(code || '').split('\n').map((_, n) => (
                    <span key={n} className="leading-[18px]">{n + 1}</span>
                  ))}
                </div>
                <textarea
                  value={code || ''}
                  onChange={(e) => setCode(e.target.value)}
                  spellCheck={false}
                  className="flex-1 bg-transparent text-on-surface-variant resize-none focus:outline-none leading-[18px] font-['JetBrains_Mono'] text-[13px]"
                />
              </div>
            </div>

          </main>

        </div>
      </div>

      {/* ── Report Modal ── */}
      {reportContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[16px] bg-black/70 backdrop-blur-sm">
          <div className="bg-surface border border-outline-variant rounded-lg shadow-2xl w-full max-w-[800px] max-h-[90vh] flex flex-col overflow-hidden">

            {/* Modal Header */}
            <div className="flex items-center justify-between px-[20px] py-[14px] border-b border-outline-variant shrink-0">
              <div className="flex items-center gap-[10px]">
                <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                <span className="text-[14px] leading-[20px] font-bold text-on-surface">Code Analysis Report</span>
              </div>
              <div className="flex items-center gap-[8px]">
                <button
                  onClick={() => {
                    const blob = new Blob([reportContent], { type: 'text/markdown' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url; a.download = 'code-analysis-report.md'; a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50 p-[6px] rounded transition-colors"
                  title="Download as Markdown"
                >
                  <span className="material-symbols-outlined text-[18px]">download</span>
                </button>
                <button
                  onClick={() => navigator.clipboard.writeText(reportContent)}
                  className="text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50 p-[6px] rounded transition-colors"
                  title="Copy to clipboard"
                >
                  <span className="material-symbols-outlined text-[18px]">content_copy</span>
                </button>
                <button
                  onClick={() => setReportContent(null)}
                  className="text-on-surface-variant hover:text-error hover:bg-error/10 p-[6px] rounded transition-colors"
                  title="Close"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            </div>

            {/* Modal Body — line-by-line Markdown renderer */}
            <div className="flex-1 overflow-y-auto px-[28px] py-[20px]">
              <div className="font-['Inter'] text-[13px] leading-[22px] text-on-surface-variant">
                {reportContent.split('\n').map((line, i) => {
                  if (line.startsWith('# '))   return <h1 key={i} className="text-[22px] font-black text-on-surface mt-[8px] mb-[16px] border-b border-outline-variant pb-[8px]">{line.slice(2)}</h1>;
                  if (line.startsWith('## '))  return <h2 key={i} className="text-[16px] font-bold text-primary mt-[20px] mb-[8px]">{line.slice(3)}</h2>;
                  if (line.startsWith('### ')) return <h3 key={i} className="text-[14px] font-semibold text-on-surface mt-[12px] mb-[6px]">{line.slice(4)}</h3>;
                  if (line.startsWith('```'))  return <div key={i} className="h-[1px] bg-outline-variant/30 my-[4px]" />;
                  if (line.startsWith('- ') || line.startsWith('* ')) return (
                    <div key={i} className="flex items-start gap-[8px] my-[3px]">
                      <span className="mt-[8px] shrink-0 w-[6px] h-[6px] rounded-full bg-primary inline-block" />
                      <span>{line.slice(2)}</span>
                    </div>
                  );
                  if (/^\d+\. /.test(line)) return (
                    <div key={i} className="flex items-start gap-[8px] my-[3px]">
                      <span className="text-primary font-bold shrink-0 w-[20px]">{line.match(/^(\d+)/)[1]}.</span>
                      <span>{line.replace(/^\d+\.\s/, '')}</span>
                    </div>
                  );
                  if (line.startsWith('|')) return (
                    <div key={i} className="font-['JetBrains_Mono'] text-[11px] bg-surface-container-low border-b border-outline-variant/50 px-[8px] py-[4px]">{line}</div>
                  );
                  if (line.trim() === '') return <div key={i} className="h-[8px]" />;
                  return <p key={i} className="my-[4px]">{line}</p>;
                })}
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
