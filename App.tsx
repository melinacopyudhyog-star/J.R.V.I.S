import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Task, SystemMetric, LogEntry, ChatHistoryEntry } from './types';
import Sidebar from './components/Sidebar';
import DeviceStatus from './components/DeviceStatus';
import TaskManager from './components/TaskManager';
import TerminalLog from './components/TerminalLog';
import VoiceInterface from './components/VoiceInterface';
import { GoogleGenAI, Chat } from "@google/genai";

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeModule, setActiveModule] = useState<'IDLE' | 'SEARCH' | 'AUTOMATE' | 'LIVE'>('IDLE');
  const [lastAiReport, setLastAiReport] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const [showTaskManager, setShowTaskManager] = useState(true);
  const [metrics] = useState<SystemMetric[]>([
    { label: 'Neural Core', value: 98, unit: '%' },
    { label: 'Mesh Link', value: 8, unit: 'ms' },
    { label: 'Active Nodes', value: 3, unit: '' }
  ]);

  const chatRef = useRef<Chat | null>(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const addLog = useCallback((message: string, level: LogEntry['level'] = 'info', module: string = 'SYS') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      message: `[${module}] ${message}`,
      level
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50));
  }, []);

  const initJarvisCore = useCallback(() => {
    if (chatRef.current) return chatRef.current;
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `You are JARVIS, an autonomous multitasking system. 
        PRIORITY: Speed and execution. 
        CONSTRAINTS: Always return valid JSON. Be extremely concise. 
        CAPABILITIES: You control a Desktop, Laptop, and Smartphone.
        INTENT PARSING: 
        1. If user wants to modify an EXISTING task (e.g., 'pause', 'complete', 'resume', 'delete'), set "intent": "UPDATE_TASK".
        2. If user wants to show/hide/toggle the TaskManager HUD (e.g., 'show tasks', 'hide manager', 'toggle hud'), set "intent": "TOGGLE_HUD".
        3. Otherwise, set "intent": "NEW_TASK".
        SCHEMA: { 
          "report": "brief human update", 
          "intent": "NEW_TASK" | "UPDATE_TASK" | "TOGGLE_HUD",
          "tasks": [{"device": "Desktop|Laptop|Smartphone", "title": "short title", "details": "technical detail"}],
          "update": { "targetTitle": "substring of task title", "newStatus": "pending|running|completed|failed|deleted" },
          "hudAction": "show" | "hide"
        }`,
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    });
    chatRef.current = chat;
    return chat;
  }, []);

  const handleUserInstruction = useCallback(async (instruction: string) => {
    if (!instruction.trim()) return;
    
    setIsProcessing(true);
    setLastAiReport(null);
    setActiveModule('SEARCH');
    addLog(`Directive: ${instruction}`, 'info', 'CORE');

    try {
      const chat = initJarvisCore();
      const response = await chat.sendMessage({ message: instruction });
      const result = JSON.parse(response.text || '{}');
      
      if (result.report) setLastAiReport(result.report);

      if (result.intent === 'TOGGLE_HUD') {
        const action = result.hudAction || (showTaskManager ? 'hide' : 'show');
        setShowTaskManager(action === 'show');
        addLog(`Interface protocol adjusted: HUD ${action} mode.`, 'info', 'UI');
      } else if (result.intent === 'UPDATE_TASK' && result.update) {
        const { targetTitle, newStatus } = result.update;
        addLog(`Processing update intent for: ${targetTitle}`, 'info', 'SYNC');
        
        if (newStatus === 'deleted') {
          setTasks(prev => prev.filter(t => !t.title.toLowerCase().includes(targetTitle.toLowerCase())));
          addLog(`Task purged from neural mesh: ${targetTitle}`, 'success', 'SYNC');
        } else {
          setTasks(prev => prev.map(t => 
            t.title.toLowerCase().includes(targetTitle.toLowerCase()) 
            ? { ...t, status: newStatus as Task['status'] } 
            : t
          ));
          addLog(`Task state mutated to ${newStatus}: ${targetTitle}`, 'success', 'SYNC');
        }
      } else if (result.tasks) {
        const newTasks = result.tasks.map((t: any) => ({
          ...t,
          id: Math.random().toString(36).substr(2, 5),
          status: 'running' as const,
          timestamp: new Date(),
          details: t.details || 'Initiated via autonomous link.'
        }));
        setTasks(prev => [...newTasks, ...prev]);
        setShowTaskManager(true); // Auto-show on new task
        addLog(`Synchronized ${newTasks.length} automation tasks across mesh.`, 'success', 'SYNC');
      }
    } catch (e) {
      addLog('Neural link latency error. Retrying...', 'error', 'CORE');
      chatRef.current = null;
    } finally {
      setIsProcessing(false);
      setActiveModule('IDLE');
    }
  }, [addLog, initJarvisCore, showTaskManager]);

  const purgeTasks = (ids: string[]) => {
    setTasks(prev => prev.filter(t => !ids.includes(t.id)));
    addLog(`Purged ${ids.length} archive entries.`, 'info', 'CLEANUP');
  };

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-200 overflow-hidden font-inter relative select-none">
      {!isMobile && <Sidebar metrics={metrics} activeModule={activeModule} onClearHistory={() => setTasks([])} />}
      
      <main className="flex-1 flex flex-col relative z-10 overflow-hidden">
        <header className="flex justify-between items-center p-6 border-b border-sky-500/10 bg-slate-950/50 backdrop-blur-md">
          <div className="flex items-center space-x-3">
             <div className="w-3 h-3 bg-sky-400 rounded-full shadow-[0_0_15px_rgba(56,189,248,1)] animate-pulse"></div>
             <h1 className="font-orbitron font-black text-2xl tracking-[0.2em] text-sky-400 glow-text">JARVIS</h1>
          </div>
          <div className="flex space-x-4 max-sm:hidden">
            <button 
              onClick={() => setShowTaskManager(!showTaskManager)}
              className={`text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full border transition-all ${showTaskManager ? 'bg-sky-500/20 border-sky-500/50 text-sky-400' : 'bg-slate-900 border-white/10 text-slate-500 hover:text-sky-300'}`}
            >
              <i className={`fas fa-${showTaskManager ? 'eye' : 'eye-slash'} mr-2`}></i>
              HUD: {showTaskManager ? 'Active' : 'Hidden'}
            </button>
            <div className="text-right border-r border-white/10 pr-4">
              <span className="text-[8px] text-slate-600 block uppercase font-bold tracking-widest">Neural Load</span>
              <span className="text-xs font-orbitron text-sky-300">Fast-Link</span>
            </div>
            <div className="text-right">
              <span className="text-[8px] text-slate-600 block uppercase font-bold tracking-widest">Global Link</span>
              <span className="text-xs font-orbitron text-emerald-400">Autonomous</span>
            </div>
          </div>
        </header>

        <div className="flex-1 flex flex-col min-h-0 relative">
          <VoiceInterface 
            onSendCommand={handleUserInstruction} 
            isProcessing={isProcessing} 
            taskCount={tasks.length} 
            aiReport={lastAiReport}
            metrics={metrics}
          />
          
          {/* In-view Task Manager Overlay with Visibility Toggle */}
          {!isMobile && tasks.length > 0 && (
            <div className={`absolute right-6 top-6 bottom-40 w-80 z-20 pointer-events-none transition-all duration-500 ease-in-out transform ${showTaskManager ? 'translate-x-0 opacity-100' : 'translate-x-[120%] opacity-0'}`}>
              <div className="pointer-events-auto h-full shadow-2xl">
                <TaskManager tasks={tasks} onPurgeTasks={purgeTasks} />
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 shrink-0 h-40 bg-slate-950/80 backdrop-blur-lg border-t border-sky-500/10">
          <div className="lg:col-span-8 flex space-x-3 overflow-x-auto custom-scrollbar">
            <DeviceStatus icon="fa-desktop" label="Station" device="Desktop" isActive={tasks.some(t => t.device === 'Desktop' && t.status === 'running')} />
            <DeviceStatus icon="fa-laptop" label="Field" device="Laptop" isActive={tasks.some(t => t.device === 'Laptop' && t.status === 'running')} />
            <DeviceStatus icon="fa-mobile-alt" label="Link" device="Mobile" isActive={tasks.some(t => t.device === 'Smartphone' && t.status === 'running')} />
          </div>
          {!isMobile && (
            <div className="lg:col-span-4 glass-card rounded-2xl overflow-hidden border-sky-500/10">
               <TerminalLog logs={logs} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;