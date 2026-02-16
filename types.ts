export interface NewspaperData {
  headline: string;
  subheadline: string;
  location: string;
  date: string;
  article: string;
  mainCaption: string;
  secondCaption: string;
  volume: string;
}

export interface VeoState {
  isLoading: boolean;
  progress: string;
  result: NewspaperData | null;
  error: string | null;
}

export type TemplateId = 'bandung' | 'celebes' | 'british';

export interface NewspaperTemplate {
  id: TemplateId;
  name: string;
  description: string;
  headerTitle: string;
  tone: string; // Instructions for AI
  logoIcon: React.ReactNode;
}