import { useState } from 'react';

const metrics = [
  { label: 'Code Quality', value: 62, color: 'bg-amber-500', textColor: 'text-amber-400' },
  { label: 'Complexity', value: 78, color: 'bg-error', textColor: 'text-error' },
  { label: 'Readability', value: 85, color: 'bg-emerald-500', textColor: 'text-emerald-400' },
  { label: 'Performance', value: 71, color: 'bg-primary', textColor: 'text-primary' },
];

const concepts = [
  { icon: 'error', color: 'text-error', bg: 'bg-error-container/20 border-error/30', label: 'Off-by-One Error', desc: 'Loop boundary exceeds array bounds on final pass.' },
  { icon: 'memory', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30', label: 'Memory Access', desc: 'Potential ArrayIndexOutOfBoundsException at runtime.' },
  { icon: 'lightbulb', color: 'text-primary', bg: 'bg-primary/10 border-primary/30', label: 'Boundary Condition', desc: 'Use i < arr.length instead of i <= arr.length.' },
];

const suggestions = [
  { icon: 'auto_fix_high', text: 'Replace <= with < in loop condition', done: false },
  { icon: 'add_circle', text: 'Add null-check before accessing array', done: false },
  { icon: 'check_circle', text: 'Loop variable correctly initialized at 0', done: true },
  { icon: 'check_circle', text: 'Increment step i++ is correct', done: true },
];

export default function Insights({ navigate }) {
  const [isDark, setIsDark] = useState(true);

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="bg-background text-on-background min-h-screen flex font-['Inter'] text-[12px]">

        {/* ── Sidebar ── */}
        <nav className="fixed left-0 top-0 h-full w-[350px] bg-surface flex flex-col border-r border-outline-variant overflow-y-auto z-20">

          {/* Header */}
          <div className="px-[16px] py-[12px] border-b border-outline-variant flex items-center justify-between shrink-0">
            <div className="flex items-center gap-[8px]">
              <span className="text-[18px] leading-[24px] font-black tracking-tight text-on-surface">WhyTho</span>
              <div className="flex items-center gap-[4px] bg-surface-container-high px-[8px] py-[4px] rounded-full border border-outline-variant">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold text-on-surface-variant uppercase">Live Sync: ON</span>
              </div>
            </div>
            <div className="flex gap-[8px]">
              <button
                id="theme-toggle-ins"
                onClick={() => setIsDark(d => !d)}
                title={isDark ? 'Light mode' : 'Dark mode'}
                className="text-on-surface-variant hover:bg-surface-variant/50 p-[4px] rounded transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">{isDark ? 'light_mode' : 'dark_mode'}</span>
              </button>
              <button className="text-on-surface-variant hover:bg-surface-variant/50 p-[4px] rounded transition-colors">
                <span className="material-symbols-outlined text-[20px]">sensors</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-col py-[8px] shrink-0">
            <a href="#" id="nav-analysis-ins"
              onClick={(e) => { e.preventDefault(); navigate('analysis'); }}
              className="flex items-center gap-[12px] text-on-surface-variant hover:text-on-surface px-[16px] py-[8px] hover:bg-surface-container-high transition-all">
              <span className="material-symbols-outlined text-[20px]">analytics</span>
              <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold uppercase">Analysis</span>
            </a>
            <a href="#" id="nav-flow-ins"
              onClick={(e) => { e.preventDefault(); navigate('flow'); }}
              className="flex items-center gap-[12px] text-on-surface-variant hover:text-on-surface px-[16px] py-[8px] hover:bg-surface-container-high transition-all">
              <span className="material-symbols-outlined text-[20px]">account_tree</span>
              <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold uppercase">Flow Visualizer</span>
            </a>
            <a href="#" id="nav-insights-ins"
              onClick={(e) => e.preventDefault()}
              className="flex items-center gap-[12px] bg-secondary-container/30 text-primary border-l-2 border-primary px-[16px] py-[8px] scale-[0.98] transition-transform duration-150">
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
              <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold uppercase">Insights</span>
            </a>
          </div>

          {/* ── Main Scrollable Content ── */}
          <div className="flex-1 overflow-y-auto p-[12px] flex flex-col gap-[12px]">

            {/* Section: Code Health */}
            <div className="flex flex-col gap-[8px]">
              <div className="flex items-center gap-[6px]">
                <span className="material-symbols-outlined text-[14px] text-on-surface-variant">monitoring</span>
                <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold text-on-surface-variant uppercase">Code Health</span>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded p-[12px] flex flex-col gap-[10px]">
                {metrics.map(({ label, value, color, textColor }) => (
                  <div key={label} className="flex flex-col gap-[4px]">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] leading-[14px] text-on-surface-variant font-['JetBrains_Mono']">{label}</span>
                      <span className={`text-[11px] leading-[14px] font-bold font-['JetBrains_Mono'] ${textColor}`}>{value}%</span>
                    </div>
                    <div className="w-full h-[4px] bg-surface-container-highest rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${color} transition-all duration-500`}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section: CS Concepts Detected */}
            <div className="flex flex-col gap-[8px]">
              <div className="flex items-center gap-[6px]">
                <span className="material-symbols-outlined text-[14px] text-on-surface-variant">school</span>
                <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold text-on-surface-variant uppercase">CS Concepts Detected</span>
              </div>
              <div className="flex flex-col gap-[8px]">
                {concepts.map(({ icon, color, bg, label, desc }) => (
                  <div key={label} className={`flex gap-[10px] p-[10px] rounded border ${bg}`}>
                    <span className={`material-symbols-outlined text-[18px] shrink-0 mt-[1px] ${color}`}>{icon}</span>
                    <div className="flex flex-col gap-[2px]">
                      <span className={`text-[12px] leading-[16px] font-semibold ${color}`}>{label}</span>
                      <span className="text-[11px] leading-[14px] text-on-surface-variant">{desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section: Fix Checklist */}
            <div className="flex flex-col gap-[8px]">
              <div className="flex items-center gap-[6px]">
                <span className="material-symbols-outlined text-[14px] text-on-surface-variant">checklist</span>
                <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold text-on-surface-variant uppercase">Fix Checklist</span>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded p-[10px] flex flex-col gap-[8px]">
                {suggestions.map(({ icon, text, done }) => (
                  <div key={text} className="flex items-start gap-[8px]">
                    <span className={`material-symbols-outlined text-[16px] shrink-0 mt-[1px] ${done ? 'text-emerald-400' : 'text-on-surface-variant'}`}
                      style={done ? { fontVariationSettings: "'FILL' 1" } : {}}>
                      {icon}
                    </span>
                    <span className={`text-[11px] leading-[16px] font-['JetBrains_Mono'] ${done ? 'line-through text-on-surface-variant/50' : 'text-on-surface'}`}>
                      {text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Section: AI Summary */}
            <div className="flex flex-col gap-[8px]">
              <div className="flex items-center gap-[6px]">
                <span className="material-symbols-outlined text-[14px] text-primary">auto_awesome</span>
                <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold text-on-surface-variant uppercase">AI Summary</span>
              </div>
              <div className="bg-primary/5 border border-primary/20 rounded p-[10px]">
                <p className="text-[11px] leading-[18px] text-on-surface-variant">
                  The primary issue is an <span className="text-primary font-semibold">off-by-one error</span> on line 5. Your loop uses{' '}
                  <code className="font-['JetBrains_Mono'] bg-surface-container-high px-[3px] py-[1px] rounded text-on-surface text-[10px]">i &lt;= arr.length</code>
                  {' '}which accesses index <code className="font-['JetBrains_Mono'] bg-surface-container-high px-[3px] py-[1px] rounded text-on-surface text-[10px]">5</code>{' '}
                  on an array of length 5 (max index: 4). Replace with{' '}
                  <code className="font-['JetBrains_Mono'] bg-surface-container-high px-[3px] py-[1px] rounded text-on-surface text-[10px]">i &lt; arr.length</code>
                  {' '}to fix.
                </p>
              </div>
            </div>

          </div>

          {/* ── Footer ── */}
          <div className="mt-auto border-t border-outline-variant p-[12px] flex flex-col gap-[12px] bg-surface shrink-0">
            <button
              id="generate-report-ins"
              className="w-full bg-primary-container hover:bg-primary-container/90 text-on-primary-container text-[12px] leading-[16px] font-medium py-[8px] px-[12px] rounded transition-colors flex items-center justify-center gap-[8px] h-8"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              Generate Detailed Report
            </button>
            <div className="flex items-center justify-center">
              <span className="text-[10px] leading-[12px] tracking-[0.05em] font-bold text-outline-variant uppercase">Powered by AI</span>
            </div>
          </div>

        </nav>

        {/* ── Main Canvas ── */}
        <main className="ml-[350px] flex-1 bg-surface-container-lowest p-[16px] hidden md:flex items-center justify-center">
          <div className="flex flex-col items-center gap-[16px] opacity-30 select-none">
            <span className="material-symbols-outlined text-[48px] text-on-surface-variant">psychology</span>
            <span className="font-['JetBrains_Mono'] text-[13px] leading-[18px] text-on-surface-variant">
              Select a concept to view details
            </span>
          </div>
        </main>

      </div>
    </div>
  );
}
