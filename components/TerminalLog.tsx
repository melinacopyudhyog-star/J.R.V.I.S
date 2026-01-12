
import React, { useRef, useEffect } from 'react';
import { LogEntry } from '../types';

interface TerminalLogProps {
  logs: LogEntry[];
}

const TerminalLog: React.FC<TerminalLogProps> = ({ logs }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [logs]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-2 border-b border-white/5 bg-black/20 flex items-center justify-between">
        <div className="flex space-x-1">
          <div className="w-2 h-2 rounded-full bg-red-500/30"></div>
          <div className="w-2 h-2 rounded-full bg-amber-500/30"></div>
          <div className="w-2 h-2 rounded-full bg-green-500/30"></div>
        </div>
        <div className="text-[8px] text-slate-600 font-mono">ENCRYPTION: AES-256-GCM</div>
      </div>
      <div 
        ref={containerRef}
        className="flex-1 bg-black/60 p-4 font-mono text-[10px] overflow-y-auto space-y-2 custom-scrollbar scroll-smooth"
      >
        {logs.length === 0 && (
          <div className="text-slate-700 italic">Initializing system log stream...</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex space-x-2 animate-in fade-in slide-in-from-left-2 duration-300">
            <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
            <span className={`shrink-0 font-bold ${
              log.level === 'error' ? 'text-red-500' : 
              log.level === 'warning' ? 'text-amber-500' : 
              log.level === 'success' ? 'text-emerald-400' : 'text-sky-400'
            }`}>
              {log.message.includes('[') ? '' : 'SYS:'}
            </span>
            <span className={`${log.level === 'success' ? 'text-slate-200' : 'text-slate-400'} break-words`}>
              {log.message}
            </span>
          </div>
        ))}
        <div className="flex items-center space-x-2 text-sky-500/50 animate-pulse">
          <span className="text-slate-700">[{new Date().toLocaleTimeString()}]</span>
          <span>&gt;</span>
          <span className="w-1.5 h-3 bg-sky-500/40"></span>
        </div>
      </div>
      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-in { animation-fill-mode: both; }
      `}</style>
    </div>
  );
};

export default TerminalLog;
