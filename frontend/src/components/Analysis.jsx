import { useState } from 'react';

export default function Analysis({
  navigate, isDark, toggleTheme,
  code, setCode, language, setLanguage,
  analysisResult, isAnalyzing, apiError,
  runAnalysis,
}) {
  const [testCases, setTestCases] = useState(null);
  const [isLoadingTests, setIsLoadingTests] = useState(false);

  // Derive display values: use real API data when available, fall back to mockup
  const hasError        = analysisResult ? analysisResult.hasError        : true;
  const concept         = analysisResult ? analysisResult.concept         : 'Off-by-One Error';
  const explanation     = analysisResult ? analysisResult.explanation     : 'Your loop condition i <= array.length will cause an Index Out of Bounds error on the final iteration.';
  const edgeCaseTrigger = analysisResult ? analysisResult.edgeCaseTrigger : 'Loop condition i <= arr.length';

  const handleGenerateTests = async () => {
    setIsLoadingTests(true);
    try {
      const response = await fetch('/api/v1/generate-tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code || `public class Main {\n    public static void main(String[] args) {\n        int[] arr = {1, 2, 3, 4, 5};\n        for(int i = 0; i <= arr.length; i++) {\n            System.out.println(arr[i]);\n        }\n    }\n}`,
          language: language || 'java',
          concept,
          edgeCaseTrigger,
        })
      });
      const result = await response.json();
      if (result.success && result.data && result.data.testCases) {
        setTestCases(result.data.testCases);
      }
    } catch (err) {
      console.error('Error generating tests:', err);
    } finally {
      setIsLoadingTests(false);
    }
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex font-['Inter'] text-[12px]">
      {/* IDE Container */}
      <div className="flex flex-1 w-full h-screen overflow-hidden">

        {/* ── Sidebar ── */}
        <nav className="bg-surface flex flex-col h-full w-[350px] border-r border-outline-variant overflow-y-auto shrink-0 z-20">

          {/* Header */}
          <div className="flex flex-col p-[12px] gap-[8px] border-b border-outline-variant">
            <div className="flex items-center justify-between">

              {/* Logo + Live Sync */}
              <div className="flex items-center gap-[8px]">
                <span className="text-[18px] leading-[24px] font-black tracking-tight text-on-surface">
                  WhyTho
                </span>
                <div className="flex items-center gap-[4px] bg-surface-container-high px-[8px] py-[4px] rounded-full border border-outline-variant">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[10px] leading-[12px] tracking-widest font-bold text-on-surface-variant uppercase">
                    Live Sync: ON
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-[8px]">
                {/* Theme Toggle */}
                <button
                  id="theme-toggle"
                  onClick={toggleTheme}
                  title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  className="text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50 transition-colors p-[4px] rounded"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {isDark ? 'light_mode' : 'dark_mode'}
                  </span>
                </button>
                {/* Analyze trigger (sensors icon) */}
                <button
                  onClick={runAnalysis}
                  disabled={isAnalyzing}
                  title="Analyze Code"
                  className="text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50 transition-colors p-[4px] rounded disabled:opacity-50"
                >
                  <span className={`material-symbols-outlined text-[20px] ${isAnalyzing ? 'animate-spin' : ''}`}>
                    {isAnalyzing ? 'progress_activity' : 'sensors'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-col gap-[4px] py-[8px]">
            {/* Active – Analysis */}
            <a
              href="#"
              id="tab-analysis"
              onClick={(e) => { e.preventDefault(); }}
              className="flex items-center gap-[12px] bg-secondary-container/30 text-primary border-l-2 border-primary px-[16px] py-[8px] scale-[0.98] transition-transform duration-150"
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                analytics
              </span>
              <span className="text-[12px] leading-[16px] font-medium">Analysis</span>
            </a>

            {/* Inactive – Flow Visualizer */}
            <a
              href="#"
              id="tab-flow"
              onClick={(e) => { e.preventDefault(); navigate('flow'); }}
              className="flex items-center gap-[12px] text-on-surface-variant hover:text-on-surface px-[16px] py-[8px] hover:bg-surface-container-high transition-all"
            >
              <span className="material-symbols-outlined text-[20px]">account_tree</span>
              <span className="text-[12px] leading-[16px] font-medium">Flow Visualizer</span>
            </a>

            {/* Inactive – Insights */}
            <a
              href="#"
              id="tab-insights"
              onClick={(e) => { e.preventDefault(); navigate && navigate('insights'); }}
              className="flex items-center gap-[12px] text-on-surface-variant hover:text-on-surface px-[16px] py-[8px] hover:bg-surface-container-high transition-all"
            >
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
                {isAnalyzing
                  ? 'Sending to AI...'
                  : analysisResult
                    ? 'Analysis complete'
                    : 'Analyzing logic flow...'}
              </span>
            </div>

            {/* API Error Banner */}
            {apiError && (
              <div className="bg-error-container/20 border border-error/50 rounded p-[8px] text-error text-[11px] leading-[14px] font-['JetBrains_Mono']">
                {apiError}
              </div>
            )}

            {/* Error Card */}
            <div className={`bg-surface-container-low border rounded p-[12px] flex flex-col gap-[12px] ${hasError ? 'border-error/50' : 'border-emerald-500/50'}`}>

              {/* Card Header */}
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
                  {/* Badge */}
                  <span className={`inline-flex items-center px-[8px] py-[4px] rounded font-['JetBrains_Mono'] text-[11px] leading-[14px] w-fit ${hasError ? 'bg-error-container/20 border border-error/30 text-error' : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'}`}>
                    CS Concept: {concept}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-[12px] leading-[16px] text-on-surface-variant leading-relaxed">
                {explanation}
              </p>

              {/* Code Diff Block — only shown when there's a detected error */}
              {hasError && (
                <div className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
                  <div className="flex flex-col font-['JetBrains_Mono'] text-[11px] leading-[14px]">
                    {/* Removed Line */}
                    <div className="flex w-full bg-error-container/10 text-error px-[8px] py-[4px] border-l-[3px] border-error">
                      <span className="w-6 text-error/50 select-none">-</span>
                      <span>for(int i = 0; i &lt;= arr.length; i++)</span>
                    </div>
                    {/* Added Line */}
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
                  <h3 className="text-[14px] leading-[20px] font-semibold text-on-surface">
                    Recommended Test Cases
                  </h3>
                </div>

                <div className="flex flex-col gap-[8px]">
                  {testCases.map((tc, idx) => (
                    <div key={idx} className="bg-surface-container-lowest border border-outline-variant rounded p-[8px] flex flex-col gap-[8px]">
                      <div className="flex items-start gap-[8px]">
                        <span className={`material-symbols-outlined text-[16px] mt-[2px] ${tc.exposesTheBug ? 'text-error' : 'text-on-surface-variant'}`}>
                          {tc.exposesTheBug ? 'warning' : 'check_circle'}
                        </span>
                        <span className="text-[12px] leading-[16px] font-medium text-on-surface flex-1">
                          {tc.description}
                        </span>
                      </div>

                      <div className="bg-surface-container-high rounded p-[8px] font-['JetBrains_Mono'] text-[11px] leading-[14px] flex flex-col gap-[4px] relative group">
                        <button
                          onClick={() => navigator.clipboard.writeText(`// ${tc.description}\n${tc.input}\n// Expected: ${tc.expectedOutput}`)}
                          className="absolute top-[4px] right-[4px] opacity-0 group-hover:opacity-100 transition-opacity p-[4px] bg-surface-variant hover:bg-primary text-on-surface hover:text-on-primary rounded border border-outline-variant hover:border-primary"
                          title="Copy for LeetCode"
                        >
                          <span className="material-symbols-outlined text-[14px]">content_copy</span>
                        </button>
                        <div className="text-on-surface-variant">
                          <span className="text-primary/70 mr-[4px]">Input:</span>{tc.input}
                        </div>
                        <div className="text-on-surface-variant">
                          <span className="text-primary/70 mr-[4px]">Expected:</span>{tc.expectedOutput}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Footer ── */}
          <div className="mt-auto border-t border-outline-variant p-[12px] flex flex-col gap-[12px] bg-surface">
            <button
              onClick={handleGenerateTests}
              disabled={isLoadingTests}
              className="w-full bg-secondary-container hover:bg-secondary-container/90 text-on-secondary-container text-[12px] leading-[16px] font-medium py-[8px] px-[12px] rounded transition-colors flex items-center justify-center gap-[8px] h-8 disabled:opacity-50"
            >
              <span className={`material-symbols-outlined text-[18px] ${isLoadingTests ? 'animate-spin' : ''}`}>
                {isLoadingTests ? 'progress_activity' : 'science'}
              </span>
              {isLoadingTests ? 'Generating Tests...' : 'Generate Test Cases'}
            </button>
            <button
              id="generate-report-btn"
              className="w-full bg-primary-container hover:bg-primary-container/90 text-on-primary-container text-[12px] leading-[16px] font-medium py-[8px] px-[12px] rounded transition-colors flex items-center justify-center gap-[8px] h-8"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              Generate Detailed Report
            </button>
            <div className="flex items-center justify-center gap-[4px] text-on-surface-variant">
              <span className="text-[10px] leading-[12px] tracking-widest font-bold text-outline-variant uppercase">
                Powered by AI
              </span>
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
                Main.{language === 'python' ? 'py' : language === 'javascript' || language === 'typescript' ? 'js' : 'java'}
              </span>
              <span className="material-symbols-outlined text-[14px] ml-[8px] text-on-surface-variant hover:text-on-surface cursor-pointer">
                close
              </span>
            </div>
          </div>

          {/* Language Selector + Analyze button */}
          <div className="flex items-center gap-[8px] px-[16px] py-[6px] border-b border-outline-variant bg-surface-container">
            <span className="text-[11px] leading-[14px] text-on-surface-variant font-['JetBrains_Mono']">Language:</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-surface-container-high border border-outline-variant text-on-surface text-[11px] font-['JetBrains_Mono'] rounded px-[6px] py-[2px] focus:outline-none focus:border-primary"
            >
              <option value="java">Java</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="c++">C++</option>
              <option value="c">C</option>
              <option value="typescript">TypeScript</option>
            </select>
            <button
              onClick={runAnalysis}
              disabled={isAnalyzing}
              className="ml-auto flex items-center gap-[4px] bg-primary hover:bg-primary/90 text-on-primary text-[11px] font-bold px-[10px] py-[4px] rounded transition-colors disabled:opacity-50"
            >
              <span className={`material-symbols-outlined text-[14px] ${isAnalyzing ? 'animate-spin' : ''}`}>
                {isAnalyzing ? 'progress_activity' : 'play_arrow'}
              </span>
              {isAnalyzing ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>

          {/* Editor Content — editable textarea */}
          <div className="flex-1 p-[16px] font-['JetBrains_Mono'] text-[13px] leading-[18px] overflow-hidden flex">
            <div className="flex w-full h-full">
              {/* Line Numbers */}
              <div className="w-10 text-right pr-[8px] select-none text-outline-variant border-r border-outline-variant mr-[12px] opacity-50 flex flex-col overflow-hidden">
                {(code || '').split('\n').map((_, n) => (
                  <span key={n} className="leading-[18px]">{n + 1}</span>
                ))}
              </div>
              {/* Editable Code Area */}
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
  );
}
