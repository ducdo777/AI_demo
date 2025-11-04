export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export interface TestCase {
  id:string;
  question: string;
}

export interface TestResult {
  answer: string;
  isLoading: boolean;
}

export type ToneOfVoice = 'Chuyên nghiệp' | 'Thân thiện' | 'Nhiệt tình';

export interface TuningConfig {
  roleDescription: string;
  tone: ToneOfVoice;
  knowledgeBase: string;
  objectives: string;
  rules: string;
  abbreviations: string;
}