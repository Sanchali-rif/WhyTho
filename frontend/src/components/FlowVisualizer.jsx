export default function FlowVisualizer({ navigate, isDark, toggleTheme }) {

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

          {/* ── Main Scrollable Content ── */}
          <div className="flex-grow px-[12px] pb-[12px] flex flex-col gap-[12px]">

            {/* Flowchart Container */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded relative flex-grow min-h-[360px] overflow-hidden">

              {/* Zoom Controls – top right */}
              <div className="absolute top-[8px] right-[8px] flex gap-[4px] bg-surface-container border border-outline-variant rounded p-[2px] z-10">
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

              {/* Step Through Logic – bottom left */}
              <div className="absolute bottom-[8px] left-[8px] z-10">
                <button
                  id="step-through-btn"
                  className="flex items-center gap-[4px] bg-primary text-on-primary px-[8px] py-[4px] rounded font-bold text-[10px] leading-[12px] tracking-[0.05em] uppercase hover:bg-primary-fixed-dim transition-colors h-8"
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1", fontSize: '14px' }}
                  >
                    play_arrow
                  </span>
                  Step Through Logic
                </button>
              </div>

              {/* Mock Flow Nodes */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-full h-full">

                  {/* Node 1 – Entry Point */}
                  <div className="absolute top-8 left-1/2 -translate-x-1/2 w-48 bg-surface border border-outline-variant rounded p-[8px]">
                    <div className="flex items-center justify-between mb-[4px]">
                      <span className="font-['JetBrains_Mono'] text-[11px] leading-[14px] text-primary">entry_point</span>
                      <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold text-outline-variant uppercase">INIT</span>
                    </div>
                    <div className="font-['JetBrains_Mono'] text-[11px] leading-[14px] text-on-surface-variant truncate">
                      request.handle()
                    </div>
                  </div>

                  {/* Connector line 1 */}
                  <div className="absolute top-[80px] left-1/2 w-px h-12 bg-outline-variant" />
                  {/* Arrow 1 */}
                  <div className="absolute top-[124px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-outline-variant" />

                  {/* Node 2 – Auth Middleware (active) */}
                  <div className="absolute top-[132px] left-1/2 -translate-x-1/2 w-48 bg-surface border border-primary/50 rounded p-[8px] shadow-[0_0_8px_rgba(173,198,255,0.1)]">
                    <div className="flex items-center justify-between mb-[4px]">
                      <span className="font-['JetBrains_Mono'] text-[11px] leading-[14px] text-primary">auth_middleware</span>
                      <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold bg-primary/10 text-primary px-1 rounded uppercase">ACTIVE</span>
                    </div>
                    <div className="font-['JetBrains_Mono'] text-[11px] leading-[14px] text-on-surface-variant truncate">
                      validate_token(jwt)
                    </div>
                  </div>

                  {/* Connector line 2 (vertical) */}
                  <div className="absolute top-[196px] left-1/2 w-px h-6 bg-outline-variant" />
                  {/* Horizontal splitter */}
                  <div className="absolute top-[220px] left-1/4 w-1/2 h-px bg-outline-variant" />

                  {/* Left branch line */}
                  <div className="absolute top-[220px] left-1/4 w-px h-6 bg-outline-variant" />
                  <div className="absolute top-[240px] left-1/4 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-outline-variant" />

                  {/* Right branch line */}
                  <div className="absolute top-[220px] right-1/4 w-px h-6 bg-outline-variant" />
                  <div className="absolute top-[240px] right-1/4 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-outline-variant" />

                  {/* Node 3 – Error 401 */}
                  <div className="absolute top-[248px] left-8 w-[130px] bg-surface-variant border border-error/50 rounded p-[4px] opacity-70">
                    <div className="font-['JetBrains_Mono'] text-[11px] leading-[14px] text-error truncate">
                      Error 401
                    </div>
                  </div>

                  {/* Node 4 – db.query */}
                  <div className="absolute top-[248px] right-8 w-[130px] bg-surface border border-outline-variant rounded p-[4px]">
                    <div className="font-['JetBrains_Mono'] text-[11px] leading-[14px] text-on-surface-variant truncate">
                      db.query()
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* Generate Report CTA */}
            <button
              id="generate-report-fv"
              className="w-full bg-primary text-on-primary text-[18px] leading-[24px] font-semibold tracking-tight py-[8px] px-[12px] rounded hover:bg-primary-fixed-dim transition-colors h-8 flex items-center justify-center text-[12px]"
            >
              Generate Detailed Report
            </button>
          </div>

          {/* ── Footer ── */}
          <div className="mt-auto border-t border-outline-variant bg-surface-container p-[12px] flex flex-col items-center justify-center w-full gap-[8px]">
            <div className="flex gap-[12px] text-[10px] leading-[12px] tracking-[0.05em] font-bold uppercase">
              <a href="#" className="text-on-secondary-fixed-variant hover:text-primary transition-colors flex items-center gap-[4px]">
                <span className="material-symbols-outlined text-[11px]">auto_awesome</span>
                AI Powered
              </a>
            </div>
            <div className="flex gap-[12px] text-[12px] leading-[16px]">
              <a href="#" className="text-on-secondary-fixed-variant hover:text-primary transition-colors">Documentation</a>
              <a href="#" className="text-on-secondary-fixed-variant hover:text-primary transition-colors">Privacy</a>
            </div>
            <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold text-outline-variant uppercase">Powered by AI</span>
          </div>

        </nav>

        {/* ── Main Canvas ── */}
        <main className="ml-[350px] flex-1 bg-surface-container-lowest p-[16px] hidden md:block">
          <div
            className="w-full h-full border border-outline-variant rounded opacity-20 flex items-center justify-center relative"
            style={{
              backgroundColor: '#1E1E1E',
              backgroundImage: 'radial-gradient(#32353c 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          >
            <span className="font-['JetBrains_Mono'] text-[13px] leading-[18px] text-on-surface-variant">
              Select a node to view code context
            </span>
          </div>
    </main>

  </div>
  );
}

