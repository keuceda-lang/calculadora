export interface FunctionItem {
  id: string;
  expression: string;
  color: string;
  visible: boolean;
  name: string;
}

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
}

export interface GraphSettings {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export type AngleMode = 'rad' | 'deg';

export interface PredefinedTemplate {
  name: string;
  category: string;
  equation: string;
  description: string;
  badge?: string;
  color: string;
}
