export enum StageId {
  Login = 'LOGIN',
  Intro = 'INTRO',
  Stage1_Waveform = 'STAGE_1_WAVEFORM',
  Stage2_Questions = 'STAGE_2_QUESTIONS',
  Stage3_Circuit = 'STAGE_3_CIRCUIT',
  Stage4_Measurements = 'STAGE_4_MEASUREMENTS',
  Completed = 'COMPLETED'
}

export type Language = 'zh' | 'fr';

export interface StudentProfile {
  name: string;
  studentId: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface StageConfig {
  id: StageId;
  title: string;
  description: string;
}

export interface MeasurementData {
  dt: string;
  R: string;
  C: string;
}

export interface AnalysisResult {
  passed: boolean;
  feedback: string;
}