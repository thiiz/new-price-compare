export interface ProductAnalysis {
  productName: string;
  brand?: string;
  model?: string;
  category: string;
  characteristics: string[];
  priceAnalysis: PriceAnalysis;
  recommendations: Recommendations;
}

export interface PriceAnalysis {
  lowestPrice: number;
  averagePrice: number;
  highestPrice: number;
  priceReferences: PriceReference[];
}

export interface PriceReference {
  store: string;
  price: number;
  condition: 'novo' | 'usado' | 'seminovo';
  url?: string;
  availability: string;
}

export interface Recommendations {
  suggestedPrice: number;
  reasoning: string;
  marketPositioning: string;
  tips: string[];
}

export interface AnalysisState {
  isLoading: boolean;
  error: string | null;
  result: ProductAnalysis | null;
}

export interface ImageUploadState {
  file: File | null;
  preview: string | null;
  isUploading: boolean;
  error: string | null;
}
