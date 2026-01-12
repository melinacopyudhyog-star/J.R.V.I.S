
import React, { useState, useMemo } from 'react';
import { Task } from '../types';

interface TaskManagerProps {
  tasks: Task[];
  onPurgeTasks: (ids: string[]) => void;
}

const TaskManager: React.FC<TaskManagerProps> = ({ tasks, onPurgeTasks }) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deviceFilter, setDeviceFilter] = useState<string>('all');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [showPurgeModal, setShowPurgeModal] = useState(false);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const statusMatch = statusFilter === 'all' || task.status === statusFilter;
      const deviceMatch = deviceFilter === 'all' || task.device === deviceFilter;
      return statusMatch && deviceMatch;
    });
  }, [tasks, statusFilter, deviceFilter]);

  const staleTasks = useMemo(() => {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return tasks.filter(task => 
      task.status === 'completed' && task.timestamp < twentyFourHoursAgo
    );
  }, [tasks]);

  const statuses = ['pending', 'running', 'completed', 'failed'];
  const devices = ['Desktop', 'Laptop', 'Smartphone'];

  const toggleExpand = (id: string) => {
    setExpandedTaskId(expandedTaskId === id ? null : id);
  };

  const handlePurge = () => {
    onPurgeTasks(staleTasks.map(t => t.id));
    setShowPurgeModal(false);
  };

  return (
    <div className="glass-card flex-1 rounded-2xl flex flex-col overflow-hidden relative">
      {/* Purge Confirmation Modal */}
      {showPurgeModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-6">
          <div className="bg-slate-900 border border-sky-500/30 p-8 rounded-2xl max-w-md w-full shadow-[0_0_50px_rgba(56,189,248,0.2)]">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500">
                <i className="fas fa-exclamation-triangle text-xl"></i>
              </div>
              <h3 className="font-orbitron text-lg font-bold text-slate-100">Queue Maintenance</h3>
            </div>
            <p className="text-sm text-slate-400 mb-8 leading-relaxed">
              Confirming deletion of <span className="text-sky-400 font-bold">{staleTasks.length}</span> operations from the neural archives. These tasks were completed over 24 hours ago. This action is irreversible.
            </p>
            <div className="flex space-x-4">
              <button 
                onClick={() => setShowPurgeModal(false)}
                className="flex-1 py-3 px-4 rounded-xl border border-white/10 text-slate-400 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-800 transition-all"
              >
                Abort
              </button>
              <button 
                onClick={handlePurge}
                className="flex-1 py-3 px-4 rounded-xl bg-amber-500 text-slate-950 font-bold uppercase text-[10px] tracking-widest hover:bg-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.4)] transition-all"
              >
                Execute Purge
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 border-b border-sky-900/30 bg-slate-900/50">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-orbitron text-xs font-bold text-sky-400 uppercase tracking-widest flex items-center">
            <i className="fas fa-layer-group mr-2 text-sky-500/70"></i> 
            Neural Queue Processor
          </h2>
          <div className="flex items-center space-x-2">
             <span className="animate-pulse w-1.5 h-1.5 bg-sky-500 rounded-full"></span>
             <span className="text-[10px] text-sky-400/80 font-bold uppercase tracking-tighter">
               {filteredTasks.length} Operations Active
             </span>
          </div>
        </div>

        {/* Maintenance Banner */}
        {staleTasks.length > 0 && (
          <div className="mb-4 animate-in slide-in-from-top duration-500">
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <i className="fas fa-broom text-amber-500 animate-bounce"></i>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">Maintenance Recommended</span>
                  <span className="text-[9px] text-slate-400">{staleTasks.length} stale archive entries detected.</span>
                </div>
              </div>
              <button 
                onClick={() => setShowPurgeModal(true)}
                className="bg-amber-500/20 hover:bg-amber-500/40 text-amber-500 border border-amber-500/30 px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all"
              >
                Purge Archives
              </button>
            </div>
          </div>
        )}
        
        <div className="flex flex-col md:flex-row gap-5">
          {/* Status Neural Selector */}
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Operation Status</label>
              {statusFilter !== 'all' && (
                <button onClick={() => setStatusFilter('all')} className="text-[9px] text-sky-500 hover:text-sky-300 transition-colors uppercase font-bold">Clear</button>
              )}
            </div>
            <div className="grid grid-cols-5 gap-1 bg-slate-950/60 p-1 rounded-xl border border-sky-900/20 shadow-inner">
              <button 
                onClick={() => setStatusFilter('all')}
                className={`py-1.5 rounded-lg text-[9px] uppercase font-bold transition-all duration-300 ${statusFilter === 'all' ? 'bg-sky-500 text-slate-950 shadow-[0_0_10px_rgba(56,189,248,0.4)]' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40'}`}
              >
                All
              </button>
              {statuses.map(s => (
                <button 
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`py-1.5 rounded-lg text-[9px] uppercase font-bold transition-all duration-300 ${statusFilter === s ? 'bg-sky-500 text-slate-950 shadow-[0_0_10px_rgba(56,189,248,0.4)]' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Device Neural Selector */}
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Target Node</label>
              {deviceFilter !== 'all' && (
                <button onClick={() => setDeviceFilter('all')} className="text-[9px] text-sky-500 hover:text-sky-300 transition-colors uppercase font-bold">Clear</button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1 bg-slate-950/60 p-1 rounded-xl border border-sky-900/20 shadow-inner">
              <button 
                onClick={() => setDeviceFilter('all')}
                className={`py-1.5 rounded-lg text-[9px] uppercase font-bold transition-all duration-300 ${deviceFilter === 'all' ? 'bg-sky-500 text-slate-950 shadow-[0_0_10px_rgba(56,189,248,0.4)]' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40'}`}
              >
                All
              </button>
              {devices.map(d => (
                <button 
                  key={d}
                  onClick={() => setDeviceFilter(d)}
                  className={`py-1.5 rounded-lg text-[9px] uppercase font-bold transition-all duration-300 ${deviceFilter === d ? 'bg-sky-500 text-slate-950 shadow-[0_0_10px_rgba(56,189,248,0.4)]' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40'}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        {filteredTasks.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-4 p-10">
            <div className="w-16 h-16 rounded-full border border-dashed border-slate-800 flex items-center justify-center opacity-40">
              <i className="fas fa-search text-2xl"></i>
            </div>
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Zero matches found</p>
              <p className="text-[10px] text-slate-600 mt-1">Adjust filters to view offline data streams</p>
            </div>
            <button 
              onClick={() => { setStatusFilter('all'); setDeviceFilter('all'); }}
              className="px-4 py-2 bg-slate-900/50 hover:bg-sky-500/10 border border-white/5 hover:border-sky-500/30 text-[10px] text-sky-400 rounded-lg uppercase font-bold tracking-widest transition-all"
            >
              Reset Protocols
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div key={task.id} className="flex flex-col group">
              <button 
                onClick={() => toggleExpand(task.id)}
                className={`w-full text-left p-4 bg-slate-900/30 rounded-xl border border-white/5 flex items-center space-x-4 hover:bg-slate-800/50 hover:border-sky-500/20 transition-all ${expandedTaskId === task.id ? 'border-sky-500/40 bg-slate-800/40 rounded-b-none' : ''}`}
              >
                <div className={`w-1.5 h-8 rounded-full shrink-0 transition-all duration-500 ${
                  task.status === 'completed' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 
                  task.status === 'running' ? 'bg-sky-500 animate-pulse shadow-[0_0_10px_rgba(56,189,248,0.6)]' : 
                  task.status === 'failed' ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'bg-slate-700'
                }`}></div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-0.5">
                    <span className="text-[9px] font-black text-sky-500/80 uppercase tracking-widest">{task.device}</span>
                    <span className="text-[10px] text-slate-600 font-mono">ID-{task.id.slice(0,4)}</span>
                  </div>
                  <h3 className="text-sm font-semibold truncate text-slate-200 group-hover:text-sky-100 transition-colors">{task.title}</h3>
                </div>

                <div className="flex flex-col items-end shrink-0 space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <span className={`text-[9px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded ${
                      task.status === 'completed' ? 'text-emerald-400 bg-emerald-400/10' : 
                      task.status === 'running' ? 'text-sky-400 bg-sky-400/10' : 
                      task.status === 'failed' ? 'text-rose-400 bg-rose-400/10' : 'text-slate-500 bg-slate-500/10'
                    }`}>
                      {task.status}
                    </span>
                    <i className={`fas fa-chevron-right text-[8px] text-slate-600 transition-transform duration-500 ${expandedTaskId === task.id ? 'rotate-90 text-sky-500' : ''}`}></i>
                  </div>
                  <span className="text-[9px] text-slate-600 font-medium">{task.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
              </button>
              
              {/* Expandable Technical Data */}
              <div className={`overflow-hidden transition-all duration-500 ease-in-out ${expandedTaskId === task.id ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="bg-slate-950/50 border-x border-b border-sky-500/20 p-5 rounded-b-xl ml-2 border-l-sky-500/40 relative">
                  <div className="flex items-center space-x-2 mb-3">
                    <i className="fas fa-terminal text-sky-500/60 text-[10px]"></i>
                    <div className="text-[9px] font-bold text-sky-500 uppercase tracking-widest">Protocol Intelligence Summary</div>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-mono bg-black/20 p-3 rounded-lg border border-white/5">
                    <span className="text-sky-500/40 mr-2">>>></span>
                    {task.details || 'System core provides no further clarification for this entry.'}
                  </p>
                  
                  {task.status === 'running' && (
                    <div className="mt-4">
                      <div className="flex justify-between text-[8px] font-bold text-sky-500/50 uppercase mb-1">
                        <span>Link Efficiency</span>
                        <span>89%</span>
                      </div>
                      <div className="w-full h-0.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-sky-500 shadow-[0_0_8px_rgba(56,189,248,0.8)] animate-[loading_2s_infinite]"></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(56, 189, 248, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(56, 189, 248, 0.3);
        }
        @keyframes slide-in-from-top {
          from { transform: translateY(-10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-in {
          animation-fill-mode: both;
        }
      `}</style>
    </div>
  );
};

export default TaskManager;
