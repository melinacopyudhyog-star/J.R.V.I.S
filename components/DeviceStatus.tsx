import React from 'react';

interface DeviceStatusProps {
  icon: string;
  label: string;
  device: string;
  isActive?: boolean;
}

const DeviceStatus: React.FC<DeviceStatusProps> = ({ icon, label, device, isActive }) => {
  return (
    <div className={`flex-1 glass-card p-5 rounded-3xl flex items-center space-x-4 border transition-all ${isActive ? 'border-sky-500/50 bg-sky-500/5' : 'border-sky-500/10'}`}>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isActive ? 'bg-sky-500 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.4)]' : 'bg-slate-900 text-sky-400'}`}>
        <i className={`fas ${icon} text-lg`}></i>
      </div>
      <div className="flex-1">
        <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{label}</div>
        <div className="font-orbitron text-sm text-slate-200">{device}</div>
      </div>
      {isActive && (
        <div className="flex space-x-1">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="w-1 h-3 bg-sky-500 rounded-full animate-pulse" style={{ animationDelay: `${i*0.2}s` }}></div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DeviceStatus;