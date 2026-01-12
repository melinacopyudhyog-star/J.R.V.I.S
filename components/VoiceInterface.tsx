import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { SystemMetric } from '../types';

interface VoiceInterfaceProps {
  onSendCommand: (cmd: string) => void;
  isProcessing: boolean;
  onStopProcessing?: () => void;
  taskCount: number;
  aiReport?: string | null;
  metrics: SystemMetric[];
}

type ConnectionStatus = 'OFFLINE' | 'INITIALIZING' | 'ACTIVE' | 'ERROR';

const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ onSendCommand, isProcessing, onStopProcessing, taskCount, aiReport, metrics }) => {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<ConnectionStatus>('OFFLINE');
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [transcriptionHistory, setTranscriptionHistory] = useState<{ role: 'user' | 'jarvis', text: string }[]>([]);
  
  const analyserRef = useRef<AnalyserNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [transcriptionHistory, isProcessing]);

  useEffect(() => {
    if (aiReport) {
      setTranscriptionHistory(prev => [...prev, { role: 'jarvis', text: aiReport }]);
    }
  }, [aiReport]);

  const drawFaceMask = useCallback(() => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);
      analyser.getByteFrequencyData(dataArray);

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      
      ctx.clearRect(0, 0, w, h);
      
      const avgAmplitude = dataArray.reduce((a, b) => a + b, 0) / bufferLength;
      const pulse = (avgAmplitude / 255) * 50;
      const time = Date.now() * 0.001;

      let themeColor = isProcessing ? '#fbbf24' : (status === 'ACTIVE' || isAiSpeaking) ? '#38bdf8' : '#1e293b';
      if (status === 'ACTIVE' && avgAmplitude > 20) themeColor = '#7dd3fc'; 

      ctx.shadowBlur = 20;
      ctx.shadowColor = themeColor;
      ctx.strokeStyle = themeColor;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(cx - 80, cy - 40);
      ctx.bezierCurveTo(cx - 80, cy + 80, cx + 80, cy + 80, cx + 80, cy - 40);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 70, cy - 60);
      ctx.lineTo(cx - 20, cy - 80);
      ctx.moveTo(cx + 70, cy - 60);
      ctx.lineTo(cx + 20, cy - 80);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy - 20, 15 + (pulse * 0.8), 0, Math.PI * 2);
      ctx.fillStyle = isProcessing ? 'rgba(251, 191, 36, 0.2)' : 'rgba(56, 189, 248, 0.2)';
      ctx.fill();
      ctx.stroke();

      for (let i = -1; i <= 1; i += 2) {
        ctx.beginPath();
        ctx.arc(cx + (50 * i), cy + 10, 5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.lineWidth = 3;
      const barCount = 30;
      const barWidth = 3;
      const gap = 2;
      const totalWidth = barCount * (barWidth + gap);
      for (let i = 0; i < barCount; i++) {
        const barHeight = (dataArray[i % 10] / 255) * 60;
        const x = cx - (totalWidth / 2) + (i * (barWidth + gap));
        const y = cy + 50;
        ctx.moveTo(x, y - barHeight/2);
        ctx.lineTo(x, y + barHeight/2);
      }
      ctx.stroke();

      if (isProcessing) {
        for(let i=0; i<8; i++) {
          const px = cx - 120 + ((time * 200 + i * 50) % 240);
          ctx.globalAlpha = 0.3;
          ctx.fillRect(px, cy - 120 + Math.random() * 240, 1, 1);
        }
        ctx.globalAlpha = 1;
      }
    };
    render();
  }, [isAiSpeaking, isProcessing, status]);

  const initSpeechRecognition = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          setInput(event.results[i][0].transcript);
        } else {
          interimTranscript += event.results[i][0].transcript;
          setInput(interimTranscript);
        }
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'not-allowed') setStatus('ERROR');
    };

    recognitionRef.current = recognition;
  }, []);

  const startVoice = async () => {
    setStatus('INITIALIZING');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;
      
      initSpeechRecognition();
      if (recognitionRef.current) recognitionRef.current.start();

      setStatus('ACTIVE');
      drawFaceMask();
    } catch (e) { setStatus('ERROR'); }
  };

  const stopVoice = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (recognitionRef.current) recognitionRef.current.stop();
    setStatus('OFFLINE');
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      onSendCommand(input);
      setTranscriptionHistory(p => [...p, { role: 'user', text: input }]);
      setInput('');
    }
  };

  return (
    <div className="flex-1 flex flex-col relative h-full overflow-hidden bg-slate-950/20">
      
      {/* JARVIS Neural Face Mask Visualization */}
      <div className="h-[45%] shrink-0 flex flex-col items-center justify-center relative">
        <canvas ref={canvasRef} width={400} height={400} className="w-72 h-72 max-sm:w-56 max-sm:h-56 drop-shadow-[0_0_30px_rgba(56,189,248,0.2)]" />
        <div className="absolute top-6 left-1/2 -translate-x-1/2 text-center">
          <h2 className="text-[10px] font-orbitron tracking-[0.5em] text-sky-500/50 uppercase">Autonomous Matrix</h2>
        </div>
        
        {status === 'ACTIVE' && (
          <div className="absolute top-[80%] flex flex-col items-center space-y-4">
             <div className="animate-pulse">
               <span className="text-[9px] font-black text-sky-400 uppercase tracking-widest bg-sky-500/10 px-3 py-1 rounded-full border border-sky-500/20">Voice Link Active</span>
             </div>
             <div className="flex space-x-2">
                {['Pause', 'Resume', 'HUD', 'Complete'].map(cmd => (
                  <button 
                    key={cmd}
                    onClick={() => { setInput(cmd + (cmd === 'HUD' ? ' toggle' : ' task...')); }}
                    className="text-[8px] font-bold text-sky-500/40 uppercase tracking-widest border border-sky-500/10 px-2 py-1 rounded hover:text-sky-400 hover:border-sky-500/30 transition-all"
                  >
                    "{cmd}"
                  </button>
                ))}
             </div>
          </div>
        )}
      </div>

      {/* Clear Result Stream */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 space-y-8 custom-scrollbar pb-48 pt-4">
        {transcriptionHistory.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-20 grayscale pointer-events-none">
            <i className="fas fa-microchip text-6xl mb-4 text-sky-500"></i>
            <p className="font-orbitron text-xs tracking-[0.3em] uppercase text-center">Protocol Standby<br/>Awaiting Voice Directive</p>
          </div>
        )}
        
        {transcriptionHistory.map((entry, i) => (
          <div key={i} className={`flex ${entry.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
            <div className={`max-w-[85%] lg:max-w-[50%] p-6 rounded-3xl border backdrop-blur-2xl ${
              entry.role === 'user' ? 'bg-sky-500/5 border-sky-500/20 shadow-[0_0_20px_rgba(56,189,248,0.05)]' : 'bg-slate-900/90 border-white/10 shadow-2xl'
            }`}>
              <div className="flex items-center space-x-2 mb-2 opacity-40">
                <i className={`fas ${entry.role === 'user' ? 'fa-id-badge' : 'fa-brain'} text-[10px]`}></i>
                <span className="text-[8px] font-black uppercase tracking-widest">{entry.role === 'user' ? 'Stark' : 'JARVIS'}</span>
              </div>
              <p className="text-base text-slate-100 leading-relaxed font-inter">{entry.text}</p>
            </div>
          </div>
        ))}

        {isProcessing && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-slate-900/40 border border-sky-500/20 p-4 rounded-2xl flex items-center space-x-3">
              <div className="w-2 h-2 bg-sky-500 rounded-full animate-ping"></div>
              <span className="text-[10px] font-orbitron text-sky-400 uppercase tracking-widest">Parsing Neural Intent...</span>
            </div>
          </div>
        )}
      </div>

      {/* Absolute Bottom Search Bar */}
      <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent z-50">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleManualSubmit}
                className="flex items-center space-x-4 bg-slate-900/90 border border-sky-500/20 p-2 rounded-[2.5rem] shadow-2xl backdrop-blur-3xl ring-1 ring-white/5 group focus-within:border-sky-500/50 transition-all">
            <button 
              type="button" 
              onClick={status === 'ACTIVE' ? stopVoice : startVoice}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${status === 'ACTIVE' ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]' : 'bg-sky-500/10 text-sky-400 hover:bg-sky-500/20'}`}
            >
              <i className={`fas ${status === 'ACTIVE' ? 'fa-microphone-slash' : 'fa-microphone'} text-lg`}></i>
            </button>
            <input 
              type="text" 
              value={input} 
              onChange={(e) => setInput(e.target.value)}
              placeholder={status === 'ACTIVE' ? "Speak your directive..." : "Type instruction for JARVIS..."}
              className="flex-1 bg-transparent border-none focus:ring-0 text-slate-100 placeholder:text-slate-600 font-mono text-sm px-2" 
            />
            <button 
              type="submit" 
              disabled={isProcessing || !input.trim()}
              className="bg-sky-500 text-slate-950 px-8 py-4 rounded-full font-black uppercase text-[10px] tracking-widest hover:bg-sky-400 transition-all disabled:opacity-20 shadow-lg"
            >
              Execute
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VoiceInterface;