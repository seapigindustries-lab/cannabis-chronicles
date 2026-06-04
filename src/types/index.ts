export interface Strain {
  id: string;
  brand: string;
  name: string;
  type: 'sativa' | 'indica' | 'hybrid' | 'ruderalis';
  thcLevel: number;
  cbdLevel: number;
  terpenes: string[];
  description: string;
  source: string;
  createdAt: string;
}

export interface Review {
  id: string;
  strainId: string;
  rating: number;
  effects: string[];
  flavors: string[];
  comment: string;
  dateConsumed: string;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  strainId?: string;
  title: string;
  content: string;
  mood: 'happy' | 'relaxed' | 'creative' | 'sleepy' | 'energetic' | 'anxious' | 'neutral';
  symptoms: string[];
  date: string;
  createdAt: string;
}

export interface ConsumptionLog {
  id: string;
  strainId: string;
  method: 'joint' | 'loose_leaf' | 'edible' | 'drink' | 'tincture' | 'vape' | 'other';
  amount: string;
  unit: string;
  date: string;
  notes: string;
  createdAt: string;
}
