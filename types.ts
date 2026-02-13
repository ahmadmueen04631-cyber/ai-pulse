
export interface NewsSource {
  title: string;
  uri: string;
  type?: 'research' | 'official' | 'media';
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface IndustryImpact {
  sector: string;
  score: number; // 1-10
  implication: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  category: string;
  timestamp: string;
  sources: NewsSource[];
  imageUrl?: string;
  glossary?: GlossaryTerm[];
  impacts?: IndustryImpact[];
  confidenceScore: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  readTime: string;
}

export enum NewsCategory {
  LATEST = 'latest',
  LLM = 'llm',
  ROBOTICS = 'robotics',
  IMAGE_GEN = 'image-gen',
  AI_POLICY = 'policy',
  HARDWARE = 'hardware'
}
