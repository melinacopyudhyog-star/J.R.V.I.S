
export interface Task {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  device: 'Desktop' | 'Laptop' | 'Smartphone';
  timestamp: Date;
  details: string;
}

export interface SystemMetric {
  label: string;
  value: number;
  unit: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  level: 'info' | 'warning' | 'error' | 'success';
}

export interface ChatHistoryEntry {
  role: 'user' | 'jarvis';
  text: string;
  timestamp: number;
}
