
export interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export type SectionStatus = 'missing' | 'partial' | 'complete';

export interface PlanAnalysis {
  objective: SectionStatus;
  materials: SectionStatus;
  connections: SectionStatus;
  logic: SectionStatus;
  libraries: SectionStatus;
}

export interface CodeAnalysis {
  libraries: SectionStatus;
  definitions: SectionStatus;
  setup: SectionStatus;
  loop: SectionStatus;
  functions: SectionStatus;
}

export interface MentorFeedback {
  status: 'neutral' | 'success' | 'warning' | 'error';
  summary: string; // Título principal del estado actual
  checklist: string[]; // Lista de acciones específicas sugeridas simultáneamente
  suggestionSnippet?: string; // Solo aparece SI el plan está completo
  planAnalysis: PlanAnalysis;
  codeAnalysis: CodeAnalysis;
}

export interface ExampleData {
  plan: string;
  code: string;
}

export enum AppPhase {
  INVENTORY = 'INVENTORY',
  INTENT = 'INTENT',
  TRANSLATION = 'TRANSLATION'
}

export interface SimulationState {
  isRunning: boolean;
  logs: string[];
  success: boolean | null;
}
