import { useState } from 'react';

export default function FlowVisualizer({
  navigate, isDark, toggleTheme,
  code, language,
  simulationResult, isSimulating,
  runSimulation,
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const steps = simulationResult ? simulationResult.steps || [] : [];
  const bugStep = simulationResult ? simulationResult.bugStep : null;
  const summary = simulationResult ? simulationResult.summary : null;
  const activeStep = steps[currentStep] || null;

  const handleStepThrough = async () => {
    if (!simulationResult) {
      setHasStarted(true);
      await runSimulation();
      setCurrentStep(0);
    } else if (currentStep < steps.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      setCurrentStep(0);
    }
  };

  const stepBack = () => setCurrentStep((s) => Math.max(0, s - 1));

  return (
    <div className="bg-background text-on-background min-h-screen flex font-['Inter'] text-[12px]">

      {/* ── Sidebar Nav ── */}
      <nav className="fixed left-0 top-0 h-full w-[350px] bg-surface flex flex-col border-r border-outline-variant overflow-y-auto z-20">

        {/* Header */}
        <div className="px-[16px] py-[12px] border-b border-outline-variant flex items-center justify-between">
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
          <div className="flex items-center gap-[8px]">
            <button
              id="theme-toggle-fv"
              aria-label="toggle theme"
              onClick={toggleTheme}
              className="text-on-surface-variant hover:bg-surface-variant/50 p-[4px] rounded transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <button aria-label="sensors" className="text-on-surface-variant hover:bg-surface-variant/50 p-[4px] rounded transition-colors">
              <span className="material-symbols-outlined text-[20px]">sensors</span>
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-col py-[8px]">
          {/* Analysis – inactive */}
          <a
            href="#"
            id="nav-analysis"
            onClick={(e) => { e.preventDefault(); navigate('analysis'); }}
            className="flex items-center gap-[12px] text-on-surface-variant hover:text-on-surface px-[16px] py-[8px] hover:bg-surface-container-high transition-all"
          >
            <span className="material-symbols-outlined text-[20px]">analytics</span>
            <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold uppercase">Analysis</span>
          </a>

          {/* Flow Visualizer – active */}
          <a
            href="#"
            id="nav-flow"
            onClick={(e) => e.preventDefault()}
            className="flex items-center gap-[12px] bg-secondary-container/30 text-primary border-l-2 border-primary px-[16px] py-[8px] scale-[0.98] transition-transform duration-150"
          >
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>account_tree</span>
            <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold uppercase">Flow Visualizer</span>
          </a>

          {/* Insights – inactive */}
          <a
            href="#"
            id="nav-insights"
            onClick={(e) => { e.preventDefault(); navigate && navigate('insights'); }}
            className="flex items-center gap-[12px] text-on-surface-variant hover:text-on-surface px-[16px] py-[8px] hover:bg-surface-container-high transition-all"
          >
            <span className="material-symbols-outlined text-[20px]">psychology</span>
            <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold uppercase">Insights</span>
          </a>
        </div>

        {/* ── Scrollable Step List ── */}
        <div className="flex-grow px-[12px] pb-[12px] flex flex-col gap-[12px]">

          {/* Summary banner */}
          {summary && (
            <div className="bg-primary/5 border border-primary/20 rounded p-[10px]">
              <p className="text-[11px] leading-[16px] text-on-surface-variant">
                <span className="text-primary font-semibold">Summary: </span>{summary}
              </p>
            </div>
          )}

          {/* Step list */}
          {steps.length > 0 && (
            <div className="flex flex-col gap-[6px]">
              <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-[2px]">
                Execution Steps ({steps.length})
              </span>
              {steps.map((step, idx) => {
                const isBug = bugStep !== null && idx + 1 === bugStep;
                const isActive = idx === currentStep;
                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentStep(idx)}
                    className={`text-left rounded p-[8px] border transition-all ${
                      isActive
                        ? isBug
                          ? 'bg-error-container/20 border-error/50 text-error'
                          : 'bg-secondary-container/30 border-primary/50 text-primary'
                        : isBug
                          ? 'bg-error-container/10 border-error/20 text-error/70 hover:border-error/40'
                          : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-outline'
                    }`}
                  >
                    <div className="flex items-center gap-[6px]">
                      <span className={`material-symbols-outlined text-[14px] ${isBug ? 'text-error' : isActive ? 'text-primary' : 'text-on-surface-variant'}`}>
                        {isBug ? 'warning' : isActive ? 'play_circle' : 'radio_button_unchecked'}
                      </span>
                      <span className="font-['JetBrains_Mono'] text-[10px] font-bold">
                        Line {step.line} — Step {idx + 1}
                      </span>
                    </div>
                    <p className="text-[11px] leading-[14px] mt-[4px] truncate">{step.operation}</p>
                  </button>
                );
              })}
            </div>
          )}

          {/* Empty state */}
          {!simulationResult && !isSimulating && (
            <div className="flex flex-col items-center gap-[8px] py-[24px] opacity-50">
              <span className="material-symbols-outlined text-[32px] text-on-surface-variant">account_tree</span>
              <span className="text-[11px] leading-[14px] text-on-surface-variant text-center">
                Click "Step Through Logic" to simulate execution
              </span>
            </div>
          )}

          {isSimulating && (
            <div className="flex items-center gap-[8px] py-[12px] text-primary">
              <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
              <span className="text-[11px] font-['JetBrains_Mono']">Simulating execution...</span>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="mt-auto border-t border-outline-variant p-[12px] flex flex-col gap-[12px] bg-surface shrink-0">
          {/* <button
            id="generate-report-fv"
            className="w-full bg-primary-container hover:bg-primary-container/90 text-on-primary-container text-[12px] leading-[16px] font-medium py-[8px] px-[12px] rounded transition-colors flex items-center justify-center gap-[8px] h-8"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            Generate Detailed Report
          </button> */}
          <div className="flex items-center justify-center">
            <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold text-outline-variant uppercase">Powered by AI</span>
          </div>
        </div>

      </nav>

      {/* ── Main Canvas ── */}
      <main className="ml-[350px] flex-1 bg-surface-container-lowest flex flex-col min-w-0">

        {/* Canvas toolbar */}
        <div className="flex items-center gap-[8px] px-[16px] py-[8px] border-b border-outline-variant bg-surface-container">
          {/* Step navigation */}
          <button
            onClick={stepBack}
            disabled={currentStep === 0 || steps.length === 0}
            className="p-[4px] text-on-surface-variant hover:bg-surface-variant/50 rounded transition-colors disabled:opacity-30"
            title="Previous Step"
          >
            <span className="material-symbols-outlined text-[18px]">skip_previous</span>
          </button>

          <button
            id="step-through-btn"
            onClick={handleStepThrough}
            disabled={isSimulating}
            className="flex items-center gap-[4px] bg-primary text-on-primary px-[10px] py-[4px] rounded font-bold text-[10px] leading-[12px] tracking-[0.05em] uppercase hover:bg-primary-fixed-dim transition-colors h-8 disabled:opacity-50"
          >
            <span
              className={`material-symbols-outlined ${isSimulating ? 'animate-spin' : ''}`}
              style={{ fontVariationSettings: "'FILL' 1", fontSize: '14px' }}
            >
              {isSimulating ? 'progress_activity' : simulationResult ? 'skip_next' : 'play_arrow'}
            </span>
            {isSimulating ? 'Simulating...' : simulationResult ? `Step ${currentStep + 1}/${steps.length}` : 'Step Through Logic'}
          </button>

          {simulationResult && (
            <button
              onClick={() => { setCurrentStep(0); }}
              className="p-[4px] text-on-surface-variant hover:bg-surface-variant/50 rounded transition-colors"
              title="Reset to start"
            >
              <span className="material-symbols-outlined text-[18px]">restart_alt</span>
            </button>
          )}

          {/* Zoom Controls – right side */}
          <div className="ml-auto flex gap-[4px] bg-surface-container border border-outline-variant rounded p-[2px]">
            <button
              id="zoom-in-btn"
              title="Zoom In"
              className="p-[4px] text-on-surface-variant hover:bg-surface-variant/50 rounded transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">zoom_in</span>
            </button>
            <button
              id="zoom-out-btn"
              title="Zoom Out"
              className="p-[4px] text-on-surface-variant hover:bg-surface-variant/50 rounded transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">zoom_out</span>
            </button>
          </div>
        </div>

        {/* Active Step Detail Panel */}
        {activeStep && (
          <div className={`mx-[16px] mt-[16px] rounded border p-[12px] flex flex-col gap-[10px] ${
            bugStep !== null && currentStep + 1 === bugStep
              ? 'bg-error-container/10 border-error/40'
              : 'bg-surface-container-low border-outline-variant'
          }`}>
            <div className="flex items-center gap-[8px]">
              <span className={`material-symbols-outlined text-[18px] ${bugStep !== null && currentStep + 1 === bugStep ? 'text-error' : 'text-primary'}`}>
                {bugStep !== null && currentStep + 1 === bugStep ? 'warning' : 'code'}
              </span>
              <div>
                <span className="font-['JetBrains_Mono'] text-[11px] font-bold text-on-surface-variant">Line {activeStep.line}</span>
                <p className="text-[13px] leading-[18px] font-semibold text-on-surface">{activeStep.operation}</p>
              </div>
            </div>

            {/* Variables */}
            {activeStep.variables && Object.keys(activeStep.variables).length > 0 && (
              <div className="bg-surface-container-highest rounded p-[8px]">
                <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold text-on-surface-variant uppercase">Variables in Scope</span>
                <div className="mt-[6px] flex flex-wrap gap-[6px]">
                  {Object.entries(activeStep.variables).map(([k, v]) => (
                    <span key={k} className="font-['JetBrains_Mono'] text-[11px] bg-surface-container border border-outline-variant rounded px-[6px] py-[2px]">
                      <span className="text-primary">{k}</span>
                      <span className="text-on-surface-variant"> = </span>
                      <span className="text-emerald-400">{JSON.stringify(v)}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Bug note */}
            {activeStep.note && (
              <div className="bg-error-container/20 border border-error/30 rounded p-[8px]">
                <p className="text-[11px] leading-[16px] text-error">
                  <span className="font-bold">⚠ Bug: </span>{activeStep.note}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Flow graph canvas */}
        <div className="flex-1 p-[16px]">
          <div
            className="w-full h-full border border-outline-variant rounded relative overflow-hidden"
            style={{
              backgroundColor: '#1E1E1E',
              backgroundImage: 'radial-gradient(#32353c 1px, transparent 1px)',
              backgroundSize: '20px 20px',
              minHeight: '300px',
            }}
          >
            {/* Render step nodes as a vertical flow */}
            {steps.length > 0 ? (
              <div className="absolute inset-0 overflow-y-auto p-[16px] flex flex-col items-center gap-0">
                {steps.map((step, idx) => {
                  const isBug = bugStep !== null && idx + 1 === bugStep;
                  const isActive = idx === currentStep;
                  return (
                    <div key={idx} className="flex flex-col items-center">
                      <button
                        onClick={() => setCurrentStep(idx)}
                        className={`w-[220px] rounded p-[8px] border text-left transition-all ${
                          isActive
                            ? isBug
                              ? 'bg-error-container/40 border-error shadow-[0_0_12px_rgba(255,80,80,0.3)]'
                              : 'bg-surface border-primary shadow-[0_0_12px_rgba(173,198,255,0.2)]'
                            : isBug
                              ? 'bg-error-container/20 border-error/40 opacity-70'
                              : 'bg-surface/80 border-outline-variant opacity-60 hover:opacity-90'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-[2px]">
                          <span className={`font-['JetBrains_Mono'] text-[10px] ${isBug ? 'text-error' : 'text-primary'}`}>
                            line_{step.line}
                          </span>
                          <span className={`text-[9px] font-bold tracking-widest uppercase ${
                            isActive ? (isBug ? 'bg-error/20 text-error' : 'bg-primary/10 text-primary') : 'text-outline-variant'
                          } px-1 rounded`}>
                            {isBug ? 'BUG' : isActive ? 'ACTIVE' : `#${idx + 1}`}
                          </span>
                        </div>
                        <div className="font-['JetBrains_Mono'] text-[11px] text-on-surface-variant truncate">
                          {step.operation}
                        </div>
                      </button>
                      {idx < steps.length - 1 && (
                        <div className="w-px h-[20px] bg-outline-variant relative">
                          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-outline-variant" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <span className="font-['JetBrains_Mono'] text-[13px] leading-[18px] text-on-surface-variant">
                  {isSimulating ? 'Simulating...' : 'Run simulation to see execution flow'}
                </span>
              </div>
            )}
          </div>
        </div>
      </main>

    </div>
  );
}
