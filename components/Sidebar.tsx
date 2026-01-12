
import React from 'react';
import { SystemMetric } from '../types';

interface SidebarProps {
  metrics: SystemMetric[];
  activeModule?: string;
  onClearHistory?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ metrics, activeModule, onClearHistory }) => {
  const modes = [
    { id: 'IDLE', label: 'Passive State', icon: 'power-off' },
    { id: 'SEARCH', label: 'Neural Scan', icon: 'search' },
    { id: 'AUTOMATE', label: 'Task Sync', icon: 'bolt' },
    { id: 'LIVE', label: 'Audio Stream', icon: 'microphone' }
  ];

  return (
    <aside className="w-80 bg-slate-950 border-r border-sky-900/20 p-8 flex flex-col z-20 relative overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(rgba(56,189,248,1) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,1) 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
      </div>

      <div className="relative z-10 space-y-12 h-full flex flex-col">
        <div className="flex items-center space-x-5">
          <div className="arc-container scale-50 -ml-10 -mt-10">
             <div className="arc-ring ring-1"></div>
             <div className="arc-ring ring-2"></div>
             <div className="arc-ring ring-3"></div>
          </div>
          <div className="-ml-8">
            <span className="font-orbitron font-black text-2xl tracking-tighter text-sky-400 block glow-text">STARK_OS</span>
            <span className="text-[8px] text-slate-600 uppercase tracking-[0.4em] font-bold">Encrypted Link v7.4</span>
          </div>
        </div>

        <nav className="space-y-2">
          <h3 className="text-[10px] font-bold text-slate-700 uppercase mb-4 tracking-[0.3em] ml-2">Operational Modes</h3>
          {modes.map((mode) => (
            <div
              key={mode.id}
              className={`flex items-center space-x-4 p-4 rounded-2xl border transition-all duration-700 ${
                activeModule === mode.id ?
                'bg-sky-500/10 border-sky-500/40 shadow-[0_0_20px_rgba(56,189,248,0.1)]' : 
                'bg-slate-900/20 border-white/5 opacity-40 grayscale'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${activeModule === mode.id ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-500'}`}>
                <i className={`fas fa-${mode.icon} text-xs`}></i>
              </div>
              <div>
                <div className={`text-[11px] font-bold uppercase tracking-widest ${activeModule === mode.id ? 'text-sky-400' : 'text-slate-600'}`}>{mode.id}</div>
                <div className="text-[9px] text-slate-500 font-medium">{mode.label}</div>
              </div>
              {activeModule === mode.id && (
                <div className="ml-auto w-1 h-1 bg-sky-400 rounded-full animate-ping"></div>
              )}
            </div>
          ))}
        </nav>

        <div className="space-y-6">
          <h3 className="text-[10px] font-bold text-slate-700 uppercase tracking-[0.3em] ml-2">Neural Telemetry</h3>
          {metrics.map((metric) => (
            <div key={metric.label} className="space-y-2">
              <div className="flex justify-between text-[9px] font-mono">
                <span className="text-slate-600 uppercase tracking-tighter">{metric.label}</span>
                <span className="text-sky-400/80">{metric.value}{metric.unit}</span>
              </div>
              <div className="h-1 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-sky-500 shadow-[0_0_8px_rgba(56,189,248,0.5)] transition-all duration-1000"
                  style={{ width: `${metric.value}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-auto space-y-4">
          {onClearHistory && (
             <button 
               onClick={onClearHistory}
               className="w-full p-3 rounded-xl border border-red-500/20 bg-red-500/5 text-[9px] font-bold text-red-400 uppercase tracking-widest hover:bg-red-500/10 transition-all flex items-center justify-center space-x-2"
             >
               <i className="fas fa-trash-alt"></i>
               <span>Purge Neural Archives</span>
             </button>
          )}

          <div className="p-4 bg-sky-500/5 rounded-2xl border border-sky-500/10 z-10">
            <div className="flex items-center space-x-3 text-sky-500 mb-2">
              <i className="fas fa-fingerprint text-xs"></i>
              <span className="text-[9px] font-bold uppercase tracking-widest">Biometric Valid</span>
            </div>
            <div className="h-0.5 w-full bg-slate-900 rounded-full overflow-hidden mb-3">
              <div className="h-full bg-sky-500/50 animate-[loading_4s_infinite]"></div>
            </div>
            <p className="text-[9px] text-slate-600 leading-relaxed font-mono">
              USER_AUTH: T_STARK_01
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
